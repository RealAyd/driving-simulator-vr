#!/usr/bin/env python3
"""The traffic lights the map has exactly where one piece of a road ends and the next begins, and that a scene is without.

    python3 -I tools/centres/joint_lights.py <folder for what the map answers>

The scenes were made without a light that faces one way and stands at the very end of a road. For each such point in
public/scenes that has a light on the map, and no stop within 16 m for the traffic that comes to it: content/lights.json
(read by src/contracts/mappedLights.ts), by the map's way that arrives there: the map's point, which way along the road
(1 as it is drawn, -1 against), and the ways it goes on into; `back`: the map does not say which way it faces, or another
road runs in there, and the line is that far before it (metres), as the area builder has it; `own`: see OWN. The scene files are not touched. What the map has answered is
kept in the folder and not asked for again. Map data (c) OpenStreetMap contributors, ODbL.
"""
import collections, glob, gzip, json, math, os, re, subprocess, sys, time
import xml.etree.ElementTree as E

if len(sys.argv) < 2:
    sys.exit(__doc__)
kept = sys.argv[1]
os.makedirs(kept, exist_ok=True)
NEAR, BESIDE = 16, 2.5
# Lights with a set of their own, though those of another junction are near, further on along the same way: held red with those for a
# question asked only once the car is past the first, they kept it there for good.
OWN = {
    1633882941,  # Trowbridge, Longfield Road, where it comes together with its other half, before the Bythesea Road lights
}

# Roads with room for one car and lights at both ends, one end green at a time. Left out: each end would have a set of its own, both
# green at once, and be drawn as a crossing. They need one set with a stage for each end, all red while the road empties, no zigzags,
# and the road drawn one lane wide.
ONE_CAR = {
    203678471,  # Chadderton, Grimshaw Lane, under the bridge: 68 m, drawn 2 lanes of 3.3 m
    239330648,  # Pitlochry, Ferry Road: 29 m, one lane on the map
    275958533,  # Lichfield, Chesterfield Road: 44 m, one way at a time on the map
    191629511,  # Aberfeldy, Poplar Avenue on to the Tay Bridge: one lane on the map
    860055724,  # Durham, Saddler Street: 73 m, one way at a time
    388298194,  # Grantham, Springfield Road under the railway, its two ends: 101 m, one way at a time
    388298192,
    1180352565,  # Stevenage, Chequers Bridge Road: one lane
    1391731324,  # Enfield, Forty Hill and Bulls Cross, its two ends: one way at a time
    158602024,
    1077530229,  # Folkestone, Guildhall Street North and Broadmead Road, its two ends: 84 m, one way at a time
    1077530230,
    4907650,  # Haddington, Poldrate: the 33 m bridge 14 m on has one lane, its other end's light is in the scene
}


