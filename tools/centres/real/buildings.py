#!/usr/bin/env python3
"""
Real buildings for route scenes (public/scenes) and free-drive centres (public/centres).

Where OpenStreetMap has few outlines, the area builder lined every street with typical terraced houses. This puts the
real ones there instead: outlines from Overture Maps (which joins OpenStreetMap with Microsoft's machine-detected
building outlines), set where they really are, and leaves open what is open. Everything else in the file (roads,
crossings, signals, roundabouts, bus stops) is left as it was.

  <work>/venv/bin/python -I tools/centres/real/buildings.py --db <work>/uk.duckdb [--dry] [--report out.jsonl] public/scenes/x.json.gz ...

What it does to `location.buildings`:
- made-up terraces go, except the ones that carry a business the map has only as a point and that has no building near;
  and a residential street neither source has any outline for keeps its typical houses (a gap in the data);
- outlines the map did not have are added (`source: reference`), clear of roads, pavements and bus stops;
- small outlines are homes unless the land or the map says otherwise; homes are squared up (one or more rectangles), so
  that they get pitched roofs and the house models;
- heights and storeys from the map or the measured height where there is one, else typical for the size and use;
- a row of shops is cut into its units, each named business in its own.
See README.md for the data (tools/centres/real/extract.py).
"""
import argparse, collections, gzip, json, math, re, sys, time
import duckdb, shapely
from shapely import STRtree
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.affinity import scale, translate
from shapely.ops import unary_union

GAP_KEEP = 60        # a made-up house is kept only where no real one is within this many metres (and on housing land)
NAME_REACH = 24      # a business mapped as a point goes to a real building this close
EDGE = 20            # outlines this far outside the area are still drawn (as the area builder does)
SHOP_LAND = {'retail'}
WORK_LAND = {'industrial', 'works', 'railway', 'quarry', 'landfill', 'brownfield', 'construction', 'garages', 'military', 'barracks', 'base', 'highway'}
OFFICE_LAND = {'commercial'}
PUBLIC_LAND = {'school', 'college', 'university', 'kindergarten', 'education', 'schoolyard', 'hospital', 'doctors', 'clinic', 'religious', 'stadium', 'marina'}
FARM_LAND = {'farmland', 'farmyard', 'meadow', 'orchard', 'greenhouse_horticulture', 'plant_nursery', 'allotments'}
HOMES = {'house', 'terrace', 'residential', 'detached', 'semidetached_house', 'semi', 'apartments', 'bungalow', 'dwelling_house', 'dormitory', 'static_caravan', 'cabin', 'houseboat'}
SHEDS = {'garage', 'garages', 'shed', 'carport', 'hut', 'outbuilding', 'greenhouse', 'barn', 'farm_auxiliary', 'cowshed', 'stable', 'sty', 'service', 'transformer_tower', 'boathouse', 'bunker'}
PUBLIC = {'civic', 'public', 'hospital', 'train_station', 'school', 'college', 'university', 'kindergarten', 'fire_station', 'library', 'government', 'community_centre', 'sports_hall', 'sports_centre', 'transportation', 'museum', 'post_office'}
CHURCH = {'church', 'chapel', 'mosque', 'temple', 'cathedral', 'synagogue', 'religious', 'shrine', 'monastery', 'presbytery'}
SHOPS = {'retail', 'supermarket', 'kiosk', 'commercial'}
# What is no house at all: carried through as it stands, with what the area builder calls it (src/generator/buildCentre.js).
STRUCTURES = {'silo': 'silo', 'storage_tank': 'tank', 'gasometer': 'tank', 'water_tower': 'tank', 'chimney': 'chimney', 'tower': 'masonry', 'castle': 'masonry', 'ruins': 'masonry', 'monument': 'masonry', 'bell_tower': 'masonry'}
FACTORY = {'industrial', 'warehouse', 'manufacture', 'factory', 'hangar', 'digester'}

r2 = lambda v: round(float(v), 2)


def parts(g):
    """The polygons in a shape, largest first."""
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    out = [p for q in getattr(g, 'geoms', []) for p in parts(q)]
    return sorted(out, key=lambda p: -p.area)


