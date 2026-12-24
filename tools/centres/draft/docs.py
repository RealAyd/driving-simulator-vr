#!/usr/bin/env python3
"""docs.py <build-dir> <rp.json key data as JSON: {slug,name,address,traces,roads:[[n,c]],scene:{lat,lon,half}}> <notes.json: {missing,evidence?,notes?,found:[[problem,fix],...],drives}>
Writes content/packs/<slug>/ROUTES.md and HOW_WE_BUILT_IT.md, the route map PNG and the route's entry in src/decision/routeEvidence.json, from the spec and what gen.mjs and check_route.mjs say. Run after the last change."""
import sys,json,subprocess,re,os,datetime
B,meta,notes=sys.argv[1:4];M=json.load(open(meta));N=json.load(open(notes));s=M['slug'];T=os.path.dirname(os.path.abspath(__file__))
D=f"{datetime.date.today().day} {datetime.date.today():%B %Y}"
sp=json.load(open(f'{B}/spec.json'));o=json.load(open(f'{B}/spec.out.json'))
c=subprocess.run(['node','tools/centres/check_route.mjs',f'{s}-1','--json',f'{B}/ev-entry.json'],capture_output=True,text=True);t=c.stdout
assert 'NOT MET' not in t,[l for l in t.split('\n') if 'NOT MET' in l]
km=re.search(r': ([\d.]+) km',t)[1];sh=int(re.search(r'likely roads: (\d+)%',t)[1]);kn=re.search(r'At known junctions: (\d+) of (\d+)',t);
p='src/decision/routeEvidence.json';a=json.load(open(p));a.update(json.load(open(f'{B}/ev-entry.json')));open(p,'w').write(json.dumps(a,indent=1)+'\n')
subprocess.run(['node',f'{T}/probe.mjs','plan',f'{B}/spec.json',f'{B}/dump.json'],capture_output=True)
d=json.load(open(f'{B}/dump.json'));px=[q[0] for q in d['path']];pz=[q[1] for q in d['path']];json.dump(o['marks'],open(f'{B}/marks.json','w'));os.makedirs(f'content/sources/pass2/{s}',exist_ok=True)
png=f'content/sources/pass2/{s}/{s}-route-1.png';subprocess.run([sys.executable,'-I',f'{T}/draw.py',f'{B}/dump.json',png,str((min(px)+max(px))/2),str((min(pz)+max(pz))/2),str(max(max(px)-min(px),max(pz)-min(pz))/2+120),f'{B}/marks.json'],check=True,capture_output=True)
rd=', '.join(f'{a} {b}' for a,b in M['roads']);n=len(o['rows'])
rows='\n'.join(f"| {i+1} | {r[0]} ({l['ll']}) | {r[1]} | {r[2]} |" for i,(r,l) in enumerate(zip(o['rows'],o['latlon'])))
legs=[];
low=f"**Under 60%: {sh}% of this route is on traced roads** (the bar is 50%).\n\n" if sh<60 else ''
os.makedirs(f'content/packs/{s}',exist_ok=True)
open(f'content/packs/{s}/ROUTES.md','w').write(f"""# {M['name']} decision route

{low}One "Decisions only" practice route (the build-all order, {D}, row {M['row']}) from the {M['name']} test centre,
{M['address']} (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/{s}-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's {M['traces']} recorded traces ({rd}; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. {N.get('evidence','')}

## {sp['title'].split(': ',1)[-1]} (scene `{s}-route-1`, {km} km)

{sp['doc']}
Departure {o['start']}; return {o['end']}.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
{rows}

**The mix.** {N['missing']} {N.get('notes','')}

### Checker

`node tools/centres/check_route.mjs {s}-1`: {km} km; **{sh}%** on traced roads; {kn[1]} of {kn[2]} at known junctions; no NOT MET.

### Drives

{N['drives']}

Route map: `{png}`.
""")
pt=f'content/packs/{s}/osm-patches.json';fix=f"Map fixes, each with its reason: `osm-patches.json`." if os.path.exists(pt) else 'No map fixes.'
found='\n'.join(f'| {a} | {b} |' for a,b in N.get('found',[])) or '| Nothing | |'
sc=M['scene']
open(f'content/packs/{s}/HOW_WE_BUILT_IT.md','w').write(f"""# How the {M['name']} route was built

Route 1 ({D}, the build-all order, row {M['row']} of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives {M['address']}. The {M['traces']} recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is {km} km with {sh}% on them.
3. **Build.** `build_scene.mjs {s}-route-1 "{M['name']}" {sc['lat']} {sc['lon']} {sc['half']}` on OpenStreetMap data fetched 23 December 2026. {fix}
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
{found}
""")
print(s,km,'km',sh,'%',kn[0])
