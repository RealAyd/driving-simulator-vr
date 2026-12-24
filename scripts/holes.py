# holes.py: wedges of bare ground cut into the carriageway where two pieces of road meet at an angle: each road's surface ends square at its last point
# (buildWorld.ts:225, strips over its own samples only), so on the outside of the bend a wedge from the edge to the middle of the road is left open.
import json,gzip,math,collections,sys
import shapely
from shapely import STRtree
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));paths=json.load(open(G+'/paths.json'));only=sys.argv[1:];out=[]
for e in plan:
    if only and e['route'] not in only:continue
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];R=L['roads'];J=[(j['position']['x'],j['position']['z'],j['radius']) for j in L['junctions']]
    C=[LineString([(p['x'],p['z']) for p in r['centreline']]) for r in R];half=[r['lanes']['width']*r['lanes']['count']/2 for r in R]
    P=[c.buffer(h,cap_style='flat',join_style='mitre') for c,h in zip(C,half)];T=STRtree(P);ends=collections.defaultdict(list)
    for i,c in enumerate(C):
        for q in (0,-1):ends[(round(c.coords[q][0],1),round(c.coords[q][1],1))].append(i)
    way=paths[e['route']];cell=collections.defaultdict(list)
    for p in way:cell[(int(p[0]//10),int(p[1]//10))].append(p)
    n=0;near=0;big=[]
    for (x,z),own in ends.items():
        pt=Point(x,z)
        if any(math.hypot(x-a,z-b)<=q+1 for a,b,q in J):continue
        k=[int(i) for i in T.query(pt.buffer(.3)) if C[int(i)].distance(pt)<.3]
        if len(k)<2:continue            # a dead end
        r=sorted((half[i] for i in k),reverse=True)[1]
        disc=pt.buffer(r-.05,quad_segs=16);near_=[P[int(i)] for i in T.query(disc)]
        gap=disc.difference(unary_union(near_).buffer(.02))
        for g in getattr(gap,'geoms',[gap]):
            if g.geom_type!='Polygon' or g.area<.6:continue
            i,j=int(x//10),int(z//10);d=min((math.dist((x,z),q[:2]) for u in(-1,0,1) for v in(-1,0,1) for q in cell[(i+u,j+v)]),default=99)
            n+=1;near+=d<6;big.append((round(g.area,1),R[k[0]].get('name') or R[k[0]]['id'],round(g.centroid.x,1),round(g.centroid.y,1),round(r,1),len(k),bool(d<6)))
    big.sort(key=lambda b:-b[0]);out.append((e['route'],n,near,[b for b in big if b[6]][:6],big[:4]))
    if only:print(e['route'],n,near,big[:8])
if not only:
    json.dump(out,open(G+'/holes.json','w'))
    print('wedges of .6 m2 or more',sum(o[1] for o in out),'places',sum(1 for o in out if o[1]),"on the learner's way",sum(o[2] for o in out),'places',sum(1 for o in out if o[2]))
    l=sorted(((b,o[0]) for o in out for b in o[3]),key=lambda t:-t[0][0]);print(*l[:30],sep='\n')
