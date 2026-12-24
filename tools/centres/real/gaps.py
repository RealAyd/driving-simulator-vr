#!/usr/bin/env python3
"""
Outlines for the gaps in the building data (Great Britain only). In a few places neither OpenStreetMap nor Microsoft has
the houses of some streets, and buildings.py leaves typical ones there. The Ordnance Survey has them all (OS OpenMap
Local, Open Government Licence): this puts the ones near what is still made up into the data's building table, set right
by the buildings both have, for buildings.py to be run again.

  <work>/venv/bin/python -I -B tools/centres/real/gaps.py --db <work>/uk-os.duckdb --os <folder> built/x.json.gz ...

`--db`: a copy of uk.duckdb (it is written to). `--os`: folders by grid square, <folder>/TM/TM_Building.shp ..., from
https://osdatahub.os.uk/downloads/open/OpenMapLocal. The files: places as buildings.py left them, with typical houses.
"""
import argparse, json, math, os, sys
import duckdb, numpy as np, pyogrio.raw, pyproj, shapely
from shapely import STRtree
from shapely.geometry import Point
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from buildings import Place, polygon_of, parts

NEAR = 90            # only outlines this near a made-up house (metres)
TO_GRID, FROM_GRID = (pyproj.Transformer.from_crs(a, b, always_xy=True) for a, b in ((4326, 27700), (27700, 4326)))


def square_of(e, n):
    """The two letters of the National Grid's 100 km square."""
    i, j = math.floor(e / 1e5), 19 - math.floor(n / 1e5)
    return ''.join('ABCDEFGHJKLMNOPQRSTUVWXYZ'[k] for k in (j - j % 5 + (i + 10) // 5, j * 5 % 25 + i % 5))


def run(path, con, folder):
    pl = Place(path); made = [polygon_of(b) for b in pl.loc['buildings'] if b['source'] == 'approximate']
    row = {'file': os.path.basename(path), 'made_up': len(made)}
    if not made: return row
    x0, y0, x1, y1 = pl.bbox; (e0, e1), (n0, n1) = TO_GRID.transform([x0, x1], [y0, y1]); found = []
    for s in sorted({square_of(e, n) for e in (e0, e1) for n in (n0, n1)}):
        f = f'{folder}/{s}/{s}_Building.shp'
        if not os.path.exists(f): row['no_file'] = s; continue
        _, _, geometry, fields = pyogrio.raw.read(f, columns=['ID'], bbox=(e0 - 20, n0 - 20, e1 + 20, n1 + 20)); found += zip(fields[0], shapely.from_wkb(geometry))
    if not found: return row
    def to_place(c):
        lon, lat = FROM_GRID.transform(c[:, 0], c[:, 1]); return np.column_stack([(lon - pl.lon) * pl.kx, -(lat - pl.lat) * pl.ky])
    shapes = [shapely.transform(shapely.force_2d(g), to_place) for _, g in found]
    # Set right (a metre or two) by the buildings both have.
    known = [p for (w,) in pl.rows(con, 'b', 'g') for p in parts(pl.local(w))]; tree = STRtree(known); off = []
    for g in shapes:
        c = g.centroid
        for k in tree.query(c.buffer(7), 'intersects'):
            d = known[k].centroid
            if .8 < g.area / max(1, known[k].area) < 1.25 and c.distance(d) < 7: off.append((d.x - c.x, d.y - c.y))
    dx, dz = np.median(off, axis=0) if len(off) > 20 else (0, 0)
    wanted = STRtree(made); have = {i for (i,) in con.execute("SELECT id FROM b WHERE id LIKE 'os%'").fetchall()}; new = []
    for (name, _), g in zip(found, shapes):
        g = shapely.transform(g, lambda c: c + [dx, dz]); i = 'os' + name.replace('-', '')[:12]
        if i in have or not g.is_valid or not len(wanted.query(g, 'dwithin', distance=NEAR)): continue
        if any(known[k].intersection(g).area > .1 * min(g.area, known[k].area) for k in tree.query(g, 'intersects')): continue
        have.add(i); w = shapely.transform(g, lambda c: np.column_stack([c[:, 0] / pl.kx + pl.lon, pl.lat - c[:, 1] / pl.ky])); a, b, c, d = w.bounds
        new.append((math.floor((a + c) / 2 / .02), math.floor((b + d) / 2 / .01), i, None, None, None, None, None, None, True, False, shapely.to_wkb(w), a, b, c, d))
    if new: con.executemany(f"INSERT INTO b VALUES ({','.join('?' * 16)})", new)
    row.update(found=len(found), matched=len(off), moved=[round(float(dx), 2), round(float(dz), 2)], added=len(new)); return row


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--db', required=True); a.add_argument('--os', required=True); a.add_argument('files', nargs='+')
    a = a.parse_args(); con = duckdb.connect(a.db)
    for f in a.files: print(json.dumps(run(f, con, a.os)), flush=True)
