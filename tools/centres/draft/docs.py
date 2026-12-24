#!/usr/bin/env python3
"""docs.py <facts.json> <notes.json> : ROUTES.md and HOW_WE_BUILT_IT.md for a route made with auto.mjs and fin.py, with the checker's numbers.
notes: {ready:bool, row, drives:"...", fixed:[...], choose:"...", lacks:"...", half, svc, dump}"""
import sys,json,subprocess,re,os
f=json.load(open(sys.argv[1]));n=json.load(open(sys.argv[2]));s=f['slug'];B=os.path.dirname(f['spec']);sp=json.load(open(f['spec']));g=json.load(open(f'{B}/spec.json'));o=json.load(open(f'{B}/spec.out.json'));d=json.load(open(n['dump']))
ck=subprocess.run(['node','tools/centres/check_route.mjs',f'{s}-1'],capture_output=True,text=True).stdout;se=subprocess.run(['node','tools/centres/draft/sentences.mjs',f'{s}-1'],capture_output=True,text=True).stdout.strip()
km=re.search(r': ([\d.]+) km',ck)[1];sh=int(re.search(r'likely roads: (\d+)%',ck)[1]);kn=re.search(r'known junctions: (\d+) of (\d+)',ck);rd=re.search(r'Roads: (.*)',ck)[1];nm='NOT MET' in ck
gaps=[int(a) for a in re.findall(r'\(\+(\d+)\)',ck)];types=[c['type'] for c in sp['challenges']];near=min(x for x in gaps if x>=300) if any(x>=300 for x in gaps) else 0
W={'right':'right','left':'left','ahead':'on'}
def nice(q):return 'the test centre' if q=='Driving Test Centre' else q
steps=[];prev=None
for l in sp['legs']:
    if not l['n'] or l['n']==prev:continue
    if prev is not None:steps.append(f"{W[l['turn'] or 'ahead']} {'along' if l['turn']=='ahead' else 'into'} {nice(l['n'])}")
    prev=l['n']
txt=f"From {nice(sp['legs'][0]['n'] or 'the start')}: "+', '.join(steps)+'.'
sc={'lights':sum(1 for q in d['groups'] if q['kind']=='junction'),'roundabout or mini-roundabout':len(d['minis'])+len(d['rings']),'pedestrian crossing':len(d['cross']),'right turn across traffic':9}
has={'lights':'lights' in types,'roundabout or mini-roundabout':'mini' in types or 'roundabout' in types,'pedestrian crossing':'zebra' in types or 'crossing' in types,'right turn across traffic':'right' in types}
no=[f"no {k} ({'the area has none on the map' if not sc[k] else 'the area has some, but none on this loop where a challenge fits with the others'})" for k in has if not has[k]]
tl=', '.join(f'{a} {b}' for a,b in f['roads']);first='' if n['ready'] else f"**Not ready: no button in the app.** {n.get('why','')}\n\n"
if sh<60:first+=f"**Only {sh}% of this route is on traced roads (under 60%).**\n\n"
if f['traces']<10:first+=f"**Few traces: {f['traces']}.**\n\n"
rows=''.join(f'| {i+1} | {r[0]} | {r[1]} | {r[2]} |\n' for i,r in enumerate(o['rows']));fix=n.get('fixed') or []
R=f"""# {f['name']} decision route

{first}One "Decisions only" practice route (the build-all order, row {n['row']}) from the {f['name']} test centre, {f['address']}. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/{s}-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: {f['traces']} recorded traces ({tl}; routes last updated {f['updated']}). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start {o['start']}; end {o['end']}{'' if any(l['n']=='Driving Test Centre' for l in sp['legs']) else ', on the street by the test centre (its way in is not a road on the map)'}.

## {g['title'].split(': ',1)[1]} (scene `{s}-route-1`, {km} km)

{txt}

| # | Challenge | Road users | Right answer |
|---|---|---|---|
{rows}
**The mix.** {'It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.' if not no else 'Not here: '+'; '.join(no)+'.'}{' '+n['lacks'] if n.get('lacks') else ''}{' Seven challenges: eight do not fit 300 m apart on the traced loop (the owner’s decision).' if len(types)==7 else ''}

**Known junctions**: {kn[1]} of {kn[2]} by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): {'; '.join(f"{i+1} {c['ll']}" for i,c in enumerate(o['latlon']))}.

### Checker

`node tools/centres/check_route.mjs {s}-1`: {km} km; **{sh}%** on likely roads; {kn[1]} of {kn[2]} at known junctions; closest challenges {near} m apart, the pull-up and move-off pair aside. {'**Not all rules met**, see above.' if nm else 'All rules met.'} Roads: {rd}.

### Drive

{n['drives']}
{chr(10)+'Fixed on the way: '+'; '.join(fix)+'.'+chr(10) if fix else ''}
{re.sub(r'^\S+ ','',se).replace('new sentences: none | ','No new examiner sentences; ').replace('new sentences:','New examiner sentences:')}.
"""
P=json.load(open(f'content/packs/{s}/osm-patches.json')) if os.path.exists(f'content/packs/{s}/osm-patches.json') else []
H=f"""# How the {f['name']} route was built

Route 1 (23 December 2026, the build-all order, row {n['row']} of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

{f['addressNote']} {f['traces']} traces. `content/sources/pass2/{s}-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. {n['choose']}

## 3. Build

`python3 -I tools/centres/fetch_osm.py {s}.osm {f['lat']} {f['lon']} 1500 3 --patches content/packs/{s}/osm-patches.json`, then
`node tools/scenes/build_scene.mjs {s}-route-1 "{f['name']}" {f['lat']} {f['lon']} {n['half']} {s}.osm{' - - '+n['svc'] if n['svc'] else ''}` on OpenStreetMap data fetched 23 December 2026.
Map fixes: {len(P)} in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them{', and the test centre’s way in named "Driving Test Centre"' if n['svc'] else ''}).

The route files were generated from `tools/centres/draft/specs/{s}.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
"""
open(f'content/packs/{s}/ROUTES.md','w').write(R);open(f'content/packs/{s}/HOW_WE_BUILT_IT.md','w').write(H);open(f'tools/centres/draft/specs/{s}.spec.json','w').write(json.dumps(g,ensure_ascii=False)+'\n')
print(f"{f['name']} {s}-1 {'READY' if n['ready'] else 'NOT READY'} {sh}% of {km} km, {f['traces']} traces; {len(types)} challenges; {'; '.join(no) or 'full mix'}; {se.split('|',1)[1].strip()} {'NOT MET!' if nm else ''}")
