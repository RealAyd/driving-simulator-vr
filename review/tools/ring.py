# usage: ring.py <scene> <x> <z>  -> ring ways near the point, and every way that starts (EXIT) or ends (ENTRY) on the ring, in ring order
import json,gzip,math,sys
L=json.load(gzip.open(f'public/scenes/{sys.argv[1]}.json.gz'))['location'];X,Z=float(sys.argv[2]),float(sys.argv[3])
R=L['roads'];d=lambda a,b:math.hypot(a['x']-b['x'],a['z']-b['z'])
ring=[r for r in R if r['oneway'] and d(r['centreline'][0],r['centreline'][-1])<1 and min(d(q,{'x':X,'z':Z}) for q in r['centreline'])<60]
# also rings split into several ways: fall back to listing nothing
for g in ring:
  cl=g['centreline'];cx=sum(q['x'] for q in cl)/len(cl);cz=sum(q['z'] for q in cl)/len(cl)
  print('RING',g.get('name'),g['id'],'centre',round(cx),round(cz),'pts',len(cl))
  ev=[]
  for r in R:
    if r is g: continue
    for end,lab in ((0,'EXIT '),(-1,'ENTRY')):
      q=r['centreline'][end]
      j=min(range(len(cl)),key=lambda i:d(cl[i],q))
      if d(cl[j],q)<1.5:
        if not r['oneway']: lab2='BOTH '
        else: lab2=lab
        far=r['centreline'][-1 if end==0 else 0]
        ev.append((j,lab2,r.get('name') or r['id'],round(q['x']),round(q['z']),'far',round(far['x']),round(far['z'])))
  for e in sorted(ev): print('  ',*e)
