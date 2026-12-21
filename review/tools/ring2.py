# usage: ring2.py <scene> <ring name> <x> <z>: chains the one-way ways of that name near the point into a ring, lists arms in ring order
import json,gzip,math,sys
L=json.load(gzip.open(f'public/scenes/{sys.argv[1]}.json.gz'))['location'];N=sys.argv[2];X,Z=float(sys.argv[3]),float(sys.argv[4])
R=L['roads'];d=lambda a,b:math.hypot(a['x']-b['x'],a['z']-b['z'])
segs=[r for r in R if r['oneway'] and (r.get('name')==N or r['id'].startswith(N)) and min(d(q,{'x':X,'z':Z}) for q in r['centreline'])<80]
chain=[segs.pop(0)]
while segs:
  nxt=[s for s in segs if d(s['centreline'][0],chain[-1]['centreline'][-1])<1]
  if not nxt: break
  chain.append(nxt[0]);segs.remove(nxt[0])
cl=[q for s in chain for q in s['centreline']]
print('ring ways',len(chain),'left over',len(segs),'closed',d(cl[0],cl[-1])<1)
ids={s['id'] for s in chain};ev=[]
for r in R:
  if r['id'] in ids: continue
  for end,lab in ((0,'EXIT '),(-1,'ENTRY')):
    q=r['centreline'][end];j=min(range(len(cl)),key=lambda i:d(cl[i],q))
    if d(cl[j],q)<1.5:
      far=r['centreline'][-1 if end==0 else 0]
      ev.append((j,lab if r['oneway'] else 'BOTH ',r.get('name') or r['id'],round(q['x']),round(q['z']),'far',round(far['x']),round(far['z'])))
for e in sorted(ev): print('  ',*e)