def frame(g):
    """The smallest rectangle round a shape: (rectangle, long side, short side, share of it the shape fills)."""
    r = g.minimum_rotated_rectangle
    if r.geom_type != 'Polygon' or r.area < .5: return None
    c = list(r.exterior.coords)
    a, b = math.dist(c[0], c[1]), math.dist(c[1], c[2])
    return r, max(a, b), min(a, b), g.area / r.area


def squared(g, least=.8, depth=0):
    """A home's outline as one or more rectangles: itself where it nearly fills its rectangle, else cut at a corner."""
    f = frame(g)
    if not f: return []
    r, long, short, fill = f
    if fill >= least or depth >= 3 or g.area < 24:
        k = math.sqrt(max(.6, min(1, fill)))
        return [scale(r, k, k, origin='centroid')]
    # Cut along the line of one of its own walls, from a corner that points inwards; the cut whose pieces fill best.
    c = list(g.exterior.coords)[:-1]; n = len(c); best = None
    ccw = g.exterior.is_ccw
    for i in range(n):
        p, q, s = c[i - 1], c[i], c[(i + 1) % n]
        cross = (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0])
        if (cross > 0) == ccw or abs(cross) < .3: continue
        for a in (p, s):
            l = math.dist(a, q)
            if l < .8: continue
            ux, uy = (q[0] - a[0]) / l, (q[1] - a[1]) / l
            line = LineString([(q[0] - ux * 200, q[1] - uy * 200), (q[0] + ux * 200, q[1] + uy * 200)])
            try: bits = [b for b in parts(shapely.ops.split(g, line)) if b.area > 6]
            except Exception: continue
            if len(bits) < 2 or len(bits) > 3 or sum(b.area for b in bits) < .93 * g.area: continue
            score = sum(b.area * frame(b)[3] for b in bits if frame(b)) / g.area
            if not best or score > best[0]: best = (score, bits)
    if not best or best[0] < fill + .06:
        k = math.sqrt(max(.6, fill))
        return [scale(r, k, k, origin='centroid')]
    return [s for b in best[1] for s in squared(b, least, depth + 1)]


class Place:
    def __init__(self, path):
        self.path = path
        self.d = json.loads(gzip.open(path).read()); self.loc = self.d['location']
        # (Older files say where they are only in their description: '... around York (53.98330, -1.05100), ...'.)
        o = self.d.get('origin') or dict(zip(('lat', 'lon'), map(float, re.search(r'\((-?\d+\.\d+), (-?\d+\.\d+)\)', self.loc['description']).groups())))
        self.lat, self.lon, self.half = o['lat'], o['lon'], self.d['half']
        self.kx, self.ky = 111320 * math.cos(math.radians(self.lat)), 111320
        self.bbox = (self.lon - (self.half + EDGE) / self.kx, self.lat - (self.half + EDGE) / self.ky,
                     self.lon + (self.half + EDGE) / self.kx, self.lat + (self.half + EDGE) / self.ky)

    def local(self, wkb):
        """A shape from the data in the place's own metres (x east, z south)."""
        g = shapely.from_wkb(wkb)
        return shapely.transform(g, lambda c: c * [self.kx, -self.ky] + [-self.lon * self.kx, self.lat * self.ky])

    def rows(self, con, table, cols):
        x0, y0, x1, y1 = self.bbox
        # (Water by its box alone: the sea's pieces are so large that their middles are filed far away.)
        if table == 'w': return con.execute(f'SELECT {cols} FROM w WHERE x0<{x1} AND x1>{x0} AND y0<{y1} AND y1>{y0}').fetchall()
        # (Filed by the middle of each shape: large ones can be filed a cell or two away.)
        m = 1 if table == 'b' else 3
        i0, i1, j0, j1 = math.floor(x0 / .02) - m, math.floor(x1 / .02) + m, math.floor(y0 / .01) - m, math.floor(y1 / .01) + m
        return con.execute(f'SELECT {cols} FROM {table} WHERE i BETWEEN {i0} AND {i1} AND j BETWEEN {j0} AND {j1} AND x0<{x1} AND x1>{x0} AND y0<{y1} AND y1>{y0}').fetchall()


def write(path, d):
    """The place's file, the same bytes for the same content. Its size in kB."""
    body = gzip.compress(json.dumps(d, separators=(',', ':'), ensure_ascii=False).encode(), 9, mtime=0)
    with open(path, 'wb') as f: f.write(body)
    return round(len(body) / 1024)


