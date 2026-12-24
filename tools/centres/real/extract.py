#!/usr/bin/env python3
"""
The real map round every route scene and free-drive centre, out of Overture Maps (https://overturemaps.org), into one
DuckDB file that buildings.py (and the other tools here) read. Only the 2 km by 1 km cells our areas touch are fetched.

  python3 -m venv <work>/venv && <work>/venv/bin/pip install duckdb==2.0.1 shapely==2.2.0
  <work>/venv/bin/python tools/centres/real/extract.py <work> [--release 2026-12-16.0] [--types building,place] [files…]

<work> is a folder outside the repository (the file is about 700 MB). Without files: every scene and centre in public/.
Tables, by cell (i = floor(longitude / 0.02), j = floor(latitude / 0.01), of the thing's middle):
  b buildings   p places (businesses still open)   u land use   f street items   l land (trees, woods)   w water
"""
import argparse, glob, gzip, json, os, re, time, urllib.parse, urllib.request
from concurrent.futures import ProcessPoolExecutor
import duckdb

BUCKET = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
UK = (-8.75, 49.8, 1.9, 60.95)
SHAPE, FROM = 'ST_AsWKB(geometry) g', 'list_distinct(list_transform(sources, lambda s: s.dataset)) ds'
CELL = 'CAST(floor((x0+x1)/2/0.02) AS INT) i,CAST(floor((y0+y1)/2/0.01) AS INT) j'
# Overture's type: its theme, what is fetched, our table and what it keeps, how many fetch it at once.
TYPES = {
    'building': ('buildings', f'id,height,num_floors,class,subtype,roof_shape,names.primary AS title,{FROM},{SHAPE}', 'b',
                 "id,height,num_floors fl,class,subtype,roof_shape,title,list_contains(ds,'Microsoft ML Buildings') ml,list_contains(ds,'OpenStreetMap') osm,g", '', 2),
    'place': ('places', f"id,names.primary AS title,basic_category AS cat,brand['names']['primary'] AS brand,confidence,operating_status,{SHAPE}", 'p',
              'title,cat,brand,confidence,operating_status st', "WHERE coalesce(operating_status,'open')='open'", 1),
    'land_use': ('base', f'subtype,class,names.primary AS title,surface,{SHAPE}', 'u', 'subtype,class,title,surface,g', '', 1),
    'infrastructure': ('base', f'subtype,class,names.primary AS title,height,surface,{SHAPE}', 'f', 'subtype,class,title,height,surface,g', '', 1),
    'land': ('base', f'subtype,class,{SHAPE}', 'l', 'subtype,class,g', '', 1),
    'water': ('base', f'subtype,class,{SHAPE}', 'w', 'subtype,class,g', '', 1),
}


