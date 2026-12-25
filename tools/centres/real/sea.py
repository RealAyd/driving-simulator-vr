#!/usr/bin/env python3
"""
The sea round a place, with its tidal rivers, harbours, beaches and piers: one small file a place (public/sea/), beside its
scene (public/scenes) or free-drive centre (public/centres), which is not changed. Only a place that has sea gets one.

  <work>/venv/bin/python -I -B tools/centres/real/sea.py --db <work>/uk.duckdb [--out public/sea] [--report out.jsonl] public/scenes/x.json.gz ...

The sea is OpenStreetMap's (its coastline, as Overture Maps' `ocean`), as far as the open ground is drawn (ROUND from the
roads), and whatever joins it: tidal rivers, docks, basins. What a car can drive on, real buildings and piers stay above
it: narrow strips at the water's edge as land, whatever stands well out over it as a deck.

The file (src/world/sea.ts draws it): squares of `cell` metres from (x0, z0), row by row in `grid`, with how many of each
run: L land, S sea, M some of each. `rings`: the ground in the M squares, [square, what, edges, points]; what: L land,
Q stone laid on it (a quay, a harbour arm), D a road's deck, P a pier. `sand`: the beach, [square of cell/2, points, heights]. Points are decimetres from their
square's corner, heights decimetres below the ground. One digit an edge says what is on its other side: 0 more of the
same, 1 a wall, 2 a bank of rock, 3 open under a deck, 4 a beach level with the ground, 5 a beach below a wall.
"""
import argparse, glob, gzip, itertools, json, math, os, sys, time
import duckdb, numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buildings import Place, polygon_of, parts

ROUND = 900      # as buildWorld.ts GROUND_MARGIN (metres)
SEEN = 600       # nearer to a road than this, sea is seen
CELL = 50
LEVEL = 18       # the water's height, decimetres below the ground
WALL = 9         # a beach begins this far below a sea wall
ROUGH = 2.2      # outlines to this (metres)
JOINED = {'water', 'river', 'canal', 'lake', 'reservoir', 'pond'}
NOT_JOINED = {'swimming_pool', 'wastewater', 'stream', 'ditch', 'drain', 'moat', 'fishpond', 'reflecting_pool'}


def only(g):
    """The areas of a shape (no lines or points)."""
    return unary_union(parts(g)) if parts(g) else Polygon()


def solid(g):
    """As polygons without holes: cut through the middle of each."""
    if g.geom_type != 'Polygon': return [q for p in parts(g) for q in solid(p)]
    if not g.interiors: return [g] if g.area > .3 else []
    x0, z0, x1, z1 = g.bounds; c = Polygon(g.interiors[0]).centroid
    return [q for h in (box(x0 - 1, z0 - 1, c.x, z1 + 1), box(c.x, z0 - 1, x1 + 1, z1 + 1)) for q in solid(only(g.intersection(h)))]


