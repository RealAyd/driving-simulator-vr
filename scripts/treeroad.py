# treeroad.py: trees whose trunk stands on a carriageway (distance to the road's edge below -.3 m)
import json,gzip,math,collections
W='/home/user/cyc-wt/public/scenes/';G='/tmp/claude-0/s/663532355912/scratchpad/gal/'
plan=json.load(open(G+'plan.json'));paths=json.load(open(G+'paths.json'));bad=[]
def d(p,a,b):
    L2=(b[0]-a[0])**2+(b[1]-a[1])**2;t=0 if L2==0 else max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L2));return math.dist(p,(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];cell=collections.defaultdict(list)
    for r in L['roads']:
        c=[(p['x'],p['z']) for p in r['centreline']];h=r['lanes']['width']*r['lanes']['count']/2
        for a,b in zip(c,c[1:]):
            n=max(1,int(math.dist(a,b)//15)+1)
            for k in range(n+1):cell[(int((a[0]+(b[0]-a[0])*k/n)//20),int((a[1]+(b[1]-a[1])*k/n)//20))].append((a,b,h,r.get('name') or r['id'],r['lanes']['count']))
    for t in L.get('trees',[]):
        p=t.get('position') or t;x,z=p['x'],p['z'];i,j=int(x//20),int(z//20)
        m=min(((d((x,z),a,b)-h,n,k) for u in(-1,0,1) for v in(-1,0,1) for a,b,h,n,k in cell[(i+u,j+v)]),default=(99,'',0))
        if m[0]<-.3:bad.append((round(-m[0],1),e['route'],m[1],m[2],round(x,1),round(z,1),round(min(math.dist((x,z),(q[0],q[1])) for q in paths[e['route']])),{k:v for k,v in t.items() if k!='position'}))
bad.sort(key=lambda b:-b[0]);json.dump(bad,open(G+'treeroad.json','w'));print(len(bad),'in',len({b[1] for b in bad}),'within 15 m of the way',sum(1 for b in bad if b[6]<15))
for b in bad[:25]:print(b)
print([b for b in bad if b[6]<15][:20])
