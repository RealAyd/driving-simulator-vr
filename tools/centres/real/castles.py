#!/usr/bin/env python3
"""
The walls of castles that the map has only as lines (a wall, a ruin), not as a building: into content/landmarks.json, from where
src/world/rightBuildings.ts puts them in as a place opens. No scene or centre file is changed.

  tools/centres/real/castles.py

Each is the ground between two lines of the map, the wall's outer face and its inner one, or a line with a thickness, in metres
from the first corner of a building the places' own files have (`by`), so it fits every place that has that building.
The lines come from the OpenStreetMap API, by way id.
"""
import gzip, json, math, os, subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
# The wall's id and name, the building it is placed by and a scene that has it, its outer and inner faces (ways of the map; or one
# way and a thickness), its height (metres).
CASTLES = [
    {'id': 'osm-362216663', 'name': 'Rothesay Castle', 'by': 'osm-606822665', 'scene': 'rothesay-route-1', 'outer': 362216663, 'inner': 362216659, 'height': 9},
    {'id': 'osm-888484352', 'name': 'Kisimul Castle', 'by': 'osm-888484359', 'scene': 'barra-route-1', 'outer': 888484352, 'thick': 1.5, 'height': 8},
]


def lines(ways, origin):
    """The ways as points of the scene: x east, z south, metres from its middle."""
    r = subprocess.run(['curl', '-s', '-m', '60', '--compressed', 'https://api.openstreetmap.org/api/0.6/ways.json?ways=' + ','.join(map(str, ways))], capture_output=True, text=True, check=True).stdout
    found = {e['id']: e['nodes'] for e in json.loads(r)['elements']}
    r = subprocess.run(['curl', '-s', '-m', '60', '--compressed', 'https://api.openstreetmap.org/api/0.6/nodes.json?nodes=' + ','.join(str(n) for w in found.values() for n in set(w))], capture_output=True, text=True, check=True).stdout
    kz = 111320; kx = kz * math.cos(math.radians(origin['lat']))
    at = {e['id']: ((e['lon'] - origin['lon']) * kx, -(e['lat'] - origin['lat']) * kz) for e in json.loads(r)['elements']}
    return [[at[n] for n in found[w]] for w in ways]


def footprint(c, origin):
    from shapely.geometry import LineString, Polygon
    if 'inner' in c:
        outer, inner = (Polygon(p) for p in lines([c['outer'], c['inner']], origin))
    else:
        line = lines([c['outer']], origin)[0]
        outer = Polygon(line).buffer(0)
        inner = outer.buffer(-c['thick'], join_style='mitre')
    ring = lambda g, ccw: list((g.simplify(.35).exterior if g.simplify(.35).exterior.is_ccw == ccw else g.simplify(.35).exterior.reverse()).coords)[:-1]
    a, b = ring(outer, True), ring(inner, False)
    # One outline: round the outside, across to the inside at the nearest corners, round that the other way, and back.
    i, j = min(((i, j) for i in range(len(a)) for j in range(len(b))), key=lambda k: math.dist(a[k[0]], b[k[1]]))
    d = math.dist(a[i], b[j]); gap = .04 / d
    n = (-(b[j][1] - a[i][1]) * gap, (b[j][0] - a[i][0]) * gap)
    back = lambda p: (p[0] + n[0], p[1] + n[1])
    out = [*a[i:], *a[:i], a[i], b[j], *b[j + 1:], *b[:j], b[j]]
    k = len(a)
    out[0], out[-1] = back(out[0]), back(out[-1])
    if not Polygon(out).is_valid: out = [*a[i:], *a[:i], a[i], b[j], *b[j + 1:], *b[:j], b[j]]; out[k], out[k + 1] = back(out[k]), back(out[k + 1])
    assert Polygon(out).is_valid, c['name']
    return [{'x': round(x, 2), 'z': round(z, 2)} for x, z in out]


added = {}
for c in CASTLES:
    pack = json.loads(gzip.open(f"{ROOT}/public/scenes/{c['scene']}.json.gz").read())
    o = next(b for b in pack['location']['buildings'] if b['id'] == c['by'])['footprint'][0]
    added[c['id']] = {'by': c['by'], 'name': c['name'], 'height': c['height'], 'outline': [v for p in footprint(c, pack['origin']) for v in (round(p['x'] - o['x'], 2), round(p['z'] - o['z'], 2))]}
    print(c['name'], len(added[c['id']]['outline']) // 2, 'corners')
path = ROOT + '/content/landmarks.json'
text = open(path).read().rstrip()
head = text[:text.index(',\n "added"')] if ',\n "added"' in text else text[:text.rindex('}')].rstrip()
with open(path, 'w') as f:
    f.write(head + ',\n "added": {\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in added.items()) + '\n }\n}\n')
