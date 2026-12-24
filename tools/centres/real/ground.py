#!/usr/bin/env python3
"""
What the ground is between the roads and the buildings, for route scenes (public/scenes) and free-drive centres
(public/centres): car parks, yards, squares, the paving in front of shops, playing fields, parks, woods, fields and water,
from Overture Maps (OpenStreetMap's land use). And the small things that stand beside a road: post boxes, benches, bins,
bollards, cycle stands and poles. Everything it does not know stays grass, as before.

  <work>/venv/bin/python -I -B tools/centres/real/ground.py --db <work>/uk.duckdb [--dry] [--report out.jsonl] public/scenes/x.json.gz ...

Run it after buildings.py (it paves up to the real shopfronts). It replaces `location.areas` and writes `location.items`.
No two areas overlap: each is cut to what the ones above it leave (KINDS, the topmost first), and what is under a building
stays, unseen. A lawn or a flower bed is a gap in the paving, not an area of its own.
"""
import argparse, collections, json, math, os, sys, time
import duckdb, shapely
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buildings import Place, polygon_of, parts, r2, write

REACH = {'field': 460, 'wood': 460, 'meadow': 460, 'water': 460}  # drawn this far from a road (metres); the rest: NEAR
NEAR = 240
LEAST = {'paved': 5, 'parking': 40, 'yard': 25, 'water': 40}      # smaller ones are left out (square metres); the rest: 120
ROUGH = {'field': 1.6, 'wood': 1.6, 'meadow': 1.6, 'water': .9, 'green': 1.2, 'yard': .6}  # outlines to this (metres); the rest: .4

LAWN = {'grass', 'garden', 'flowerbed', 'village_green', 'green', 'tee', 'fairway', 'rough', 'greenfield'}
WORK = {'retail', 'commercial', 'industrial', 'works', 'garages', 'railway', 'hospital', 'farmyard', 'construction', 'brownfield', 'stadium',
        'marina', 'landfill', 'quarry', 'barracks', 'depot', 'service', 'port'}
SCHOOL = {'school', 'college', 'university', 'kindergarten', 'education'}
FIELD = {'farmland', 'orchard', 'allotments', 'plant_nursery', 'greenhouse_horticulture'}
ROUGH_GRASS = {'meadow', 'grassland', 'heath', 'scrub', 'shrubbery', 'wetland'}
PARK = {'park', 'recreation_ground'}
NO_WATER = {'swimming_pool', 'wastewater', 'spring', 'waterfall', 'cape', 'fish_pass', 'stream', 'ditch', 'drain'}
ITEMS = {'bench': 'bench', 'waste_basket': 'bin', 'bollard': 'bollard', 'post_box': 'post-box', 'bicycle_parking': 'cycle-stand', 'power_pole': 'pole', 'utility_pole': 'pole'}
MOST_ITEMS = 420
MOST_POINTS = 90


def solid(g):
    """A shape as polygons without holes, none with more than MOST_POINTS corners (they are cut into triangles as a place
    opens): cut through the middle of each hole, and in half."""
    if g.is_empty: return []
    if g.geom_type != 'Polygon': return [q for p in getattr(g, 'geoms', []) for q in solid(p)]
    if not g.interiors and len(g.exterior.coords) <= MOST_POINTS: return [g]
    x0, z0, x1, z1 = g.bounds; c = max((Polygon(i) for i in g.interiors), key=lambda h: h.area).centroid if g.interiors else Point((x0 + x1) / 2, (z0 + z1) / 2)
    halves = (box(x0 - 1, z0 - 1, c.x, z1 + 1), box(c.x, z0 - 1, x1 + 1, z1 + 1)) if x1 - x0 > z1 - z0 else (box(x0 - 1, z0 - 1, x1 + 1, c.y), box(x0 - 1, c.y, x1 + 1, z1 + 1))
    return [q for h in halves for q in solid(g.intersection(h))]


def closed(g, d):
    """The shape with its gaps and inside corners narrower than 2d filled."""
    return g.buffer(d, quad_segs=2, join_style='mitre', mitre_limit=2).buffer(-d, quad_segs=2, join_style='mitre', mitre_limit=2)


