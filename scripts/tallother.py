# tallother.py: buildings other than homes, 15 m or taller from a measured height, and over 2.2 times the median height round them (100 m)
import json,gzip,math,statistics
W='/home/user/cyc-wt/public/scenes/';G='/tmp/claude-0/s/663532355912/scratchpad/gal/'
plan=json.load(open(G+'plan.json'));paths=json.load(open(G+'paths.json'));o=[]
def area(f):return abs(sum(a['x']*b['z']-b['x']*a['z'] for a,b in zip(f,f[1:]+f[:1])))/2
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];B=L['buildings'];C=[(sum(p['x'] for p in b['footprint'])/len(b['footprint']),sum(p['z'] for p in b['footprint'])/len(b['footprint'])) for b in B]
    for b,c in zip(B,C):
        if b['use']=='residential' or b['height']<15 or b['heightSource']!='reference-estimated':continue
        near=[q['height'] for q,k in zip(B,C) if q is not b and abs(k[0]-c[0])<100 and abs(k[1]-c[1])<100 and area(q['footprint'])>30]
        m=statistics.median(near) if near else 0
        if b['height']>2.2*m:o.append((b['height'],e['route'],b['use'],b.get('name'),b['id'],round(area(b['footprint'])),round(c[0]),round(c[1]),round(m,1),round(min(math.dist(c,(q[0],q[1])) for q in paths[e['route']]))))
o.sort(key=lambda x:-x[0]);json.dump(o,open(G+'tallother.json','w'));print(len(o),len({x[1] for x in o}))
for x in o[:60]:print(x)