def shore(pl, con):
    """The ground (extent, sea, beach, what stays above them) of a place, or None where no road is near the sea."""
    loc = pl.loc; pts = [(p['x'], p['z']) for r in loc['roads'] for p in r['centreline']]
    xs, zs = [p[0] for p in pts], [p[1] for p in pts]
    x0, z0, x1, z1 = (f((v + m) / CELL) * CELL for f, v, m in ((math.floor, min(xs), -ROUND), (math.floor, min(zs), -ROUND), (math.ceil, max(xs), ROUND), (math.ceil, max(zs), ROUND)))
    extent = box(x0, z0, x1, z1)
    pl.bbox = (pl.lon + x0 / pl.kx, pl.lat - z1 / pl.ky, pl.lon + x1 / pl.kx, pl.lat - z0 / pl.ky)
    near = box(x0 - 20, z0 - 20, x1 + 20, z1 + 20)
    def local(g):
        g = pl.local(g); g = g if g.is_valid else g.buffer(0)
        return g.intersection(near)
    water = [(s, c, local(g)) for s, c, g in pl.rows(con, 'w', 'subtype,class,g')]
    sea = only(unary_union([g for s, c, g in water if s == 'ocean']))
    lines = [(LineString([(p['x'], p['z']) for p in r['centreline']]), r['lanes']['width'] * r['lanes']['count'] / 2 + max([r.get('pavementWidth', 0), *[w[k] for w in r.get('pavementProfile', []) for k in ('left', 'right')]])) for r in loc['roads']]
    middle = unary_union([l.simplify(3) for l, _ in lines])
    if sea.is_empty or sea.distance(middle) > SEEN: return None
    # What joins it, over a lock's gates or under a bridge.
    rest = [g for s, c, g in water if s in JOINED and c not in NOT_JOINED and g.geom_type in ('Polygon', 'MultiPolygon') and g.area > 30]
    while rest:
        reach = sea.buffer(14, quad_segs=2); shapely.prepare(reach); more = [g for g in rest if reach.intersects(g)]
        if not more: break
        rest = [g for g in rest if not reach.intersects(g)]; sea = unary_union([sea, *more])
    sea = only(sea.buffer(-1, quad_segs=2).buffer(1, quad_segs=2)).intersection(extent)
    round_sea = sea.buffer(12)
    sand = [local(g) for c, g in pl.rows(con, 'l', "class,g") if c in ('beach', 'sand', 'shingle')]
    sand = [g for g in sand if g.geom_type in ('Polygon', 'MultiPolygon') and g.intersects(round_sea)]
    # (A bar or flat out in the water, which no beach joins, stays under it.)
    ashore = extent.difference(sea).buffer(5)
    sand = only(unary_union([p for p in parts(unary_union(sand)) if p.area > 150 and p.intersects(ashore)])).intersection(extent) if sand else Polygon()
    sand = only(sand.buffer(-1, quad_segs=2).buffer(1, quad_segs=2))
    sea = only(sea.difference(sand))

    # What a car can drive on, and what the map has standing in the water.
    roads = unary_union([l.buffer(h + .8, cap_style='square', join_style='mitre', quad_segs=2) for l, h in lines]
        + [Point(j['position']['x'], j['position']['z']).buffer(j['radius'] + 2.5, quad_segs=4) for j in loc.get('junctions', [])]
        + [Polygon([(p['x'], p['z']) for p in a['polygon']]).buffer(.5) for a in loc.get('areas', []) if a['kind'] in ('parking', 'access', 'street')]
        # (And what a route parks, or has standing, at the roadside.)
        + [Point(b['position']['x'], b['position']['z']).buffer(3) for b in loc.get('blocks', [])])
    built = [g for g in (polygon_of(b) for b in loc['buildings'] if b.get('source') != 'approximate') if g is not None]
    # (Only those by the water matter.)
    edge = unary_union([sea, sand]).simplify(1); shapely.prepare(edge); built = [g for g in built if shapely.dwithin(edge, g, 16)]
    piers = []
    for c, g in pl.rows(con, 'f', 'class,g'):
        if c not in ('pier', 'breakwater', 'quay', 'groyne'): continue
        g = local(g)
        if g.is_empty: continue
        piers.append(g.buffer({'pier': 1.2, 'quay': 1.5, 'groyne': .5}.get(c, 2.5), cap_style='flat', join_style='mitre', quad_segs=2) if g.geom_type.endswith('LineString') else g)
    piers = only(unary_union([g for g in piers if g.geom_type in ('Polygon', 'MultiPolygon')])) if piers else Polygon()
    piers = unary_union([piers.simplify(.3), *[g.buffer(.8, join_style='mitre') for g in built]])

    # Outlines made simple together, so that they still meet; then the roads and piers put back whole.
    land = only(extent.difference(unary_union([sea, sand])))
    land, sand, sea = (only(g.buffer(0)) for g in shapely.coverage_simplify([MultiPolygon(parts(g)) for g in (land, sand, sea)], ROUGH, simplify_boundary=False))
    land = only(unary_union([p for p in parts(land) if p.area > 25]))
    out = only(roads.intersection(extent).difference(land))
    wide = only(out.buffer(-1.6, join_style='mitre').buffer(1.7, join_style='mitre').intersection(out)); wide = unary_union([p for p in parts(wide) if p.area > 60]) if not wide.is_empty else wide
    # (Over a beach a road has an embankment; over water, a deck.)
    deck = only(wide.intersection(sea)); deck = unary_union([p for p in parts(deck) if p.area > 60]) if not deck.is_empty else deck
    land = only(unary_union([land, out.difference(deck)]).buffer(0))
    pier = only(piers.intersection(extent).difference(unary_union([land, deck])))
    pier = unary_union([p for p in parts(pier) if p.area > 4]) if not pier.is_empty else pier
    # Harbour arms and quays, and the narrow strips between a road or a building and the water, are stone.
    thin = only(land.difference(land.buffer(-7, quad_segs=1).buffer(7.5, quad_segs=1))).intersection(edge.buffer(16, quad_segs=1)); close = unary_union([middle.buffer(16, quad_segs=1), *[g.buffer(8, quad_segs=1) for g in built]])
    quay = only(land.intersection(unary_union([thin.intersection(close), piers]))); quay = only(quay.buffer(-.4).buffer(.4, join_style='mitre')).difference(deck)
    quay = unary_union([p for p in parts(quay) if p.area > 12]) if not quay.is_empty else quay
    top = unary_union([land, deck, pier]); sand = only(sand.difference(top)); sea = only(extent.difference(unary_union([top, sand])))
    # (A road at a time: all of them at once takes most of a minute.)
    seen = unary_union([l.simplify(20).buffer(SEEN, quad_segs=2) for l, _ in lines])
    if sea.intersection(seen).area < 400: return None
    return dict(extent=(x0, z0, x1, z1), sea=sea, sand=sand, land=land, quay=quay, deck=deck, pier=pier, built=built, lines=lines, middle=middle)


