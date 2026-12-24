#!/usr/bin/env python3
"""
Real trees, hedges, garden walls and fences for route scenes (public/scenes) and free-drive centres (public/centres).

  <work>/venv/bin/python -I tools/centres/real/greens.py --work <work> [--dry] [--report out.jsonl] public/scenes/x.json.gz ...

What it does:
- `location.trees`: every tree tall enough to see from a road, where it really stands and as tall as it is, from the map of
  tree heights Meta and the World Resources Institute made from satellite pictures (a 0.7 m grid; CC BY 4.0). That map can
  lie a few metres off the road map: it is moved to where the fewest trees stand on roads and buildings. Woods are thinned
  out away from the roads, and further off drawn as clumps (`location.woods`). Trees the map had already stay where they
  are, with their height.
- `location.boundaries`: hedges, walls and fences beside the roads (Overture Maps, from OpenStreetMap), cut where a road, a
  pavement or a building is in the way.
Everything else in the file stays as it was. Run it after buildings.py (needs rasterio and scipy too: see README.md).
"""
import argparse, collections, json, math, os, sys, time
os.environ.setdefault('CURL_CA_BUNDLE', os.environ.get('SSL_CERT_FILE', '/etc/ssl/certs/ca-certificates.crt'))
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
import duckdb, numpy as np, rasterio, shapely
from rasterio.windows import from_bounds
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buildings import Place, polygon_of, r2, write

CANOPY = '/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{}.tif'
EARTH = 6378137.0
LEAST = 3.5          # the shortest tree drawn (metres)
MOVE = 9             # the canopy map is moved by at most this much
FROM_KERB = .7       # a trunk is at least this far behind the kerb
# How far apart trees are kept, by how far they are from a road's edge: (metres from the road, metres apart).
APART = ((14, 2.6), (30, 4), (55, 6.5), (90, 11), (150, 20))
MOST = 3200          # trees in one place
WOOD = (34, 420)     # woods are clumps of trees between this far and this far from a road (metres)
CLUMPS = 1600        # clumps in one place
HEDGE_REACH = 32     # hedges, walls and fences this near a road
HEIGHT = {'hedge': 1.5, 'wall': 1.2, 'retaining_wall': 1, 'fence': 1.4}

mercator = lambda lon, lat: (math.radians(lon) * EARTH, math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * EARTH)


def tile(lon, lat, zoom=9):
    """The name (quadkey) of the canopy map's file a point is in."""
    n = 2 ** zoom; x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return ''.join(str((x >> k & 1) + 2 * (y >> k & 1)) for k in range(zoom - 1, -1, -1))


class Canopy:
    """Tree heights over a place: a grid with north at the top."""

    def __init__(self, pl, keep):
        x0, y0, x1, y1 = pl.bbox
        name = f'{keep}/{pl.lat:.5f}_{pl.lon:.5f}_{pl.half}.npy'
        (a, b), (c, d) = mercator(x0, y0), mercator(x1, y1)
        if os.path.exists(name): self.h = np.load(name)
        else:
            self.h = None
            for t in sorted({tile(x, y) for x in (x0, x1) for y in (y0, y1)}):
                with rasterio.open(CANOPY.format(t)) as f:
                    m = f.read(1, window=from_bounds(a, b, c, d, f.transform), boundless=True, fill_value=0)
                self.h = m if self.h is None else np.maximum(self.h, m[:self.h.shape[0], :self.h.shape[1]])
            os.makedirs(keep, exist_ok=True); np.save(name, self.h)
        self.rows, self.cols = self.h.shape
        self.pl, self.box, self.top, self.bottom = pl, pl.bbox, d, b
        self.px = (x1 - x0) * pl.kx / self.cols   # metres a step

    def place(self, row, col):
        """The middle of a step, in the place's own metres (arrays)."""
        lat = np.degrees(2 * np.arctan(np.exp((self.top - (row + .5) / self.rows * (self.top - self.bottom)) / EARTH)) - math.pi / 2)
        return ((col + .5) / self.cols * (self.box[2] - self.box[0]) + self.box[0] - self.pl.lon) * self.pl.kx, -(lat - self.pl.lat) * self.pl.ky

    def step(self, x, z):
        """The step a point is in (arrays)."""
        lat = self.pl.lat - z / self.pl.ky; lon = self.pl.lon + x / self.pl.kx
        y = np.log(np.tan(math.pi / 4 + np.radians(lat) / 2)) * EARTH
        return ((self.top - y) / (self.top - self.bottom) * self.rows).astype(int), ((lon - self.box[0]) / (self.box[2] - self.box[0]) * self.cols).astype(int)

    def off_by(self, hard):
        """How far to move the map (metres east, south) for the fewest trees on what is certainly bare: roads and roofs."""
        rng = np.random.default_rng(1); x0, z0, x1, z1 = hard.bounds
        p = np.column_stack([rng.uniform(x0, x1, 400000), rng.uniform(z0, z1, 400000)])
        p = p[shapely.contains_xy(hard, p)]
        tall = self.h >= 4

        def on(dx, dz):
            r, c = self.step(p[:, 0] - dx, p[:, 1] - dz); ok = (r >= 0) & (r < self.rows) & (c >= 0) & (c < self.cols)
            return tall[r[ok], c[ok]].mean()
        still = on(0, 0); best = (still, 0, 0)
        for step, reach in ((3, MOVE), (1, 2)):
            _, bx, bz = best
            for dx in np.arange(bx - reach, bx + reach + .1, step):
                for dz in np.arange(bz - reach, bz + reach + .1, step):
                    if math.hypot(dx, dz) <= MOVE: best = min(best, (on(dx, dz) + .0004 * math.hypot(dx, dz), float(dx), float(dz)))
        return (best[1], best[2], still, on(best[1], best[2])) if best[0] < still * .9 else (0, 0, still, still)

    def trees(self):
        """Each tree's middle and height: the tops of the canopy."""
        smooth = ndimage.gaussian_filter(self.h.astype(float), 1.1 / self.px)
        r, c = np.nonzero((smooth == ndimage.maximum_filter(smooth, size=max(3, round(3.2 / self.px) | 1))) & (smooth >= LEAST - .5))
        height = ndimage.maximum_filter(self.h, size=3)[r, c]
        x, z = self.place(r, c)
        return x, z, height


