#!/usr/bin/env python3
"""fin.py <facts.json> : from a chosen spec (auto.mjs) to a wired route: gen, evidence file, index.ts, evidence numbers, checker, pull-ups.
facts: {slug,name,camel,CONST,spec,osm,lat,lon,origin,address,addressNote,url,updated,traces,roads:[[n,count]],read,date}"""
import sys,json,subprocess,re,os
f=json.load(open(sys.argv[1]));s=f['slug'];sp=json.load(open(f['spec']));B=os.path.dirname(f['spec'])
def run(*a,ok=False):
    r=subprocess.run(a,capture_output=True,text=True)
    if r.returncode and not ok:print(r.stdout[-1500],r.stderr[-1500]);sys.exit(1)
    return r.stdout
legs=[l for l in sp['legs'] if l['n']];tr={a.lower() for a,_ in f['roads']};ln={}
for l in legs:ln[l['n']]=ln.get(l['n'],0)+l['to']-l['from']
two=[n for n,_ in sorted(ln.items(),key=lambda q:(q[0].lower() not in tr,-q[1])) if n!='Driving Test Centre'][:2]
title=f"{f['name']}: {' and '.join(two)}"
word={'emerge':lambda c:f"turning {c['dir']} on to {c['to']}",'right':lambda c:f"right into {c['to']} across oncoming traffic" if c['to']!='Driving Test Centre' else 'right into the test centre across oncoming traffic','lights':lambda c:f"the lights on {c['road']}",'crossing':lambda c:f"a signal crossing on {c['road']}",'zebra':lambda c:f"a zebra crossing on {c['road']}",'mini':lambda c:f"a mini-roundabout on {c['road']}",'roundabout':lambda c:f"a roundabout on {c['road']}",'ped':lambda c:f"a pedestrian stepping out on {c['road']}",'pullup':lambda c:f"pulling up and moving off on {c['road']}"}
w=[word[c['type']](c) for c in sp['challenges'] if c['type']!='moveoff'];N={7:'seven',8:'eight'}[len(sp['challenges'])]
g={k:v for k,v in sp.items() if k not in('traced','known','legs')}
g.update(slug=s,camel=f['camel'],n=1,id=f'{s}-1',CONST=f['CONST'],name=f['name'],title=title,doc=f"{title}: {N} challenges on a loop from the test centre: {', '.join(w[:-1])} and {w[-1]}.")
gs=f'{B}/spec.json';json.dump(g,open(gs,'w'),indent=1,ensure_ascii=False)
o=run('node','tools/centres/draft/gen.mjs',gs,ok=True)
if 'WARN' in o:print('GEN',[l for l in o.split('\n') if 'WARN' in l])
if 'written' not in o:print(o[-1500]);sys.exit(1)
out=json.load(open(f'{B}/spec.out.json'));ll={c['id']:c['ll'] for c in out['latlon']}
K=111320*__import__('math').cos(f['origin'][0]*3.141592653589793/180);J=[]
for k in sp['known']:
    if not ll.get(k['id']):continue
    a,b=map(float,ll[k['id']].split(','));kind={'roundabout':'roundabout','mini':'mini-roundabout'}.get(k['type'],'junction')
    nm=f"{k['road']} at {k['to']}" if k['to'] and k['to']!=k['road'] else k['road'];nm+={'lights':', the lights','zebra':', the zebra crossing','crossing':', the signal crossing','mini':', the mini-roundabout','roundabout':', the roundabout'}.get(k['type'],'')
    if any(j['name']==nm for j in J):continue
    J.append({'name':nm,'kind':kind,'x':(b-f['origin'][1])*K,'z':-(a-f['origin'][0])*111320,'note':'Our reading: two traced roads meet.' if k['type'] in('emerge','right') else 'Our reading: a feature of a traced road.'})
ev={'slug':s,'centre':f['name'],'lat':f['lat'],'lon':f['lon'],'address':f['address'],'address_note':f['addressNote'],'url':f['url'],'traces':f['traces'],'roads':f['roads'],'osm':f['osm'],'origin':f['origin'],'checked':f['date'],'published':f"routes last updated {f['updated']}",'junctions':J,
 'note':f"{f['traces']} GPS traces of real tests. Roads used most: {', '.join(f'{a} {b}' for a,b in f['roads'])} (of {f['traces']}). The single-route pages are closed to robots and were not read.",'summary':f"One source names roads (recorded traces), so every road is likely and none confirmed. {f['traces']} traces."}
json.dump(ev,open(f'{B}/ev.json','w'));print(run(sys.executable,'-I','tools/centres/draft/evidence.py',f'{B}/ev.json').strip())
e=f'content/sources/pass2/{s}-evidence.json';t=open(e).read().replace('2026-12-22',f['date']);open(e,'w').write(t)
print(run(sys.executable,'-I','tools/centres/draft/wire.py',s,f['name'],f['CONST'],f['camel'],'#22d3ee','0',f'{B}/spec.out.json').strip())
if len(sp['challenges'])==7:
    p='tools/centres/challengeCount.mjs';t=open(p).read()
    if f"'{s}-1'" not in t:open(p,'w').write(re.sub(r"(SEVEN_CHALLENGE_ROUTES=\[[^\]]*)\]",lambda m:m[1]+f",'{s}-1']",t))
print(run('node','tools/centres/check_route.mjs',f'{s}-1','--json',f'{B}/ev-entry.json',ok=True).strip())
a=json.load(open('src/decision/routeEvidence.json'));a.update(json.load(open(f'{B}/ev-entry.json')));open('src/decision/routeEvidence.json','w').write(json.dumps(a,indent=1)+'\n')
print(run('node','tools/centres/pull_up_places.mjs',f'{s}-1',ok=True).strip()[-500:]);print(run('node','tools/centres/draft/sentences.mjs',f'{s}-1',ok=True).strip())