def squares(g, x0, z0, cols, rows, size):
    """What of a shape is in each square: 1 all of it, 0 none, or the part."""
    if g.is_empty: return {}
    i, j = np.meshgrid(np.arange(cols), np.arange(rows)); i, j = i.ravel(), j.ravel(); boxes = shapely.box(x0 + i * size, z0 + j * size, x0 + (i + 1) * size, z0 + (j + 1) * size)
    shapely.prepare(g); hit = shapely.intersects(g, boxes); full = shapely.contains(g, boxes)
    tree = STRtree(parts(g)); whole = parts(g); out = {}
    for k in np.nonzero(hit)[0]:
        if full[k]: out[int(k)] = 1; continue
        part = only(unary_union([whole[m].intersection(boxes[k]) for m in tree.query(boxes[k], 'intersects')]))
        if part.area > size * size - .05: out[int(k)] = 1
        elif part.area > .05: out[int(k)] = part
    return out


def ring_of(p, cx, cz):
    """An outline in decimetres from its square's corner, clockwise seen from above, no point twice."""
    pts = [(round((x - cx) * 10), round((z - cz) * 10)) for x, z in shapely.geometry.polygon.orient(p, 1).exterior.coords[:-1]]
    pts = [p for k, p in enumerate(pts) if p != pts[k - 1]]
    return pts if len(pts) >= 3 else None


def covers(pts):
    """Whether the app's way of cutting an outline into triangles (streetscapeMesh.ts triangulate) covers all of it."""
    whole = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])); left, drawn = list(pts), 0
    turn = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(left) > 3:
        for i in range(len(left)):
            a, b, c = left[i - 1], left[i], left[(i + 1) % len(left)]; t = turn(a, b, c)
            if t <= 0: continue
            if any(turn(a, b, p) >= 0 and turn(b, c, p) >= 0 and turn(c, a, p) >= 0 for k, p in enumerate(left) if k not in ((i - 1) % len(left), i, (i + 1) % len(left))): continue
            drawn += t; del left[i]; break
        else: break
    if len(left) == 3: drawn += max(0, turn(*left))
    return abs(whole - drawn) < 5


def rings_of(p, cx, cz, depth=0):
    """An area's outlines, cut in two where the app would leave a gap in it."""
    pts = ring_of(p, cx, cz)
    if not pts: return []
    if covers(pts) or depth > 6: return [pts]
    # (As rounded: two corners may have come together.)
    p = only(Polygon([(cx + x / 10, cz + z / 10) for x, z in pts]).buffer(0))
    if p.is_empty: return []
    x0, z0, x1, z1 = p.bounds; x, z = round((x0 + x1) / 2, 1), round((z0 + z1) / 2, 1)
    halves = (box(x0 - 1, z0 - 1, x, z1 + 1), box(x, z0 - 1, x1 + 1, z1 + 1)) if (x1 - x0 > z1 - z0) == (depth % 2 == 0) else (box(x0 - 1, z0 - 1, x1 + 1, z), box(x0 - 1, z, x1 + 1, z1 + 1))
    return [q for h in halves for part in solid(only(p.intersection(h))) for q in rings_of(part, cx, cz, depth + 1)]


