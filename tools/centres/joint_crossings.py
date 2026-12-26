#!/usr/bin/env python3
"""The signal crossings the map has close to where one piece of a road ends, and that a scene is without, at the points below.

    python3 -I tools/centres/joint_crossings.py <folder for what the map answers>

The scenes were made without a crossing within 8 m of the end of a piece of road, taken for one in the middle of a junction: beside
a wide junction the half on the way out was gone, or all of it. For each point below, every signal crossing the map has within
WITHIN metres of it and the scene has not: added to content/crossings.json (read by src/contracts/mappedCrossings.ts), by the road
it is on. What is there already stays. The scene files are not touched. Map data (c) OpenStreetMap contributors, ODbL.
"""
import gzip, json, math, os, re, subprocess, sys, time
import xml.etree.ElementTree as E

# A scene, and the map's points on ways its routes are driven. ALONE: in mid-street, with no lights for that half of the road.
POINTS = {
    'barry-route-1': [4381103549], 'blackburn-with-darwen-route-1': [5010072446], 'chesterfield-route-2': [350356518],
    'tolworth-route-1': [8525519219], 'ashford-london-middlesex-route-1': [3574226336, 9939503863], 'enfield-innova-route-4': [13792417757],
    'loughborough-route-1': [760495542], 'wood-green-london-route-1': [12222789818], 'wood-green-london-route-2': [12959356306],
    'ashfield-route-1': [8066478433], 'barrow-in-furness-route-1': [10157360538, 13932512531], 'bradford-thornbury-route-1': [12568504070],
    'cardiff-llanishen-route-1': [10029906894], 'gloucester-route-1': [4837280985], 'melton-mowbray-route-1': [3923436474],
    'birmingham-garretts-green-route-1': [2397543671], 'birmingham-south-yardley-route-1': [1557236589], 'chadderton-route-1': [8621384579],
    'gillingham-route-1': [1024590601], 'nottingham-colwick-route-1': [3946882591], 'norwich-peachman-way-route-1': [685119359],
}
ALONE = {2397543671, 1557236589, 8621384579, 1024590601, 3946882591, 14073175127, 685119359}
# OUT: a one-way road that begins this near before its crossing (metres) begins at the junction: the crossing is on the way out.
# Moved along its road, so that its studs are not on those of the road's other half, which lies a little over it (metres).
AT = {7579090528: 10.2}  # Wood Green, Bounds Green Road
WITHIN, END, OUT = 32, 1.6, 10

if len(sys.argv) < 2:
    sys.exit(__doc__)
kept = sys.argv[1]
os.makedirs(kept, exist_ok=True)


def answers(kind, ids):
    """The map's ways or nodes by number, kept in the folder."""
    file = os.path.join(kept, f'crossing-{kind}s.json')
    store = json.load(open(file)) if os.path.exists(file) else {}
    todo = sorted({i for i in ids if i not in store}, key=int)
    for k in range(0, len(todo), 400):
        p = subprocess.run(['curl', '-sS', '--fail', '--compressed', '-m', '120', '-A', 'route-tools/1.0',
                            f'https://api.openstreetmap.org/api/0.6/{kind}s?{kind}s=' + ','.join(todo[k:k + 400])], capture_output=True, text=True)
        if p.returncode:
            sys.exit(p.stderr)
        for e in E.fromstring(p.stdout).findall(kind):
            store[e.get('id')] = {'t': {t.get('k'): t.get('v') for t in e.findall('tag')}, 'n': [n.get('ref') for n in e.findall('nd')],
                                  'p': [float(e.get('lat')), float(e.get('lon'))] if e.get('lat') else None}
        json.dump(store, open(file, 'w'))
        time.sleep(2)
    return store


def way(road):
    m = re.search(r'-(\d{4,})(?:-[^-]*)?$', road)
    return m and m.group(1)


