# ways.py: at every junction and joint of roads on the learner's way (199 routes), what is drawn (buildWorld.ts strips) against what the app's own physics
# says is there (roadGeometry.ts surfaceAt): HOLE = road surface missing, GAP = pavement missing, TONGUE = pavement drawn on the road. Pieces of .3 m2 or more.
import json,gzip,math,collections,sys
import shapely
from shapely import STRtree
from shapely.geometry import LineString,Point,MultiPoint
from shapely.ops import unary_union
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));paths=json.load(open(G+'/paths.json'));only=sys.argv[1:];out=[]
def prof(r,al,side):
    p=r.get('pavementProfile')
    if not p:return r.get('pavementWidth',0)
    w=lambda i:p[i]['left'] if side<0 else p[i]['right']
    if al<=p[0]['along']:return w(0)
    for i in range(1,len(p)):
        if al<=p[i]['along']:
            t=(al-p[i-1]['along'])/((p[i]['along']-p[i-1]['along']) or 1);return w(i-1)+(w(i)-w(i-1))*t
    return w(len(p)-1)
def resample(c,dense,sparse):
    o=[];al=0
    for i in range(len(c)-1):
        a,b=c[i],c[i+1];L=math.dist(a,b)
        if L==0:continue
        ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;co=max(1,math.ceil(L/sparse))
        need=any(dense(a[0]+ux*L*k/co,a[1]+uz*L*k/co) for k in range(co+1));n=max(1,math.ceil(L)) if need else co
        for k in range(n):o.append([a[0]+ux*L*k/n,a[1]+uz*L*k/n,-uz,ux,al+L*k/n])
        al+=L
        if i==len(c)-2:o.append([b[0],b[1],-uz,ux,al])
    for i in range(1,len(o)-1):
        dx,dz=o[i+1][0]-o[i-1][0],o[i+1][1]-o[i-1][1];l=math.hypot(dx,dz) or 1;o[i][2],o[i][3]=-dz/l,dx/l
    return o
for e in plan:
    if only and e['route'] not in only:continue
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];R=L['roads'];J=[(j['position']['x'],j['position']['z'],j['radius']) for j in L['junctions']]
    pts=[[(p['x'],p['z']) for p in r['centreline']] for r in R];C=[LineString(c) for c in pts];half=[r['lanes']['width']*r['lanes']['count']/2 for r in R];T=STRtree(C)
    way=LineString([p[:2] for p in paths[e['route']]]);node=collections.defaultdict(set)
    for i,c in enumerate(pts):
        for p in c:node[(round(p[0],1),round(p[1],1))].add(i)
    S={}
    def samples(i):
        if i not in S:
            pw=R[i].get('pavementWidth',0);near=[int(q) for q in T.query(C[i].buffer(half[i]+22)) if int(q)!=i]
            def dense(x,z):
                p=Point(x,z);return any(C[q].distance(p)<=half[q]+pw+8 for q in near) or any(math.hypot(x-a,z-b)<=q+pw+8 for a,b,q in J)
            S[i]=(resample(pts[i],dense,4 if R[i].get('pavementProfile') else 8),near)
        return S[i]
    res=[];count=0
    for (x,z),ids in node.items():
        own={int(i) for i in T.query(Point(x,z).buffer(.3)) if C[int(i)].distance(Point(x,z))<.3}
        if len(own)<2 or way.distance(Point(x,z))>3:continue
        if any(math.hypot(x-a,z-b)<=q+2 for a,b,q in J):continue
        count+=1;pt=Point(x,z);reach=max(half[i]+R[i].get('pavementWidth',0) for i in own)+1.5;disc=pt.buffer(reach)
        near=[int(i) for i in T.query(disc.buffer(9)) if C[int(i)].distance(pt)<reach+half[int(i)]+3]
        # what the physics says
        road=unary_union([C[i].buffer(half[i],cap_style='round') for i in near]);pave=[];drawn=[];quads=[]
        for i in near:
            r=R[i];pw=r.get('pavementWidth',0);s,_=samples(i)
            loc=[q for q in range(len(s)) if math.hypot(s[q][0]-x,s[q][1]-z)<reach+12]
            for q in loc:
                if q+1<len(s):
                    a,b=s[q],s[q+1];g=MultiPoint([(a[0]+a[2]*d,a[1]+a[3]*d) for d in(-half[i],half[i])]+[(b[0]+b[2]*d,b[1]+b[3]*d) for d in(-half[i],half[i])]).convex_hull
                    if g.area>.01:drawn.append(g)
            oth=[k for k in near if k!=i]
            for side in(-1,1):
                kept={}
                for q in loc:
                    v=s[q];w=prof(r,v[4],side);base=min(w,pw);ok=w>0
                    for d in(half[i]+base/2,half[i]+base,half[i]+.2):
                        if not ok:break
                        P=Point(v[0]+v[2]*side*d,v[1]+v[3]*side*d);ok=not any(C[k].distance(P)<=half[k]+.2 for k in oth)
                    kept[q]=(ok,base)
                for q in loc:
                    if q+1 in kept and prof(r,s[q][4],side)>0:
                        a,b=s[q],s[q+1];wa,wb=kept[q][1],kept[q+1][1]
                        g=MultiPoint([(a[0]+a[2]*side*d,a[1]+a[3]*side*d) for d in(half[i],half[i]+wa)]+[(b[0]+b[2]*side*d,b[1]+b[3]*side*d) for d in(half[i],half[i]+wb)]).convex_hull
                        if g.area<=.01:continue
                        pave.append(g)
                        if kept[q][0] and kept[q+1][0]:quads.append(g)
        D=unary_union(drawn).buffer(.03);Q=unary_union(quads).buffer(.03) if quads else Point(0,0).buffer(0)
        big=lambda g,m:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>=m]
        # the road: a round end only counts where another road goes on from it
        hole=big(unary_union([pt.buffer(sorted((half[i] for i in own),reverse=True)[1]-.05)]).difference(D),.3)
        want=unary_union(pave+[C[i].buffer(half[i]+min(prof(R[i],0,1),prof(R[i],0,-1),R[i].get('pavementWidth',0)),cap_style='flat',join_style='round') for i in near]).difference(road).intersection(disc) if pave else Point(0,0).buffer(0)
        gap=big(want.difference(Q).difference(D),.3);tongue=big(Q.intersection(road.buffer(-.15)).intersection(disc),.6)
        for kind,l in(('hole',hole),('gap',gap),('tongue',tongue)):
            for p in l:res.append((kind,round(p.area,1),R[min(own)].get('name') or R[min(own)]['id'],round(p.centroid.x,1),round(p.centroid.y,1),(x,z)))
    c=collections.Counter(k[0] for k in res);j={k:len({r[5] for r in res if r[0]==k}) for k in('hole','gap','tongue')}
    out.append((e['route'],count,j,dict(c),sorted(res,key=lambda r:-r[1])[:8]))
    if only:print(e['route'],count,j,dict(c));print(*sorted(res,key=lambda r:(r[0],-r[1]))[:40],sep='\n')
if not only:
    json.dump(out,open(G+'/ways.json','w'))
    print('junctions and joints on the ways',sum(o[1] for o in out),{k:(sum(o[2][k] for o in out),sum(1 for o in out if o[2][k])) for k in('hole','gap','tongue')})