def run(path, con, dry=False):
    pl = Place(path); loc = pl.loc
    if 'items' in loc: raise ValueError('has its ground already: start from the file buildings.py made')
    # ---- Roads, and with their pavements ----
    lines, roads, ways, kerbs = [], [], [], []
    for r in loc['roads']:
        line = LineString([(p['x'], p['z']) for p in r['centreline']]); half = r['lanes']['width'] * r['lanes']['count'] / 2
        pave = r.get('pavementWidth', 0); lines.append((line, half, pave)); roads.append(line.buffer(half, cap_style='flat')); ways.append(line.buffer(half + pave + .1, cap_style='flat')); kerbs.append(line.buffer(half + min(pave, .5), cap_style='flat'))
    for j in loc.get('junctions', []):
        c = Point(j['position']['x'], j['position']['z']); roads.append(c.buffer(j['radius'])); ways.append(c.buffer(j['radius'] + 2)); kerbs.append(roads[-1])
    corridor = unary_union(ways); middle = unary_union([l.simplify(3) for l, _, _ in lines])
    zone = {d: shapely.union_all([l.simplify(3).buffer(d, quad_segs=3) for l, _, _ in lines]) for d in {NEAR, *REACH.values()}}
    for z in zone.values(): shapely.prepare(z)

    # ---- The map's land, by what it is ----
    def shapes(table, wanted, extra=''):
        out = []
        for c, s, g in pl.rows(con, table, "class," + ('surface' if table in 'uf' else "''") + ',g'):
            if c not in wanted: continue
            g = pl.local(g)
            if g.geom_type in ('Polygon', 'MultiPolygon'): out += [(p if p.is_valid else p.buffer(0), c, s) for p in parts(g)]
        return out
    land = shapes('u', LAWN | WORK | SCHOOL | FIELD | PARK | {'meadow', 'pitch', 'playground', 'pedestrian', 'plaza', 'schoolyard', 'bunker'})
    wild = shapes('l', ROUGH_GRASS | {'wood', 'forest', 'grass', 'beach', 'sand', 'shingle'}); by = lambda what, of=land: [g for g, c, s in of if c in what]
    houses, shops, public, others = [], [], [], []
    for b in loc['buildings']:
        g = polygon_of(b)
        if g is not None: {'residential': houses, 'shop': shops, 'school': public, 'civic': public, 'office': others, 'church': others}.get(b['use'], others).append(g)
    built = houses + shops + public + others; btree = STRtree(built)
    covered = lambda g: sum(built[k].intersection(g).area for k in btree.query(g, 'intersects')) / g.area
    want = collections.defaultdict(list)
    want['water'] = [g for g, c, s in shapes('w', {r[0] for r in con.execute('SELECT DISTINCT class FROM w').fetchall()} - NO_WATER)]
    want['pitch'] = [g for g, c, s in land if c == 'pitch' and s != 'recreation_paved']
    # (A car park with a building on most of it is a multi-storey, or under the shops.)
    parking = [g for g, c, s in shapes('f', {'parking'}) if covered(g) < .45]
    ptree = STRtree(parking) if parking else None
    for a in loc.get('areas', []):
        g = Polygon([(p['x'], p['z']) for p in a['polygon']]); g = g if g.is_valid else g.buffer(0)
        if a['kind'] == 'parking' and g.area and not (ptree and any(parking[k].intersection(g).area > .3 * g.area for k in ptree.query(g, 'intersects'))) and covered(g) < .45: parking.append(g)
    want['parking'] = parking
    lawns = unary_union([g for g in by(LAWN | {'grass'}) + by({'grass'}, wild) if g.area > 12] + [g for g, c, s in land if c == 'pitch' and s != 'recreation_paved']) if land or wild else Polygon()
    # Paved: squares; between a row of shops and the pavement; round other buildings only where they stand at the pavement.
    paved = [g for g, c, s in land if c in ('pedestrian', 'plaza') and s not in ('grass', 'asphalt', 'recreation_grass')] + [g for g, c, s in land if c == 'playground' and s not in ('recreation_grass', 'recreation_sand')]
    for some, reach, gap in ((shops, 26, 5), (public + others, 14, 2)):
        some = [g for g in some if g.distance(middle) < reach + 12]
        if some:
            u = unary_union(some); front = closed(unary_union([corridor.intersection(u.buffer(reach)), u]), gap).intersection(u.buffer(gap * 1.8, quad_segs=2))
            # (And on a little way under the pavement, so that nothing shows between the two.)
            front = unary_union([p for p in parts(front.difference(unary_union([corridor, u]))) if p.area >= LEAST['paved']])
            paved.append(front.buffer(.8, join_style='mitre').difference(unary_union([*kerbs, u])))
    want['paved'] = [unary_union(paved).difference(lawns)] if paved else []
    # Yards: the land of works, shops and stations; the ground round a school's buildings; hard courts and tarmac squares.
    yard = by(WORK | {'schoolyard'}) + [g for g, c, s in land if c == 'pitch' and s == 'recreation_paved' or c in ('pedestrian', 'plaza') and s == 'asphalt']
    for g in by(SCHOOL):
        near = [built[k] for k in btree.query(g, 'intersects')]
        if near: yard.append(closed(unary_union(near).buffer(8, quad_segs=2), 5).intersection(g))
    want['yard'] = [unary_union(yard).difference(lawns)] if yard else []
    want['green'] = by(PARK); want['wood'] = by({'wood', 'forest'}, wild); want['sand'] = by({'beach', 'sand', 'shingle'}, wild) + by({'bunker'})
    want['meadow'] = by({'meadow'}) + by(ROUGH_GRASS, wild); want['field'] = by(FIELD)

    # ---- Laid down, the topmost first: each cut to what is left ----
    out, laid = [], []; count = collections.Counter(); size = collections.Counter()
    for kind in KINDS:
        above = STRtree(laid) if laid else None; fresh = []
        for g in want[kind]:
            if g.is_empty: continue
            g = g.intersection(zone[REACH.get(kind, NEAR)]) if not zone[REACH.get(kind, NEAR)].contains_properly(g) else g
            if above is not None:
                hit = above.query(g, 'intersects')
                if len(hit): g = g.difference(unary_union([laid[k] for k in hit]))
            g = g.buffer(-.35, join_style='mitre').buffer(.35, join_style='mitre').simplify(ROUGH.get(kind, .4))
            for p in solid(g if g.is_valid else g.buffer(0)):
                if p.area >= LEAST.get(kind, 120): fresh.append(p)
        # (Two of a kind on the same spot: the map has some twice.)
        fresh.sort(key=lambda p: -p.area); tree = STRtree(fresh) if fresh else None; gone = set()
        for k, p in enumerate(fresh):
            if k in gone: continue
            gone |= {m for m in tree.query(p, 'intersects') if m > k and fresh[m].intersection(p).area > .5 * fresh[m].area}
        for k, p in enumerate(fresh):
            if k in gone: continue
            laid.append(p); count[kind] += 1; size[kind] += p.area
            out.append({'kind': kind, 'polygon': [{'x': r2(x), 'z': r2(z)} for x, z in list(p.exterior.coords)[:-1]]})

    # ---- Small things beside the road: at the kerb's edge of the pavement, where people do not walk ----
    rtree = STRtree([l for l, _, _ in lines]); every = STRtree(roads); found = []
    for c, g in pl.rows(con, 'f', 'class,g'):
        if c not in ITEMS: continue
        g = pl.local(g).centroid; kind = ITEMS[c]; near = rtree.query(g.buffer(30), 'intersects')
        if not len(near): continue
        k = min(near, key=lambda k: lines[k][0].distance(g) - lines[k][1]); line, half, pave = lines[k]; d = line.distance(g) - half
        on = line.interpolate(line.project(g)); away = math.atan2(on.x - g.x, -(on.y - g.y))
        if pave > 1.4 and -.8 < d < pave + .2:
            off = half + (.45 if kind != 'bench' else pave - .4); l = max(.01, on.distance(g)); g = Point(on.x + (g.x - on.x) / l * off, on.y + (g.y - on.y) / l * off); d = off - half
        if d < .35 or len(btree.query(g.buffer(.3), 'intersects')) or any(roads[m].distance(g) < .3 for m in every.query(g.buffer(1), 'intersects')): continue
        found.append((d, kind, g, round(math.degrees(away)) % 360))
    items, spots = [], collections.defaultdict(list)
    for d, kind, g, turn in sorted(found, key=lambda f: (f[0] // 6, f[1], f[2].x)):
        cell = (int(g.x // 4), int(g.y // 4)); apart = 1.4 if kind == 'bollard' else 3
        if len(items) >= MOST_ITEMS or any(g.distance(q) < apart for i in (-1, 0, 1) for j in (-1, 0, 1) for q in spots[cell[0] + i, cell[1] + j]): continue
        spots[cell].append(g); items.append({'kind': kind, 'x': r2(g.x), 'z': r2(g.y), 'facingDeg': turn}); count[kind] += 1
    loc['areas'], loc['items'] = out, items
    done = {'id': loc['id'], 'file': os.path.basename(path), 'areas': dict(count), 'hectares': {k: round(v / 1e4, 1) for k, v in size.items()}}
    if not dry: done['kb'] = write(path, pl.d)
    return done


KINDS = ('water', 'pitch', 'parking', 'paved', 'yard', 'wood', 'sand', 'green', 'meadow', 'field')

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--db', required=True); a.add_argument('--dry', action='store_true'); a.add_argument('--report'); a.add_argument('files', nargs='+')
    a = a.parse_args(); con = duckdb.connect(a.db, read_only=True); report = open(a.report, 'a') if a.report else None
    for f in a.files:
        t = time.time()
        try: row = run(f, con, a.dry)
        except Exception as e: row = {'file': f, 'error': f'{type(e).__name__}: {e}'}
        row['seconds'] = round(time.time() - t, 1); print(json.dumps(row), flush=True)
        if report: report.write(json.dumps(row) + '\n'); report.flush()
