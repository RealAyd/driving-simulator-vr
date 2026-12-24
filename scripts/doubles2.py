# doubles2.py: buildings standing in one another so that walls and roofs cross: much the same height (3 m), 20 m2 or more shared and 35% of the smaller one
import json,gzip,collections
import shapely
from shapely import STRtree
from shapely.geometry import Polygon,LineString,Point
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));paths=json.load(open(G+'/paths.json'));out=[];c=collections.Counter();inside=0
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];B=L['buildings'];P=[]
    for b in B:
        g=Polygon([(p['x'],p['z']) for p in b['footprint']]);P.append(g if g.is_valid else g.buffer(0))
    T=STRtree(P);ia,ib=T.query(P,predicate='intersects');way=LineString(paths[e['route']])
    for a,b in zip(ia,ib):
        if a>=b:continue
        k=P[a].intersection(P[b]).area;m=min(P[a].area,P[b].area)
        if k<20 or k/m<.35 or abs(B[a]['height']-B[b]['height'])>3:continue
        s,l=(a,b) if P[a].area<P[b].area else (b,a);q=P[s].centroid
        if k/m>.9:inside+=1
        c[(B[a]['source'],B[b]['source'])]+=1
        out.append((e['route'],round(k),round(k/m,2),B[s]['id'],B[l]['id'],B[s]['use'],B[l]['use'],B[s]['height'],B[l]['height'],round(P[l].area),round(q.x),round(q.y),round(way.distance(P[s]))))
out.sort(key=lambda o:-o[1]);json.dump(out,open(G+'/doubles2.json','w'))
print(len(out),'pairs in',len({o[0] for o in out}),'places; one wholly inside the other',inside,c)
near=[o for o in out if o[12]<60];print('within 60 m of the learner\'s way:',len(near),'in',len({o[0] for o in near}))
for o in near[:25]:print(o)
