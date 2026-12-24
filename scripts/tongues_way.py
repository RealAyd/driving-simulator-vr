# tongues.py: how much pavement the app's own way of drawing it (buildWorld.ts strips) lays on the road's own carriageway, at every bend.
import json,gzip,math,sys,collections
import shapely
from shapely import STRtree
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
S='/tmp/claude-0/s/663532355912/scratchpad';W='/home/user/cyc-wt'
plan=json.load(open(S+'/gal/plan.json'));out=[];WAY=json.load(open(S+'/gal/paths.json'))
def resample(c,dense,step=1,sparse=8):
    o=[]
    for i in range(len(c)-1):
        a,b=c[i],c[i+1];L=math.dist(a,b)
        if L==0:continue
        ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;co=max(1,math.ceil(L/sparse))
        need=any(dense(a[0]+ux*L*k/co,a[1]+uz*L*k/co) for k in range(co+1));n=max(1,math.ceil(L/step)) if need else co
        for k in range(n):o.append([a[0]+ux*L*k/n,a[1]+uz*L*k/n,-uz,ux])
        if i==len(c)-2:o.append([b[0],b[1],-uz,ux])
    for i in range(1,len(o)-1):
        dx,dz=o[i+1][0]-o[i-1][0],o[i+1][1]-o[i-1][1];l=math.hypot(dx,dz) or 1;o[i][2],o[i][3]=-dz/l,dx/l
    return o
for e in plan:
    L=json.loads(gzip.open(f"{W}/public/scenes/{e['scene']}.json.gz").read())['location'];R=L['roads'];n=0;big=[];way=LineString(WAY[e['route']])
    C=[LineString([(p['x'],p['z']) for p in r['centreline']]) for r in R];half=[r['lanes']['width']*r['lanes']['count']/2 for r in R];T=STRtree(C)
    J=[(j['position']['x'],j['position']['z'],j['radius']) for j in L['junctions']]
    for i,r in enumerate(R):
        pw=r.get('pavementWidth',0)
        if pw<=0 or len(r['centreline'])<3 or C[i].distance(way)>6:continue
        c=[(p['x'],p['z']) for p in r['centreline']]
        sharp=[]
        for k in range(1,len(c)-1):
            a=(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1]);b=(c[k+1][0]-c[k][0],c[k+1][1]-c[k][1])
            t=math.degrees(math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]))
            if abs(t)>=35:sharp.append((k,t))
        if not sharp:continue
        near=[int(q) for q in T.query(C[i].buffer(half[i]+30)) if int(q)!=i]
        def dense(x,z,i=i,pw=pw,near=near):
            p=Point(x,z);return any(C[q].distance(p)<half[q]+pw+8 for q in near) or any(math.hypot(x-a,z-b)<=q+pw+8 for a,b,q in J)
        s=resample(c,dense,1,4 if r.get('pavementProfile') else 8)
        core=C[i].buffer(half[i]-.25,cap_style='flat',join_style='round')
        for side in (-1,1):
            quads=[];run=[]
            for q in s:
                x,z=q[0]+q[2]*side*(half[i]+pw/2),q[1]+q[3]*side*(half[i]+pw/2);p=Point(x,z)
                ok=not any(C[k].distance(p)<half[k]+.2 for k in near)
                run.append((q,ok))
            for (p,a),(q,b) in zip(run,run[1:]):
                if not(a and b):continue
                f=lambda v,d:(v[0]+v[2]*side*d,v[1]+v[3]*side*d)
                g=[f(p,half[i]),f(p,half[i]+pw),f(q,half[i]+pw),f(q,half[i])];m=shapely.geometry.MultiPoint(g).convex_hull
                if m.area>.05:quads.append(m)
            if not quads:continue
            on=unary_union(quads).intersection(core)
            for g in getattr(on,'geoms',[on]):
                if g.geom_type=='Polygon' and g.area>=1.5 and way.distance(g)<4:
                    n+=1;big.append((round(g.area,1),r.get('name') or r['id'],round(g.centroid.x,1),round(g.centroid.y,1)))
    big.sort(key=lambda b:-b[0]);out.append((e['route'],n,big));print(e['route'],n,big[:2],flush=True)
json.dump(out,open(S+'/gal/tongues_way.json','w'))
print('places with one or more:',sum(1 for o in out if o[1]),'pieces of 1.5 m2 or more:',sum(o[1] for o in out))