def polygon_of(b):
    g = Polygon([(p['x'], p['z']) for p in b['footprint']])
    return g if g.is_valid else (parts(g.buffer(0)) or [None])[0]


def no_doubles(items):
    """The scene's outlines with none standing in another of its height: an outline round a whole block goes when the houses or
    shops in it are mapped too; else they go, and it takes the largest one's name (src/world/rightBuildings.ts does the same
    for places made before this did)."""
    tree = STRtree([i['g'] for i in items]); gone = set()
    special = lambda i: i['b']['use'] in ('church', 'structure')
    for k in sorted(range(len(items)), key=lambda k: -items[k]['g'].area):
        o = items[k]
        if k in gone or special(o): continue
        inner = [m for m in tree.query(o['g'], 'intersects') if m != k and m not in gone and items[m]['g'].area < o['g'].area
                 and abs(items[m]['b']['height'] - o['b']['height']) <= 3 and items[m]['g'].intersection(o['g']).area >= max(20, .9 * items[m]['g'].area)]
        if not inner: continue
        if sum(items[m]['g'].area for m in inner) >= .6 * o['g'].area: gone.add(k); continue
        for m in sorted(inner, key=lambda m: -items[m]['g'].area):
            if special(items[m]): continue
            gone.add(m); b = items[m]['b']
            if b.get('name') and not o['b'].get('name') and o['b']['use'] != 'residential':
                o['b'].update({q: b[q] for q in ('name', 'business', 'brand') if q in b})
                if b['use'] == 'shop': o['b']['use'] = 'shop'
    # Two that run into one another: the smaller stops at the larger's wall.
    for k in sorted((k for k in range(len(items)) if k not in gone), key=lambda k: items[k]['g'].area):
        i = items[k]
        if special(i): continue
        for m in tree.query(i['g'], 'intersects'):
            q = items[m]
            if m == k or m in gone or q['g'].area < i['g'].area or abs(q['b']['height'] - i['b']['height']) > 3: continue
            both = i['g'].intersection(q['g']).area
            if both < 20 or both < .35 * i['g'].area: continue
            rest = parts(i['g'].difference(q['g']).buffer(-.3).buffer(.3, join_style='mitre'))
            if not rest or rest[0].area < 18: gone.add(k); break
            i['g'] = rest[0]
    return [i for k, i in enumerate(items) if k not in gone]


