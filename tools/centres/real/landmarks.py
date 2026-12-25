#!/usr/bin/env python3
"""
content/landmarks.json: the buildings in the scenes and centres that the map marks as places of worship, or as things
nobody lives in (chimneys, tanks, silos, monuments, castle towers), though their own building tag says only 'yes'.

  tools/centres/real/landmarks.py [--tags cache.json]

Places made before the area builder read those tags (src/generator/buildCentre.js) have them as homes, shops or offices;
src/world/rightBuildings.ts puts them right as a place opens. A new place needs none of this. The tags are read from the
OpenStreetMap API, by building id, for every named or tall building; ADD, WORSHIP_TOO and TOWERS are set by hand.
"""
import argparse, collections, glob, gzip, json, math, os, re, subprocess, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
NAMED = re.compile(r"\b(church|chapel|cathedral|minster|kirk|capel|eglwys|eaglais|tabernacle?|masjid|mosque|islamic|muslim|gurdwara|mandir|temple|synagogue|kingdom hall|meeting house|salvation army|priory|abbey|baptist|methodist|evangelical|pentecostal|gospel|presbyterian|congregational|united reformed|christadelphian|quaker|st\.?|saint|saints|sant|our lady|holy|sacred|parish|trinity|christ|bethel|ebenezer|zion|sion|jesus|god|assembly|bethany|elim|faith|worship|bethesda|jehovah'?s?|spiritualist|christian|buddhist|unitarian|apexchurch|friends|fellowship|castle|tower|gate|monument|memorial|mill|gaol|keep|bastion|cross|obelisk|chimney|windmill|lighthouse|ruins?)\b", re.I)
WORSHIP = {'church', 'chapel', 'cathedral', 'mosque', 'temple', 'synagogue', 'kingdom_hall', 'place_of_worship', 'meeting_house', 'yes;church', 'gurdwara', 'shrine', 'gospel_hall'}
# Worship in a building of another sort looks like that sort (but a 'house' called St James' Church is one).
OTHER_SORT = {'house', 'detached', 'terrace', 'train_station', 'industrial', 'commercial', 'retail', 'university', 'school', 'warehouse', 'office', 'apartments'}
KIND = {'chimney': 'chimney', 'cooling_tower': 'chimney', 'storage_tank': 'tank', 'gasometer': 'tank', 'water_tower': 'tank', 'silo': 'silo', 'obelisk': 'column',
        **{k: 'masonry' for k in ('tower', 'windmill', 'lighthouse', 'monument', 'memorial', 'castle', 'castle_wall', 'fort', 'ruins', 'city_gate', 'gatehouse', 'martello_tower', 'clock_tower', 'bell_tower')}}
LIVED_IN = re.compile(r'\b(hall|cottage|mill|house|hotel|control)\b', re.I)
# By hand: what the map calls only 'yes' (or nothing), seen on the street; and one the map calls a castle that is a house.
ADD = {'ov-b405d37f283245': ['masonry'], 'osm-129705807': ['masonry'], 'osm-334670455': ['masonry'], 'osm-27215391': ['masonry'],
       'osm-824785630': ['column', 27], 'osm-175941041': ['chimney', 71],
       # The Saltoun Mausoleum; Rothesay Castle's gatehouse; and Kisimul Castle, out in its bay.
       'osm-1489254088': ['masonry', 11], 'osm-606822665': ['masonry', 11],
       'osm-888484354': ['masonry', 8], 'osm-888484355': ['masonry', 7], 'osm-888484356': ['masonry', 9], 'osm-888484357': ['masonry', 10],
       'osm-888484358': ['masonry', 7], 'osm-888484359': ['masonry', 17], 'osm-888484360': ['masonry', 7], 'osm-888484361': ['masonry', 8],
       # Alnwick Castle: its keep, its ranges, and the towers and walls round it (the Barbican and Abbott's Tower are above).
       'ov-5ebf4e90186b4f': ['masonry', 18], 'osm-129877522': ['masonry', 9], 'ov-754af1f75ded45': ['masonry', 7],
       'osm-129705784': ['masonry', 14], 'osm-129705793': ['masonry', 12], 'osm-129705798': ['masonry', 12], 'osm-129705810': ['masonry', 12],
       **{k: ['masonry', 8] for k in ('ov-30e4633b3fac4b', 'ov-6e2d77dc51e04a', 'ov-64b4d82f40904c', 'ov-ca3ccc1ead494a', 'ov-9d1347f006384d', 'ov-3c6528a3e54349',
          'ov-b4d6b8e1454a40', 'ov-0c51890a871748', 'ov-1860d0fe444c46', 'ov-74d820178e3749', 'osm-129877532', 'osm-129877535', 'osm-129877539', 'osm-195972661')}}