def on(line, x, z):
    """How far along a line the nearest point to this one is, how far off, and how long the line is."""
    best, gone = (math.inf, 0), 0
    for a, b in zip(line, line[1:]):
        dx, dz = b['x'] - a['x'], b['z'] - a['z']
        d = math.hypot(dx, dz) or 1e-9
        u = max(0, min(1, ((x - a['x']) * dx + (z - a['z']) * dz) / d / d))
        best = min(best, (math.hypot(a['x'] + dx * u - x, a['z'] + dz * u - z), gone + d * u))
        gone += d
    return best[1], best[0], gone


scenes = {}
for s in POINTS:
    d = json.load(gzip.open(f'public/scenes/{s}.json.gz'))
    o = d['origin']
    scenes[s] = d['location'], o, 111320 * math.cos(math.radians(o['lat']))
first = answers('node', {str(n) for v in POINTS.values() for n in v})
near = {}
for s, nodes in POINTS.items():
    place, o, kx = scenes[s]
    at = [((first[str(n)]['p'][1] - o['lon']) * kx, -(first[str(n)]['p'][0] - o['lat']) * 111320) for n in nodes]
    near[s] = at, [r for r in place['roads'] if way(r['id']) and any(on(r['centreline'], x, z)[1] < WITHIN for x, z in at)]
ways = answers('way', {way(r['id']) for _, roads in near.values() for r in roads})
nodes = answers('node', {n for _, roads in near.values() for r in roads for n in ways.get(way(r['id']), {'n': []})['n']})

out = json.load(open('content/crossings.json'))
for s, (at, roads) in near.items():
    place, o, kx = scenes[s]
    there = {c['id'] for c in place['crossings']}
    found, oneway = {}, {r['id']: r.get('oneway') for r in roads}
    for r in roads:
        for n in ways.get(way(r['id']), {'n': []})['n']:
            t = nodes[n]['t']
            if t.get('crossing') != 'traffic_signals' and t.get('crossing_ref') not in ('pelican', 'puffin', 'toucan', 'pegasus') or f'signal-{n}' in there:
                continue
            x, z = (nodes[n]['p'][1] - o['lon']) * kx, -(nodes[n]['p'][0] - o['lat']) * 111320
            along, off, long = on(r['centreline'], x, z)
            if off < 4 and any(math.hypot(x - a, z - b) < WITHIN for a, b in at) and long > 2 * END:
                found.setdefault(n, []).append((along > 1, r['id'], along, long, x, z))
    # (One for cyclists right beside the one for people on foot: one crossing here.)
    foot = [v[0][4:] for n, v in found.items() if nodes[n]['t'].get('bicycle') == 'no'] + [
        ((nodes[c[7:]]['p'][1] - o['lon']) * kx, -(nodes[c[7:]]['p'][0] - o['lat']) * 111320) for c in there if c[7:] in nodes and nodes[c[7:]]['t'].get('bicycle') == 'no']
    for n, places in found.items():
        if nodes[n]['t'].get('bicycle') == 'designated' and any(math.hypot(places[0][4] - a, places[0][5] - b) < 12 for a, b in foot):
            continue
        # (Where pieces meet at it: on the one that goes on from there, which all the traffic takes. One with lights of its own is on
        # the piece that comes to it: there is no room for its stop line on the other.)
        _, road, along, long, x, z = (max if int(n) in ALONE else min)(places)
        if road in out and out[road]['node'] != int(n) or any(c['roadId'] == road and abs(c['along'] - along) < 6 for c in place['crossings']):
            print('  not put:', s, n, road, round(along, 1))
            continue
        out[road] = {'node': int(n), 'along': AT.get(int(n), round(max(END, min(long - END, along)), 1)), 'long': round(long, 1), **({'lights': 'alone'} if int(n) in ALONE else {'lights': 'out'} if along < OUT and oneway[road] else {})}
        print(s, n, road, out[road], round(x, 1), round(z, 1))
open('content/crossings.json', 'w').write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(v)}' for k, v in out.items()) + '\n}\n')