def pack(s, loc):
    x0, z0, x1, z1 = s['extent']; cols, rows = round((x1 - x0) / CELL), round((z1 - z0) / CELL)
    top = {k: squares(s[k], x0, z0, cols, rows, CELL) for k in ('land', 'quay', 'deck', 'pier')}
    wet = unary_union([s['sea'], s['sand']]); shapely.prepare(wet)
    # Where people built up to the water it ends in a wall; elsewhere in rock.
    made = unary_union([s['middle'].buffer(22, quad_segs=2), *[g.buffer(12, quad_segs=1) for g in s['built']],
        *[Polygon([(p['x'], p['z']) for p in a['polygon']]).buffer(10, quad_segs=1) for a in loc.get('areas', []) if a['kind'] in ('paved', 'yard', 'parking') and shapely.dwithin(wet, Point(a['polygon'][0]['x'], a['polygon'][0]['z']), 400)]])
    road = unary_union([l.buffer(h, cap_style='flat', join_style='mitre', quad_segs=2) for l, h in s['lines'] if shapely.dwithin(wet, l, h + 2)]); shapely.prepare(road)
    shapely.prepare(made); sand = s['sand']; shapely.prepare(sand)
    grid, rings = [], []
    def edges(pts, cx, cz, what):
        out = ''
        for a, b in zip(pts, pts[1:] + pts[:1]):
            m = Point(cx + (a[0] + b[0]) / 20, cz + (a[1] + b[1]) / 20); l = math.hypot(b[0] - a[0], b[1] - a[1])
            # (Half a metre out: the hairline where a deck meets the land is not water, and no wall may stand across the road there.)
            o = Point(m.x + (b[1] - a[1]) / l * .5, m.y - (b[0] - a[0]) / l * .5)
            if any(a[q] == b[q] and a[q] in (0, CELL * 10) for q in (0, 1)) or not wet.contains(o) or road.intersects(LineString([(cx + a[0] / 10, cz + a[1] / 10), (cx + b[0] / 10, cz + b[1] / 10)])): out += '0'
            elif what == 'Q': out += '0'
            elif sand.contains(o): out += '5' if made.contains(m) else '4'
            else: out += '3' if what in 'DP' else '1' if made.contains(m) else '2'
        return out
    for k in range(cols * rows):
        here = [(w, top[n].get(k)) for w, n in (('L', 'land'), ('Q', 'quay'), ('D', 'deck'), ('P', 'pier'))]
        if here[0][1] == 1: grid.append('L'); continue
        if not any(g is not None for _, g in here): grid.append('S'); continue
        grid.append('M'); cx, cz = x0 + k % cols * CELL, z0 + k // cols * CELL
        for w, g in here:
            for p in solid(box(cx, cz, cx + CELL, cz + CELL) if g == 1 else g) if g is not None else []:
                for pts in rings_of(p, cx, cz): rings.append([k, w, edges(pts, cx, cz, w), [v for p in pts for v in p]])
    # The beach, down from the ground (or the foot of the wall) to the water.
    half, beach = CELL // 2, []
    if not sand.is_empty:
        sea = s['sea']; land = unary_union([s['land'], s['deck'], s['pier']]); shapely.prepare(sea); shapely.prepare(land)
        for k, g in squares(sand, x0, z0, cols * 2, rows * 2, half).items():
            cx, cz = x0 + k % (cols * 2) * half, z0 + k // (cols * 2) * half
            for p in solid(box(cx, cz, cx + half, cz + half) if g == 1 else g):
                for pts in rings_of(p, cx, cz):
                    deep = []
                    for a in pts:
                        q = Point(cx + a[0] / 10, cz + a[1] / 10); down, up = sea.distance(q), land.distance(q); t = up / max(.01, up + down)
                        begin = WALL if made.contains(q) or made.distance(q) < 1 else 1
                        deep.append(round(begin + (LEVEL + 2 - begin) * t))
                    beach.append([k, [v for p in pts for v in p], deep])
    runs = ''.join(f'{c}{len(list(g))}' for c, g in itertools.groupby(grid))
    return {'version': 1, 'cell': CELL, 'level': LEVEL, 'x0': x0, 'z0': z0, 'cols': cols, 'rows': rows, 'grid': runs, 'rings': rings, 'sand': beach}


def run(path, con, out):
    pl = Place(path); s = shore(pl, con); name = os.path.basename(path); to = os.path.join(out, name)
    if s is None:
        if os.path.exists(to): os.remove(to)
        return {'file': name, 'sea': 0}
    top = unary_union([s['land'], s['deck'], s['pier']]).buffer(.05); shapely.prepare(top)
    wet = [l for l, _ in s['lines'] if not top.contains(l)]
    if wet: raise ValueError(f'{len(wet)} roads under water')
    d = pack(s, pl.loc); body = gzip.compress(json.dumps(d, separators=(',', ':')).encode(), 9, mtime=0)
    os.makedirs(out, exist_ok=True)
    with open(to, 'wb') as f: f.write(body)
    square = box(-pl.half, -pl.half, pl.half, pl.half)
    return {'file': name, 'sea': round(s['sea'].intersection(square).area / 1e4, 1), 'sand': round(s['sand'].area / 1e4, 1), 'deck': round(s['deck'].area), 'pier': round(s['pier'].area),
            'road': round(s['sea'].distance(s['middle'])), 'kb': round(len(body) / 1024, 1)}


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--db', required=True); a.add_argument('--out', default='public/sea'); a.add_argument('--report'); a.add_argument('files', nargs='+')
    a = a.parse_args(); con = duckdb.connect(a.db, read_only=True); report = open(a.report, 'a') if a.report else None
    for f in a.files:
        t = time.time()
        try: row = run(f, con, a.out)
        except Exception as e: row = {'file': os.path.basename(f), 'error': f'{type(e).__name__}: {e}'}
        row['seconds'] = round(time.time() - t, 1); print(json.dumps(row), flush=True)
        if report: report.write(json.dumps(row) + '\n'); report.flush()