def run(path, con, work, dry=False):
    pl = Place(path); loc = pl.loc
    if 'boundaries' in loc: raise ValueError('has them already: start from the file buildings.py made')
    # ---- What is bare: carriageways and buildings; and where nothing may stand ----
    roads = []
    for r in loc['roads']:
        line = LineString([(p['x'], p['z']) for p in r['centreline']]); half = r['lanes']['width'] * r['lanes']['count'] / 2
        prof = r.get('pavementProfile') or []
        roads.append((line, half, half + (max([r.get('pavementWidth', 0)] + [min(3, q[s]) for q in prof for s in ('left', 'right')]) if r.get('pavementWidth', 0) > 0 or prof else 0)))
    ways = [l.buffer(h, cap_style='flat') for l, h, _ in roads] + [Point(j['position']['x'], j['position']['z']).buffer(j['radius']) for j in loc.get('junctions', [])]
    walks = [l.buffer(w, cap_style='flat') for l, _, w in roads]
    homes = [g for g in map(polygon_of, loc['buildings']) if g is not None]
    canopy = Canopy(pl, f'{work}/canopy')
    dx, dz, still, now = canopy.off_by(unary_union(ways + [g for g in homes]))
    # ---- Trees ----
    x, z, height = canopy.trees(); x, z = x + dx, z + dz
    inside = (abs(x) < pl.half + 60) & (abs(z) < pl.half + 60); x, z, height = x[inside], z[inside], height[inside]
    way_tree, home_tree = STRtree(ways), STRtree(homes)
    points = shapely.points(x, z)

    def away(tree, reach):
        """How far each point is from the nearest shape (at most `reach`)."""
        d = np.full(len(points), float(reach)); idx, dist = tree.query_nearest(points, max_distance=reach, return_distance=True, all_matches=False)
        d[idx[0]] = dist
        return d
    road, home = away(way_tree, 200), away(home_tree, 3) if homes else np.full(len(points), 3.)
    taken = collections.defaultdict(list); out = []

    def stand(x, z, h, apart):
        cell = (int(x // 20), int(z // 20))
        if any(math.hypot(x - a, z - b) < apart for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in taken[cell[0] + i, cell[1] + j]): return False
        taken[cell].append((x, z)); out.append({'x': r2(x), 'z': r2(z), **({'h': round(float(h))} if h else {})}); return True
    # ---- Woods further off: clumps, where leaves cover most of the ground; only the part of a wood that can be seen ----
    cover = ndimage.uniform_filter((canopy.h >= 5).astype(np.float32), size=max(3, round(11 / canopy.px)))
    wood = ndimage.binary_opening(cover > .62, iterations=max(1, round(3 / canopy.px)))
    deep = ndimage.distance_transform_edt(wood) * canopy.px
    wide = ndimage.maximum_filter(canopy.h, size=max(3, round(8 / canopy.px)))
    step = max(1, round(4 / canopy.px)); r, c = np.nonzero(wood[::step, ::step] & (deep[::step, ::step] < 26)); r, c = r * step, c * step
    wx, wz = canopy.place(r, c); wx, wz = wx + dx, wz + dz; inside = (abs(wx) < pl.half + 60) & (abs(wz) < pl.half + 60)
    r, c, wx, wz = r[inside], c[inside], wx[inside], wz[inside]
    far = np.full(len(wx), 999.); idx, dist = way_tree.query_nearest(shapely.points(wx, wz), max_distance=WOOD[1], return_distance=True, all_matches=False); far[idx[0]] = dist
    clumps, spots = [], collections.defaultdict(list); rng = np.random.default_rng(3)
    for k in sorted(range(len(wx)), key=lambda k: (far[k] // 40, rng.random())):
        if len(clumps) >= CLUMPS or far[k] > WOOD[1]: break
        size = min(9.5, 4.5 + far[k] / 45)
        if far[k] < WOOD[0] + size or home_tree.query(Point(wx[k], wz[k]).buffer(size), 'intersects').size: continue
        cell = (int(wx[k] // 20), int(wz[k] // 20))
        if any(math.hypot(wx[k] - a, wz[k] - b) < size * 1.25 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in spots[cell[0] + i, cell[1] + j]): continue
        spots[cell].append((wx[k], wz[k])); clumps.append({'x': r2(wx[k]), 'z': r2(wz[k]), 'r': round(float(size), 1), 'h': round(float(min(32, max(6, size * 1.05, wide[r[k], c[k]] * .95))))})
    in_wood = [any(math.hypot(x[k] - a, z[k] - b) < 6 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in spots.get((int(x[k] // 20) + i, int(z[k] // 20) + j), ())) for k in range(len(x))]
    # (The mapped ones first, with the height the canopy has there.)
    for t in loc.get('trees', []):
        r, c = canopy.step(np.array([t['x'] - dx]), np.array([t['z'] - dz])); w = max(1, round(2 / canopy.px))
        near = canopy.h[max(0, r[0] - w):r[0] + w + 1, max(0, c[0] - w):c[0] + w + 1]
        stand(t['x'], t['z'], max(LEAST, near.max()) if near.size and near.max() >= 2 else 0, 1)
    mapped = len(out)
    for k in np.argsort(road, kind='stable'):
        if len(out) >= MOST: break
        if road[k] < FROM_KERB or home[k] < .6 or in_wood[k]: continue
        apart = next((a for d, a in APART if road[k] <= d), None)
        if apart is None: break
        # (Far off, only what shows over the houses.)
        if road[k] > 55 and height[k] < 7: continue
        stand(x[k], z[k], min(35, max(LEAST, height[k])), apart)
    # ---- Hedges, walls and fences ----
    keep_off = [w.buffer(.1) for w in walks] + ways + [g.buffer(.3) for g in homes]; off_tree = STRtree(keep_off)
    near = [w.buffer(HEDGE_REACH) for w in walks]; near_tree = STRtree(near); bounds = []; length = collections.Counter()
    for kind, height_, wkb in pl.rows(con, 'f', 'class,height,g'):
        if kind not in HEIGHT: continue
        g = pl.local(wkb)
        g = g.boundary if g.geom_type in ('Polygon', 'MultiPolygon') else g
        if g.geom_type not in ('LineString', 'MultiLineString', 'GeometryCollection'): continue
        g = g.simplify(.25); by = near_tree.query(g, 'intersects')
        if not len(by): continue
        g = g.intersection(unary_union([near[k] for k in by])).difference(unary_union([keep_off[k] for k in off_tree.query(g, 'intersects')]))
        for part in getattr(g, 'geoms', [g]):
            if part.geom_type != 'LineString' or part.length < 1.2: continue
            what = 'wall' if 'wall' in kind else kind
            bounds.append({'kind': what, 'height': r2(min(3, max(.5, height_ or HEIGHT[kind]))), 'line': [{'x': r2(a), 'z': r2(b)} for a, b in part.coords]})
            length[what] += part.length
    report = {'id': loc['id'], 'file': os.path.basename(path), 'moved': [dx, dz], 'on_bare': [round(float(still), 4), round(float(now), 4)],
              'trees_before': mapped, 'trees': len(out), 'clumps': len(clumps), 'beside_roads': int(sum(1 for k in range(len(road)) if road[k] < 14)), 'boundaries': {k: round(v) for k, v in length.items()}}
    if not dry:
        loc['trees'], loc['woods'], loc['boundaries'] = out, clumps, bounds
        loc['sources'].append({'title': 'High Resolution Canopy Height Maps (Meta and World Resources Institute)', 'licence': 'CC BY 4.0', 'url': 'https://registry.opendata.aws/dataforgood-fb-forests/',
                               'notes': 'Where the trees stand and how tall they are. Source imagery © 2016 Maxar.'})
        report['kb'] = write(path, pl.d)
    return report


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('files', nargs='+'); a.add_argument('--work', required=True); a.add_argument('--dry', action='store_true'); a.add_argument('--report')
    o = a.parse_args(); con = duckdb.connect(f'{o.work}/uk.duckdb', read_only=True); log = open(o.report, 'a') if o.report else None
    for f in o.files:
        t = time.time()
        try: r = run(f, con, o.work, o.dry)
        except ValueError as e: print(os.path.basename(f), e, flush=True); continue
        r['seconds'] = round(time.time() - t, 1); print(json.dumps(r), flush=True)
        if log: log.write(json.dumps(r) + '\n'); log.flush()


if __name__ == '__main__': main()
