# fuel2.py: petrol stations whose own shop (a shop building within 25 m of the station's point, standing by itself: no other building within 1 m) is drawn with 2 or more storeys
import json,gzip,math,collections
G='/tmp/claude-0/s/663532355912/scratchpad/gal/'
import sys;sys.path.insert(0,G)
from shapely.geometry import Polygon,Point,LineString
P=json.load(open(G+'paths.json'));order=[l.strip() for l in open(G+'list.txt') if l.strip()]
xy=lambda p:[(q['x'],q['z']) if isinstance(q,dict) else (q[0],q[1]) for q in p]
out=[];n=0
for r in order:
    i=r.rindex('-');d=json.load(gzip.open(f'/home/user/cyc-wt/public/scenes/{r[:i]}-route-{r[i+1:]}.json.gz'))['location']
    F=[f for f in d.get('furniture',[]) if f.get('kind')=='fuel-station'];p=P[r];p=p['path'] if isinstance(p,dict) and 'path' in p else p;W=LineString(xy(p))
    if not F:continue
    B=[(b,Polygon(xy(b['footprint'])).buffer(0)) for b in d['buildings'] if len(b['footprint'])>=3]
    for f in F:
        n+=1;q=Point(f['position']['x'],f['position']['z']);s=sorted(((g.distance(q),b,g) for b,g in B if b['use']=='shop' and g.distance(q)<=25),key=lambda t:t[0])
        if not s:continue
        D,b,g=s[0];alone=not any(o is not g and o.distance(g)<1 for _,o in B)
        out.append(dict(route=r,brand=f.get('brand'),x=round(q.x),z=round(q.y),shop=b.get('name'),bx=round(g.centroid.x),bz=round(g.centroid.y),levels=b['levels'],height=b['height'],how=b['heightSource'],area=round(g.area),alone=alone,way=round(W.distance(q)),roof=b['roof'],d=round(D)))
json.dump(out,open(G+'fuel2.json','w'))
A=[o for o in out if o['alone']];T=[o for o in A if o['levels']>=2]
print(n,'stations;',len(out),'with a shop within 25 m;',len(A),'of them stand alone;',len(T),'of those drawn with 2+ storeys',collections.Counter(o['levels'] for o in A),collections.Counter(o['how'] for o in T),'in',len({o['route'] for o in T}),'places')
N=[o for o in T if o['way']<=60];print(len(N),'within 60 m of the way, in',len({o['route'] for o in N}),'places')
for o in sorted(N,key=lambda o:(-o['levels'],o['way']))[:30]:print(o['route'],o['brand'],(o['x'],o['z']),o['shop'],(o['bx'],o['bz']),o['levels'],o['height'],o['how'],o['area'],'m2 way',o['way'])