def ask(kind, ids, store):
    """The map's ways or nodes by number, into the store (None: not on the map any more)."""
    p = subprocess.run(['curl', '-sS', '--compressed', '-m', '120', '-A', 'route-tools/1.0', '-w', '\n%{http_code}',
                        f'https://api.openstreetmap.org/api/0.6/{kind}s?{kind}s=' + ','.join(ids)], capture_output=True, text=True)
    body, code = p.stdout.rsplit('\n', 1)
    time.sleep(2)
    if code == '404':
        # (A number that never was fails the whole answer: asked for one half at a time.)
        if len(ids) == 1:
            store[ids[0]] = None
        else:
            ask(kind, ids[:len(ids) // 2], store)
            ask(kind, ids[len(ids) // 2:], store)
        return
    if code != '200':
        sys.exit(f'The map answered {code}: run again to go on from here.')
    for e in E.fromstring(body).findall(kind):
        store[e.get('id')] = {'t': {t.get('k'): t.get('v') for t in e.findall('tag')}, 'n': [n.get('ref') for n in e.findall('nd')]}
    for i in ids:
        store.setdefault(i, None)


def answers(kind, ids):
    file = os.path.join(kept, f'{kind}s.json')
    store = json.load(open(file)) if os.path.exists(file) else {}
    todo = sorted((i for i in ids if i not in store), key=int)
    for k in range(0, len(todo), 500):
        ask(kind, todo[k:k + 500], store)
        json.dump(store, open(file, 'w'))
        print(f'{kind}s {min(k + 500, len(todo))} of {len(todo)}', flush=True)
    return store


def way(road):
    m = re.search(r'-(\d{4,})(?:-[^-]*)?$', road)
    return m and m.group(1)


def along(line, a):
    for p, q in zip(line, line[1:]):
        long = math.hypot(q['x'] - p['x'], q['z'] - p['z'])
        if a <= long or q is line[-1]:
            t = min(1, a / (long or 1))
            dx, dz = q['x'] - p['x'], q['z'] - p['z']
            return p['x'] + dx * t, p['z'] + dz * t, dx / (long or 1), dz / (long or 1)
        a -= long


# Where roads end together: two or more of any kind, or (a road that parts, or comes together) one way all of them.
joints = []
for f in sorted(glob.glob('public/scenes/*.json.gz')):
    place = json.load(gzip.open(f))['location']
    roads = {r['id']: r for r in place['roads']}
    ends = collections.defaultdict(list)
    for r in place['roads']:
        for end, p in ((-1, r['centreline'][0]), (1, r['centreline'][-1])):
            ends[round(p['x'], 1), round(p['z'], 1)].append((r['id'], end))
    stops = [(*(a := along(roads[s['roadId']]['centreline'], s['along']))[:2], a[2] * s['dir'], a[3] * s['dir'])
             for g in place.get('signals', []) for s in g['stops'] if s['roadId'] in roads]
    through = {(round(q['x'], 1), round(q['z'], 1)) for r in place['roads'] for q in r['centreline'][1:-1]}
    for p, at in ends.items():
        ids = {i for i, _ in at}
        if len(ids) == 2 or len(ids) > 2 and all(roads[i].get('oneway') for i in ids):
            if all(way(i) for i in ids):
                joints.append((p, at, roads, stops, p in through))
ways = answers('way', {way(i) for _, at, *_ in joints for i, _ in at})
points = []
for joint in joints:
    of = [ways[way(i)] for i, _ in joint[1]]
    if all(of):
        for n in set.intersection(*(set(w['n']) for w in of)):
            if any(n in (w['n'][0], w['n'][-1]) for w in of):
                points.append((n, joint))
nodes = answers('node', {n for n, _ in points})

out = collections.defaultdict(dict)
for n, ((x, z), at, roads, stops, through) in points:
    tags = (nodes[n] or {'t': {}})['t']
    if tags.get('highway') != 'traffic_signals':
        continue
    faces = {'forward': 1, 'backward': -1}.get(tags.get('traffic_signals:direction') or tags.get('direction'))
    # (One that faces one way, where a road runs on through the point, is that road's: those that only end there would have a line in the middle of it.)
    if faces and through:
        continue
    for road, end in at:
        w = ways[way(road)]['n']
        if n != w[-1 if end > 0 else 0]:
            continue
        r, line = roads[road], roads[road]['centreline']
        if r.get('oneway') and end < 0 or faces and faces != end:
            continue
        a, b = (line[-2], line[-1]) if end > 0 else (line[1], line[0])
        dx, dz = b['x'] - a['x'], b['z'] - a['z']
        d = math.hypot(dx, dz) or 1
        dx, dz = dx / d, dz / d
        if any(math.hypot(sx - x, sz - z) < NEAR and hx * dx + hz * dz > .7 and abs((sx - x) * dz - (sz - z) * dx) < BESIDE for sx, sz, hx, hz in stops):
            continue
        to = sorted({int(way(i)) for i, _ in at if i != road})
        if ONE_CAR & set(to):
            continue
        # (One way of the map, cut in two where it turns sharply: the light is at the way's own end, not at the cut.)
        if to == [int(way(road))]:
            continue
        # (Where another road runs in at the same point, a car at the point itself would wait in its way.)
        meets = len(to) > 1 and any(i != road and (e > 0 or not roads[i].get('oneway')) for i, e in at)
        # (Nor where nothing goes on from there: both come out on to a road that runs through.)
        meets = meets or all(e > 0 and roads[i].get('oneway') for i, e in at)
        back = not faces or meets
        # (A piece too short for that, in the middle of a junction, has no line, as in the builder.)
        short = back and sum(math.hypot(q['x'] - p['x'], q['z'] - p['z']) for p, q in zip(line, line[1:])) <= 11
        if short and len(to) > 1:
            continue
        # (Nor one lit at both its ends: a third and a fourth line in the middle, no car's length from those either side.)
        if short and all((nodes.get(w[k]) or {'t': {}})['t'].get('highway') == 'traffic_signals' for k in (0, -1)):
            continue
        said = out[way(road)].setdefault(end, {'node': int(n), 'dir': end, 'to': to, **({'back': 10} if back else {}), **({'own': True} if int(n) in OWN else {})})
        said['to'] = sorted({*said['to'], *to})
lines = [f'"{w}":{json.dumps(list(out[w].values()), separators=(",", ":"))}' for w in sorted(out, key=int)]
open('content/lights.json', 'w').write('{\n' + ',\n'.join(lines) + '\n}\n')
print(sum(len(v) for v in out.values()), 'lights on', len(out), 'ways')