def run(path, con, dry=False, complete=False):
    pl = Place(path); loc = pl.loc; half = pl.half
    if any(x['title'] == 'Overture Maps' for x in loc['sources']): raise ValueError('has them already: start from the file as the area builder made it')
    before = collections.Counter(b['source'] for b in loc['buildings'])
    # ---- Roads: the carriageway, and with its pavements ----
    roads = []
    for r in loc['roads']:
        line = LineString([(p['x'], p['z']) for p in r['centreline']])
        w = r['lanes']['width'] * r['lanes']['count'] / 2
        prof = r.get('pavementProfile') or []
        pave = max([r.get('pavementWidth', 0)] + [min(3, q[s]) for q in prof for s in ('left', 'right')]) if r.get('pavementWidth', 0) > 0 or prof else 0
        roads.append((line, w, w + pave + .2))
    zones = [l.buffer(z, cap_style='flat') for l, w, z in roads]
    for j in loc.get('junctions', []):
        c = Point(j['position']['x'], j['position']['z']); roads.append((c, j['radius'], j['radius'] + 2.2)); zones.append(c.buffer(j['radius'] + 2.2))
    ztree = STRtree(zones); ltree = STRtree([r[0] for r in roads])
    # ---- Where nothing may stand: petrol station canopies, bays and models placed by hand, bus stops, the start ----
    keep_out = []
    for f in loc.get('furniture', []):
        keep_out.append(Point(f['position']['x'], f['position']['z']).buffer(11 if f['kind'] == 'fuel-station' else .8))
    for k in ('bays', 'models'):
        for m in loc.get(k, []):
            p = m.get('position') or (m.get('polygon') or [None])[0]
            if p: keep_out.append(Point(p['x'], p['z']).buffer(6))
    for b in loc.get('blocks', []):
        t = math.radians(b.get('headingDeg', 0)); w, l = b['size']['width'] / 2 + .3, b['size']['depth'] / 2 + .3
        ax, az, fx, fz = math.cos(t), math.sin(t), math.sin(t), -math.cos(t)
        keep_out.append(Polygon([(b['position']['x'] + ax * w * u + fx * l * v, b['position']['z'] + az * w * u + fz * l * v) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))
    keep_out.append(Point(loc['spawn']['position']['x'], loc['spawn']['position']['z']).buffer(4))
    otree = STRtree(keep_out)

    def clear_of_roads(g):
        """The outline moved back (up to 3 m) or trimmed until it is off the roads and pavements; None if it cannot be."""
        area = g.area
        for _ in range(3):
            hit = ztree.query(g, 'intersects')
            if not len(hit): return g
            dx = dz = 0
            for k in hit:
                line, w, z = roads[k]
                if g.intersects(line): dx = None; break
                s = shapely.shortest_line(line, g); (ax, az), (bx, bz) = s.coords[0], s.coords[-1]
                d = math.dist((ax, az), (bx, bz))
                if d < z: dx += (bx - ax) / d * (z - d + .05); dz += (bz - az) / d * (z - d + .05)
            if dx is None or math.hypot(dx, dz) > 3: break
            g = translate(g, dx, dz)
        hit = ztree.query(g, 'intersects')
        if not len(hit): return g
        rest = parts(g.difference(unary_union([zones[k] for k in hit])).buffer(-.3).buffer(.3, join_style='mitre'))
        return rest[0] if rest and rest[0].area >= .55 * area and rest[0].area > 18 else None

    # ---- What the land is used for ----
    land = [(pl.local(g), c) for c, g in pl.rows(con, 'u', 'class,g')]
    land = [(g, c) for g, c in land if g.geom_type in ('Polygon', 'MultiPolygon') and c not in ('garden', 'grass', 'pitch', 'flowerbed')]
    land = [(g if g.is_valid else g.buffer(0), c) for g, c in land]
    utree = STRtree([g for g, c in land])

    def land_at(p):
        hits = sorted((land[k][0].area, land[k][1]) for k in utree.query(p, 'intersects'))
        for _, c in hits:
            if c in SHOP_LAND | WORK_LAND | OFFICE_LAND | PUBLIC_LAND | FARM_LAND | {'residential', 'park', 'golf_course', 'cemetery'}: return c
        return None

    # ---- The outlines: the scene's own, then those the map did not have ----
    made_up = [b for b in loc['buildings'] if b['source'] == 'approximate']
    items = []   # dicts: g, id, source, and what is known
    for b in loc['buildings']:
        if b['source'] == 'approximate': continue
        g = polygon_of(b)
        if g is not None and g.area > 3: items.append({'g': g, 'b': b, 'id': b['id'], 'source': b['source'], 'cls': None, 'fl': None, 'h': None, 'title': None})
    items = no_doubles(items)
    tree = STRtree([i['g'] for i in items]); fresh = []
    square = box(-half - EDGE, -half - EDGE, half + EDGE, half + EDGE)
    for bid, h, fl, cls, sub, title, ml, osm, wkb in pl.rows(con, 'b', 'id,height,fl,class,subtype,title,ml,osm,g'):
        if cls in ('roof', 'carport', 'bridge_structure') or cls == 'greenhouse': continue
        g = pl.local(wkb)
        for n, p in enumerate(parts(g)):
            if p.area < 9: continue
            p = Polygon(p.exterior)
            if not p.is_valid: p = (parts(p.buffer(0)) or [None])[0]
            if p is None or not square.contains(p): continue
            same = [k for k in tree.query(p, 'intersects') if items[k]['g'].intersection(p).area > .15 * min(p.area, items[k]['g'].area)]
            if same:
                # The scene has it: its measured height and storeys, where it is the same outline.
                for k in same:
                    q = items[k]
                    if q['g'].intersection(p).area > .6 * max(p.area, q['g'].area): q['h'], q['fl'], q['cls'], q['title'] = h, fl, cls, title
                continue
            if len(otree.query(p, 'intersects')): continue
            fresh.append({'g': p, 'b': None, 'id': f"ov-{bid.replace('-', '')[:14]}{'' if n == 0 else f'-{n}'}", 'source': 'map' if osm and not ml else 'reference', 'cls': cls, 'fl': fl, 'h': h, 'title': title})
    # (Two of the new ones on the same spot: the larger.)
    fresh.sort(key=lambda i: -i['g'].area); ft = STRtree([i['g'] for i in fresh]); gone = set()
    for k, i in enumerate(fresh):
        if k in gone: continue
        for m in ft.query(i['g'], 'intersects'):
            if m > k and m not in gone and fresh[m]['g'].intersection(i['g']).area > .15 * fresh[m]['g'].area: gone.add(m)
    items += [i for k, i in enumerate(fresh) if k not in gone]

    # ---- Off the roads ----
    dropped = 0; kept = []
    for i in items:
        g = clear_of_roads(i['g'].simplify(.25))
        if g is None: dropped += 1; continue
        if g.geom_type != 'Polygon': g = parts(g)[0]
        i['g'] = g; kept.append(i)
    items = kept

    # ---- Businesses the map has only as points: into the real building there ----
    points = [(polygon_of(b).centroid, b) for b in made_up if b.get('name')]
    tree = STRtree([i['g'] for i in items]); left = []
    for p, b in points:
        near = sorted((items[k]['g'].distance(p), k) for k in tree.query(p.buffer(NAME_REACH), 'intersects') if items[k]['g'].area >= 25 and (items[k]['b'] or {}).get('use') not in ('church', 'school', 'utility'))
        if near: items[near[0][1]].setdefault('shops', []).append((p, b))
        else: left.append(b)

    # ---- What each one is, how tall, and its outline as drawn ----
    out = []; kinds = collections.Counter(); placed = STRtree([i['g'] for i in items])
    for i in items:
        g, b = i['g'], i['b']; c = g.centroid; area = g.area
        f = frame(g)
        if not f: continue
        rect, long, short, fill = f
        use = b['use'] if b else None; cls = i['cls']; lu = land_at(c)
        shops = i.get('shops', [])
        if use in (None, 'other'):
            # (`thick`: about how deep it is, whatever its shape: a row of houses round a corner is long but no deeper than one.)
            thick = 2 * area / g.length
            homelike = (30 <= area <= 320 and short <= 16) or (fill >= .7 and 4.8 <= short <= 13.5 and long <= 120) or (area <= 2200 and 3 <= thick <= 8.6)
            if shops or cls in SHOPS and lu not in WORK_LAND: use = 'shop'
            elif cls in HOMES: use = 'residential'
            elif cls in STRUCTURES: use = 'structure'
            elif cls in SHEDS: use = 'utility'
            elif cls in CHURCH: use = 'church'
            elif cls in PUBLIC: use = 'civic'
            elif cls == 'office': use = 'office'
            elif cls in FACTORY: use = 'utility'
            elif lu == 'garages' or area < 28: use = 'utility'
            elif lu in SHOP_LAND: use = 'shop'
            elif lu in WORK_LAND: use = 'utility' if area > 60 else 'other'
            elif lu in OFFICE_LAND: use = 'office' if area > 150 else 'other'
            elif lu in PUBLIC_LAND: use = 'civic'
            elif lu in FARM_LAND: use = 'residential' if homelike and 45 <= area <= 170 else 'utility'
            elif homelike: use = 'residential'
            else: use = 'other'
        elif shops and use not in ('shop', 'church', 'structure'): use = 'shop'
        # Storeys and height.
        h, fl = i['h'], i['fl']; given = b and b.get('heightSource') == 'map-levels'
        if given: levels, height, how = b.get('levels', 2), b['height'], 'map-levels'
        elif fl: levels, height, how = max(1, min(60, int(fl))), 0, 'map-levels'
        elif h and h > 2:
            how = 'reference-estimated'; height = 0
            if use == 'residential': levels = 1 if h < 3.9 and 70 <= area <= 220 else 2 if h < 7.4 else max(3, round((h - .6) / 2.9))
            elif use == 'utility': levels, height = 1, max(2.4, min(24, h + .4))
            elif use == 'church': levels, height = 2, max(7, min(40, h * 1.25))
            else: levels = max(1, round((h - .3) / 3.1)) if area > 700 else max(1 if area < 90 else 2, round((h - .3) / 3.1)); height = max(levels * 3 + .6, h) if h > 7 else 0
        else:
            how = 'estimated'; height = b['height'] if b and use == b['use'] else 0; levels = b.get('levels') if b and use == b['use'] else None
            if not levels: levels = {'utility': 1, 'residential': 2, 'church': 2, 'shop': 1 if area > 700 else 2, 'civic': 2, 'office': 3}.get(use, 2)
            if not height and use == 'utility': height = 2.6 if area < 40 else 4.5 if area < 200 else 7.5
            if not height and use == 'shop' and levels == 1: height = 6.4 if area > 700 else 4.2
        # A house is no tower: a storey count mistyped, or a tree or a crane measured over it.
        if use == 'residential' and area < 130 and (levels > 5 or how == 'reference-estimated' and h > 2.5 * short) and not any(
                items[k] is not i and items[k]['g'].area >= 130 and ((items[k]['h'] or 0) > 9 or (items[k]['b'] or {}).get('levels', 2) > 3) for k in placed.query(g.buffer(.4), 'intersects')):
            levels, height, how = 2, 0, 'estimated'
        # Nor is a garden shed or a garage (as src/world/rightBuildings.ts has it in the places made before).
        if use == 'utility' and not given and levels == 1 and not (i['title'] or (b or {}).get('name')) and area < 200: height = min(height, 3.2 if area < 60 else 6)
        if use == 'structure' and not given: height = height or max(h or 0, min(20, max(8, 2.8 * math.sqrt(area))))
        if not height: height = levels * 3 + (1.4 if use == 'residential' else .6)
        height = r2(max(2, min(200, height)))
        # Its shape.
        if use == 'residential' or use == 'utility' and area < 260: shapes = squared(g)
        else:
            s = g.simplify(.4 if area < 400 else .7); s = s if s.is_valid and s.geom_type == 'Polygon' else g
            shapes = [scale(rect, math.sqrt(fill), math.sqrt(fill), origin='centroid')] if fill > .93 else [s]
        shapes = [s for s in shapes if s.area > 5]
        # A row of shops: its units, each business in its own.
        units = []
        if shops and len(shapes) == 1:
            k = min(12, max(1, round(long / 6.5)))
            if len(shops) == 1 and long <= 16: k = 1
            if k > 1 and fill >= .72 and len(shops) >= 1 and 5 <= short <= 22:
                rc = list(rect.exterior.coords)[:4]
                if math.dist(rc[0], rc[1]) < math.dist(rc[1], rc[2]): rc = rc[1:] + rc[:1]
                (ax, az), (bx, bz), (cx, cz), (ex, ez) = rc
                lerp = lambda p, q, t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
                cells = [Polygon([lerp((ax, az), (bx, bz), n / k), lerp((ax, az), (bx, bz), (n + 1) / k), lerp((ex, ez), (cx, cz), (n + 1) / k), lerp((ex, ez), (cx, cz), n / k)]) for n in range(k)]
                who = {}
                for p, s in sorted(shops, key=lambda t: min(q.distance(t[0]) for q in cells)):
                    free = [n for n in range(k) if n not in who]
                    if free: who[min(free, key=lambda n: cells[n].centroid.distance(p))] = s
                units = [(q, who.get(n)) for n, q in enumerate(cells)]
        near = min((roads[k][0].distance(c) for k in ltree.query(c.buffer(75), 'intersects')), default=99)
        base = {'height': height, 'levels': int(levels), 'heightSource': how, 'use': use, 'source': i['source'], 'detail': 'low' if near > 70 else 'full'}
        if use == 'structure': base['structure'] = (b or {}).get('structure') or STRUCTURES.get(cls, 'masonry')
        if b and b.get('towerHeight'): base['towerHeight'] = b['towerHeight']
        name = {k: b[k] for k in ('name', 'business', 'brand') if b and k in b} if b else ({'name': i['title']} if i['title'] else {})
        if units:
            for n, (q, s) in enumerate(units):
                e = {'id': f"{i['id']}-u{n}", 'footprint': q, **base, 'roof': 'flat', **({k: s[k] for k in ('name', 'business', 'brand') if k in s} if s else (name if n == 0 and name else {}))}
                out.append(e); kinds['shop'] += 1
        else:
            if shops and not name: name = {k: shops[0][1][k] for k in ('name', 'business', 'brand') if k in shops[0][1]}
            for n, q in enumerate(shapes):
                four = len(q.exterior.coords) == 5
                e = {'id': i['id'] + ('' if n == 0 else f'-{"bcdefgh"[min(n, 7) - 1]}'), 'footprint': q, **base,
                     'roof': 'pitched' if four and (use == 'residential' and levels <= 4 or use == 'utility' and 14 < q.area < 900 or use == 'church') else 'flat', **(name if n == 0 else {})}
                if n and use == 'residential' and q.area < 20: e['levels'], e['height'] = 1, 3.4
                out.append(e); kinds[use] += 1
    # (Squaring up can put a corner back over the pavement by a little: moved back again.)
    final = []
    for e in out:
        g = e['footprint']
        if len(ztree.query(g, 'intersects')):
            q = clear_of_roads(g)
            if q is None: dropped += 1; continue
            if q.geom_type != 'Polygon' or len(q.exterior.coords) != len(g.exterior.coords): e['roof'] = 'flat' if len(q.exterior.coords) != 5 else e['roof']
            g = q
        ring = [(r2(x), r2(z)) for x, z in list(g.exterior.coords)[:-1]]
        ring = [p for k, p in enumerate(ring) if p != ring[k - 1]]
        if len(ring) < 3: continue
        e['footprint'] = [{'x': x, 'z': z} for x, z in ring]; final.append(e)
    # ---- Made-up ones that stay ----
    real = STRtree([Polygon([(p['x'], p['z']) for p in e['footprint']]) for e in final]) if final else None
    stay = []
    for b in made_up:
        g = polygon_of(b); c = g.centroid
        if real is not None and len(real.query(g.buffer(.3), 'intersects')): continue
        if b.get('name'):
            if any(b is x for x in left): stay.append(b)
            continue
        if not complete and land_at(c) == 'residential' and (real is None or not len(real.query(c.buffer(GAP_KEEP), 'intersects'))): stay.append(b)
    loc['buildings'] = final + stay
    # ---- Trees now inside a building go ----
    trees = loc.get('trees', []); had = len(trees)
    if real is not None: loc['trees'] = [t for t in trees if not len(real.query(Point(t['x'], t['z']).buffer(1), 'intersects'))]
    after = collections.Counter(b['source'] for b in loc['buildings'])
    named = lambda bs: sum(1 for b in bs if b.get('name'))
    rep = {'file': path.split('/')[-1], 'half': half, 'before': dict(before), 'after': dict(after), 'uses': dict(kinds), 'offRoad': dropped, 'namesMoved': len(points) - len(left), 'namesLeft': len(left),
           'treesGone': had - len(loc.get('trees', [])), 'tall': max((b['height'] for b in loc['buildings']), default=0)}
    if not dry:
        credit = {'title': 'Overture Maps', 'licence': 'ODbL 1.0, © OpenStreetMap contributors, Overture Maps Foundation, Microsoft', 'url': 'https://docs.overturemaps.org/attribution/',
                  'notes': 'Building outlines and heights the map did not have (release 2026-12-16.0); tools/centres/real/buildings.py.'}
        loc['sources'] = [s for s in loc['sources'] if s['title'] != 'Overture Maps'] + [credit]
        if any(b['id'].startswith('ov-os') for b in loc['buildings']):
            loc['sources'].append({'title': 'OS OpenMap Local', 'licence': 'Open Government Licence v3.0', 'url': 'https://www.ordnancesurvey.co.uk/products/os-open-map-local',
                                   'notes': 'Building outlines neither of the others had (tools/centres/real/gaps.py). Contains OS data © Crown copyright and database right 2026.'})
        rep['kb'] = write(path, pl.d)
    return rep, pl


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--db', required=True); a.add_argument('--dry', action='store_true'); a.add_argument('--report'); a.add_argument('files', nargs='+')
    a.add_argument('--complete', action='store_true', help='the data has every building (gaps.py has been over it): keep no typical houses')
    a = a.parse_args(); con = duckdb.connect(a.db, read_only=True); con.execute('SET threads=1')
    for f in a.files:
        t = time.time()
        try: rep, _ = run(f, con, a.dry, a.complete)
        except Exception as e: rep = {'file': f.split('/')[-1], 'error': f'{type(e).__name__}: {e}'}
        rep['s'] = round(time.time() - t, 1)
        line = json.dumps(rep)
        print(line, flush=True)
        if a.report: open(a.report, 'a').write(line + '\n')