def cells(files):
    """The cells the areas touch (each area's box is in its file's sources)."""
    out = set()
    for f in files:
        d = json.loads(gzip.open(f).read())
        at = [m for s in d.get('location', d).get('sources', []) for m in re.findall(r'bbox ([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)', s.get('notes') or '')]
        if not at: print('no box, left out:', os.path.basename(f)); continue
        a, b, c, e = map(float, at[-1])
        out |= {(i, j) for i in range(int((a - .002) // .02), int((c + .002) // .02) + 1) for j in range(int((b - .001) // .01), int((e + .001) // .01) + 1)}
    return sorted(out)


def connect(path=':memory:'):
    c = duckdb.connect(path)
    c.execute('INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET threads=1')
    if os.environ.get('HTTPS_PROXY'): c.execute(f"SET http_proxy='{os.environ['HTTPS_PROXY']}'")
    if os.environ.get('SSL_CERT_FILE'): c.execute(f"SET ca_cert_file='{os.environ['SSL_CERT_FILE']}'")
    return c


def listing(prefix):
    keys, more = [], ''
    while more is not None:
        s = urllib.request.urlopen(f'{BUCKET}?list-type=2&prefix={prefix}' + (f'&continuation-token={urllib.parse.quote(more)}' if more else ''), timeout=60).read().decode()
        keys += re.findall(r'<Key>([^<]+\.parquet)</Key>', s)
        t = re.search(r'<NextContinuationToken>([^<]+)', s)
        more = t and t.group(1)
    return keys


def in_uk(keys):
    """Those of the files that have anything in the UK (from their footers)."""
    c, out = connect(), []
    for k in keys:
        lo, la, hi, ha = c.execute(f"""SELECT {','.join(f"{f}(CASE WHEN path_in_schema='bbox, {p}' THEN TRY_CAST(stats_{s}_value AS DOUBLE) END)"
            for f, p, s in (('min', 'xmin', 'min'), ('min', 'ymin', 'min'), ('max', 'xmax', 'max'), ('max', 'ymax', 'max')))}
            FROM parquet_metadata('{BUCKET}{k}') WHERE path_in_schema LIKE 'bbox%'""").fetchone()
        if lo is None or (hi > UK[0] and lo < UK[2] and ha > UK[1] and la < UK[3]): out.append(k)
    return out


def fetch(job):
    kind, columns, keys, where, out = job
    c, t = connect(), time.time()
    c.execute("SET memory_limit='1500MB'")
    c.execute('CREATE TABLE cells(i INTEGER, j INTEGER)')
    c.execute('INSERT INTO cells SELECT unnest(?), unnest(?)', [[a for a, _ in where], [b for _, b in where]])
    c.execute(f"""COPY (SELECT {columns},bbox.xmin x0,bbox.ymin y0,bbox.xmax x1,bbox.ymax y1 FROM read_parquet([{','.join(f"'{BUCKET}{k}'" for k in keys)}]) p
      WHERE bbox.xmin<{UK[2]} AND bbox.xmax>{UK[0]} AND bbox.ymin<{UK[3]} AND bbox.ymax>{UK[1]} AND EXISTS (SELECT 1 FROM cells
        WHERE cells.i=CAST(floor((p.bbox.xmin+p.bbox.xmax)/2/0.02) AS INT) AND cells.j=CAST(floor((p.bbox.ymin+p.bbox.ymax)/2/0.01) AS INT)))
      TO '{out}' (FORMAT parquet, COMPRESSION zstd)""")
    print(f"{kind}: {c.execute(f'SELECT count(*) FROM {chr(39)}{out}{chr(39)}').fetchone()[0]} from {len(keys)} files, {time.time() - t:.0f} s", flush=True)
    return kind, out


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('work'); a.add_argument('files', nargs='*'); a.add_argument('--release', default='2026-12-16.0'); a.add_argument('--types', default=','.join(TYPES))
    o = a.parse_args()
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
    where = cells(o.files or sorted(glob.glob(f'{root}/public/scenes/*.json.gz') + glob.glob(f'{root}/public/centres/*.json.gz')))
    kinds = o.types.split(',')
    print(len(where), 'cells;', ', '.join(kinds))
    with ProcessPoolExecutor(4) as pool:
        jobs = []
        for kind in kinds:
            theme, columns, _, _, _, at_once = TYPES[kind]
            keys = listing(f'release/{o.release}/theme={theme}/type={kind}/')
            keys = [k for ks in pool.map(in_uk, [keys[n::8] for n in range(8)]) for k in ks]
            jobs += [(kind, columns, keys[n::at_once], where, f'{o.work}/{kind}-{n}.parquet') for n in range(at_once) if keys[n::at_once]]
        done = list(pool.map(fetch, jobs))
    path = f'{o.work}/uk.duckdb'
    c = connect(path)
    for kind in kinds:
        _, _, table, keep, only, _ = TYPES[kind]
        c.execute(f"CREATE OR REPLACE TABLE {table} AS SELECT {CELL},{keep},x0,y0,x1,y1 FROM read_parquet({[p for k, p in done if k == kind]}) {only} ORDER BY 1,2")
    print({t: c.execute(f'SELECT count(*) FROM {t}').fetchone()[0] for t in (TYPES[k][2] for k in kinds)}, path, f'{os.path.getsize(path) // 10**6} MB')


if __name__ == '__main__':
    main()
