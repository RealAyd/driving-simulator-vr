# gaps.py: stretches of the learner's way with no building within 60 m, longest first (a country road, or a hole in the data?)
import json,gzip,math,collections
W='/home/user/cyc-wt/public/scenes/';G='/tmp/claude-0/s/663532355912/scratchpad/gal/'
plan=json.load(open(G+'plan.json'));paths=json.load(open(G+'paths.json'));out=[]
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];cell=collections.defaultdict(list)
    for b in L['buildings']:
        for p in b['footprint']:cell[(int(p['x']//60),int(p['z']//60))].append((p['x'],p['z']))
    P=paths[e['route']];run=0;best=(0,0,0);tot=0;bare=0;last=P[0];st=None
    for p in P:
        s=math.dist(p[:2],last[:2]);last=p;tot+=s
        i,j=int(p[0]//60),int(p[1]//60)
        near=any(math.dist(p[:2],q)<60 for u in(-1,0,1) for v in(-1,0,1) for q in cell[(i+u,j+v)])
        if near:run=0
        else:
            run+=s;bare+=s
            if run>best[0]:best=(run,p[0],p[1])
    out.append((round(100*bare/tot),e['route'],round(tot),round(best[0]),round(best[1]),round(best[2]),len(L['buildings'])))
out.sort(reverse=True);json.dump(out,open(G+'gaps.json','w'))
print([sum(1 for o in out if o[0]>=k) for k in(50,30,20,10,5)])
for o in out[:30]:print(o)