# Churches the map has only as a building with that name.
WORSHIP_TOO = ['osm-146225005', 'ov-f6b4077e4e164c', 'osm-449885436', 'osm-789763912', 'osm-333894629']
LEAVE_OUT = {'osm-42003475', 'osm-774711944', 'osm-201387233'}
# Towers and spires taller than the measured roofs can say (metres).
TOWERS = {'osm-89408633': 83, 'osm-28021345': 72, 'osm-149498084': 123, 'osm-4099626': 44, 'osm-41766672': 46, 'osm-27065040': 44, 'osm-90510664': 36, 'osm-243715841': 46}


def buildings():
    """Every real building with a name or some height: base id -> [use, name, height, whether that is only an estimate, area]."""
    out = {}
    for f in sorted(glob.glob(ROOT + '/public/scenes/*.gz') + glob.glob(ROOT + '/public/centres/*.gz')):
        for b in json.loads(gzip.open(f).read())['location']['buildings']:
            if b['source'] == 'approximate' or not (b.get('name') or b['height'] >= 12 or b['use'] == 'church'): continue
            p = b['footprint']; a = abs(sum(s['x'] * t['z'] - t['x'] * s['z'] for s, t in zip(p, p[1:] + p[:1]))) / 2
            out.setdefault('-'.join(b['id'].split('-')[:2]), []).append((b['use'], b.get('name'), b['height'], b.get('heightSource', 'estimated') == 'estimated', a))
    return out


def fetch(ids, have):
    ids = [i for i in ids if i not in have]
    while ids:
        r = subprocess.run(['curl', '-s', '-m', '60', '--compressed', '-w', '\n%{http_code}', 'https://api.openstreetmap.org/api/0.6/ways.json?ways=' + ','.join(ids[:250])], capture_output=True, text=True).stdout
        body, code = r.rsplit('\n', 1)
        if code == '200':
            got = {str(e['id']): e.get('tags', {}) for e in json.loads(body)['elements']}
            have.update({i: got.get(i) for i in ids[:250]}); ids = ids[250:]; time.sleep(3)
        elif code == '429': time.sleep(int((re.search(r'in (\d+) sec', body) or [0, 20])[1]) + 2)
        else: raise SystemExit(f'the map answered {code}: {body[:200]}')
    return have


def structure(t, name):
    if name and LIVED_IN.search(name): return None
    for v in (t.get('man_made'), t.get('building'), t.get('historic')):
        if v in KIND: return KIND[v]
    return None


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--tags'); a = a.parse_args()
    B = buildings()
    ask = [i[4:] for i, bs in B.items() if i.startswith('osm-') and any((u != 'church' and n and NAMED.search(n)) or (h >= 12 and u != 'church' and u != 'shop' and s <= 400) or h >= 18 for u, n, h, e, s in bs)]
    have = json.load(open(a.tags)) if a.tags and os.path.exists(a.tags) else {}
    fetch(sorted(ask, key=int), have)
    if a.tags: json.dump(have, open(a.tags, 'w'))
    churches, structures = list(WORSHIP_TOO), dict(ADD)
    for i in ask:
        t = have.get(i) or {}; k = 'osm-' + i; b = t.get('building')
        if k in structures or k in LEAVE_OUT or k in WORSHIP_TOO: continue
        use, name, height, guessed, area = B[k][0]
        if (t.get('amenity') == 'place_of_worship' and (b not in OTHER_SORT or b in ('house', 'detached') and re.search(r'\b(church|chapel)\b', name or '', re.I))) or b in WORSHIP:
            if any(u != 'church' for u, *_ in B[k]): churches.append(k)
            continue
        kind = structure(t, name)
        if not kind: continue
        given = re.match(r'\d+(\.\d+)?', t.get('height', ''))
        tall = float(given[0]) if given else None
        # (A clock tower with no height anywhere was given a garden shed's.)
        if not tall and guessed and (t.get('man_made') == 'tower' or b == 'tower' or t.get('historic') == 'monument'): tall = max(8, min(20, round(2.8 * math.sqrt(area))))
        structures[k] = [kind, *([round(tall, 1)] if tall else [])]
    lines = lambda d: ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v) for k, v in sorted(d.items()))
    # (An id of the map is written as its number alone; the others, from Overture, whole.)
    churches = [c[4:] if c.startswith('osm-') else c for c in sorted(churches, key=lambda c: (not c.startswith('osm-'), len(c), c))]
    rows = ',\n'.join('  ' + json.dumps(' '.join(churches[n:n + 10])) for n in range(0, len(churches), 10))
    # (What castles.py wrote stays.)
    old = open(ROOT + '/content/landmarks.json').read(); added = old[old.index(',\n "added"'):] if ',\n "added"' in old else '\n}\n'
    with open(ROOT + '/content/landmarks.json', 'w') as f:
        f.write('{\n "source": "OpenStreetMap contributors, ODbL 1.0 (tools/centres/real/landmarks.py)",\n "churches": [\n' + rows + '\n ],\n "structures": {\n' + lines(structures) + '\n },\n "towers": {\n' + lines(TOWERS) + '\n }' + added)
    print(len(churches), 'churches,', len(structures), 'structures', collections.Counter(v[0] for v in structures.values()))
