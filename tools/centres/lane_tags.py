#!/usr/bin/env python3
"""The lanes and lane arrows the map gives for the roads of several lanes in public/scenes, asked for once.

    python3 -I tools/centres/lane_tags.py <folder for what the map answers>

For each road with two lanes or more one way, or three or more both ways: how many lanes go each way, and what each lane is
for (lanes, lanes:forward, lanes:backward, turn:lanes and its two directions), by the map's way (the number at the end of a
road's id). Writes content/roadLanes.json (read by src/world/roadLanes.ts), only
the ways that say more than how many lanes: "2,1;l|tr" is two lanes the way the road is drawn, one back, and the arrows in the
two from the left (l left, t ahead, r right), then after another ; those of the lanes back. The scene files are not touched.
An answer kept in the folder is not asked for again. Map data (c) OpenStreetMap contributors, ODbL.
"""
import glob, gzip, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

if len(sys.argv) < 2:
    sys.exit(__doc__)
kept = sys.argv[1]
os.makedirs(kept, exist_ok=True)
ways = set()
for f in glob.glob('public/scenes/*.json.gz'):
    for r in json.load(gzip.open(f))['location']['roads']:
        m = re.search(r'-(\d{4,})(-[^-]*)?$', r['id'])
        if m and r['lanes']['count'] >= (2 if r.get('oneway') else 3):
            ways.add(int(m.group(1)))
ways = sorted(ways)


def ask(i):
    out = os.path.join(kept, f'{ways[i]}.json')
    if not os.path.exists(out):
        url = 'https://api.openstreetmap.org/api/0.6/ways.json?ways=' + ','.join(map(str, ways[i:i + 400]))
        for attempt in range(4):
            p = subprocess.run(['curl', '-sS', '--compressed', '--fail', '-m', '120', '-A', 'route-tools/1.0', url], capture_output=True)
            if p.returncode == 0:
                break
            time.sleep(5 * (attempt + 1))
        else:
            # (A way since taken out of the map fails the whole answer: asked for one half at a time.)
            sys.exit(f'{ways[i]}: {p.stderr.decode()[:200]}')
        open(out, 'wb').write(p.stdout)
    return json.load(open(out))['elements']


with ThreadPoolExecutor(3) as pool:
    got = [e for part in pool.map(ask, range(0, len(ways), 400)) for e in part]
ARROW = {'left': 'l', 'slight_left': 'l', 'sharp_left': 'l', 'through': 't', 'right': 'r', 'slight_right': 'r', 'sharp_right': 'r'}


def arrows(t):
    """'left|through;right' as 'l|tr': each lane from the left; one with no arrow is empty."""
    lanes = [''.join(sorted({ARROW[a] for a in lane.split(';') if a in ARROW}, key='ltr'.index)) for lane in (t or '').split('|')]
    return '|'.join(lanes) if any(lanes) else ''


def number(t, k):
    return int(t[k]) if t.get(k, '').isdigit() else None


out = {}
for e in got:
    t = e.get('tags', {})
    one = t.get('oneway') in ('yes', '1', 'true') or t.get('junction') in ('roundabout', 'circular')
    ahead, back = arrows(t.get('turn:lanes:forward') or (t.get('turn:lanes') if one else '')), '' if one else arrows(t.get('turn:lanes:backward'))
    total, f, b = number(t, 'lanes'), number(t, 'lanes:forward'), number(t, 'lanes:backward')
    if one:
        f, b = total, 0
    else:
        both = number(t, 'lanes:both_ways') or 0
        f = f or (len(ahead.split('|')) if ahead else None)
        b = b or (len(back.split('|')) if back else None)
        if total:
            f = f or (total - both - b if b else None)
            b = b or (total - both - f if f else None)
    if one and not ahead or not f or b is None or (not one and b < 1):
        continue
    out[str(e['id'])] = f'{f},{b};{ahead};{back}'.rstrip(';')
with open('content/roadLanes.json', 'w') as o:
    o.write('{\n' + ',\n'.join(f'"{k}":"{v}"' for k, v in sorted(out.items(), key=lambda q: int(q[0]))) + '\n}\n')
print(f'{len(ways)} roads asked for, {len(got)} answered, {len(out)} with lanes for each way or arrows: content/roadLanes.json, {os.path.getsize("content/roadLanes.json")} bytes')
