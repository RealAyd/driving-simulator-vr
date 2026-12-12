#!/usr/bin/env python3
"""Writes public/integrations/centre-roads/<key>.json for every centre in public/integrations/centre-routes.json:
the main roads and roundabouts round the test centre, for the Driving Practice (Practical) app's map, where learners
tap the roads their test used (agreed with the Practical session, 12 December 2026). Only road and junction ids come
back from learners, never a tap point.

    python3 -I tools/centres/centre_roads.py [<key> ...]

From OpenStreetMap through public Overpass mirrors (overpass.openstreetmap.fr is now whitelist-only; one query a centre, a pause between): through roads within 3 km, residential
streets within 1.5 km, roundabouts within 3 km. Lines simplified to at most 20 points; files kept under 300 KB.
"""
import json, math, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'integrations', 'centre-roads')
ENDPOINTS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
MAIN = 'motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified'
LIMIT = 300_000

def centre_position(key, routes):
    ev = os.path.join(ROOT, 'content', 'sources', 'pass2', f'{key}-evidence.json')
    if os.path.exists(ev):
        p = json.load(open(ev)).get('centre_position')
        if p and p.get('lat'): return p['lat'], p['lon']
    pts = [r['polyline'][0] for r in routes if r.get('polyline')]
    return (pts[0][0], pts[0][1]) if pts else None

def query(lat, lon):
    q = (f'[out:json][timeout:120];('
         f'way[highway~"^({MAIN})$"](around:3000,{lat},{lon});'
         f'way[highway=residential](around:1500,{lat},{lon});'
         f'way[junction=roundabout](around:3000,{lat},{lon});'
         f'node[highway=mini_roundabout](around:3000,{lat},{lon}););out tags geom;')
    for attempt in range(4):
        r = subprocess.run(['curl', '-sS', '-m', '180', '-A', 'DrivingPractice-roads/1.0', '--data-urlencode', f'data={q}', ENDPOINTS[attempt % 2]],
                           capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.startswith('{'):
            return json.loads(r.stdout)
        time.sleep(20 * (attempt + 1))
    raise RuntimeError(f'Overpass did not answer for {lat},{lon}')

def metres(a, b, kx):
    return math.hypot((b[1] - a[1]) * kx, (b[0] - a[0]) * 111320)

def simplify(pts, n, kx):
    def dp(p, tol):
        if len(p) < 3: return p
        a, b = p[0], p[-1]
        ax, az, bx, bz = a[1] * kx, a[0] * 111320, b[1] * kx, b[0] * 111320
        L = math.hypot(bx - ax, bz - az) or 1e-9
        dm, im = 0, 0
        for i in range(1, len(p) - 1):
            x, z = p[i][1] * kx, p[i][0] * 111320
            d = abs((bz - az) * x - (bx - ax) * z + bx * az - bz * ax) / L
            if d > dm: dm, im = d, i
        return dp(p[:im + 1], tol)[:-1] + dp(p[im:], tol) if dm > tol else [a, b]
    tol, out = 2.0, pts
    while len(out := dp(pts, tol)) > n: tol *= 1.5
    return out

def build(c):
    pos = centre_position(c['key'], c['routes'])
    if not pos:
        print(f"{c['key']}: no position, skipped"); return
    lat, lon = pos
    kx = 111320 * math.cos(lat * math.pi / 180)
    data = query(lat, lon)
    roads, rings = [], []
    for e in data.get('elements', []):
        t = e.get('tags', {})
        if e['type'] == 'node':
            rings.append({'junction_id': f"osm:node:{e['id']}", 'kind': 'mini_roundabout', 'name': t.get('name'), 'position': [round(e['lat'], 6), round(e['lon'], 6)]})
            continue
        geom = [[g['lat'], g['lon']] for g in e.get('geometry', [])]
        if len(geom) < 2: continue
        length = sum(metres(geom[i - 1], geom[i], kx) for i in range(1, len(geom)))
        line = [[round(a, 6), round(b, 6)] for a, b in simplify(geom, 20, kx)]
        if t.get('junction') == 'roundabout':
            mid = [round(sum(g[0] for g in geom) / len(geom), 6), round(sum(g[1] for g in geom) / len(geom), 6)]
            rings.append({'junction_id': f"osm:way:{e['id']}", 'kind': 'roundabout', 'name': t.get('name'), 'position': mid, 'line': line})
        else:
            roads.append({'road_id': f"osm:way:{e['id']}", 'name': t.get('name'), 'ref': t.get('ref'), 'kind': t.get('highway'),
                          'length_m': round(length), 'line': line})
    roads.sort(key=lambda r: (r['name'] is None, -r['length_m']))
    out = {'version': 1, 'centre': c['centre'], 'key': c['key'], 'centre_position': [round(lat, 6), round(lon, 6)],
           'source': 'OpenStreetMap contributors (ODbL)', 'roads': roads, 'roundabouts': rings}
    # Over the limit: the shortest unnamed residential streets go first.
    # (A twentieth of what is left at a time: one size check per batch, not per street.)
    while len(json.dumps(out, separators=(',', ':'))) > LIMIT and roads:
        pool = [r for r in roads if r['kind'] == 'residential'] or roads
        pool.sort(key=lambda r: (r['name'] is not None, r['length_m']))
        for r in pool[:max(1, len(roads) // 20)]: roads.remove(r)
    os.makedirs(OUT, exist_ok=True)
    s = json.dumps(out, separators=(',', ':'))
    open(os.path.join(OUT, f"{c['key']}.json"), 'w').write(s + '\n')
    print(f"{c['key']}: {len(roads)} roads, {len(rings)} roundabouts, {len(s) // 1024} KB")

if __name__ == '__main__':
    centres = json.load(open(os.path.join(ROOT, 'public', 'integrations', 'centre-routes.json')))['centres']
    missing_only = '--missing' in sys.argv
    want = set(a for a in sys.argv[1:] if not a.startswith('--'))
    failed = []
    for c in centres:
        if want and c['key'] not in want: continue
        if missing_only and os.path.exists(os.path.join(OUT, c['key'] + '.json')): continue
        try: build(c)
        except RuntimeError as e: print(f"{c['key']}: {e}"); failed.append(c['key'])
        time.sleep(5)
    if failed: raise SystemExit('Failed: ' + ' '.join(failed))
