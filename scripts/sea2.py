# sea2.py: where the sea really is in each place (OpenStreetMap's coastline, water on its right), and how much of it the scene draws as water or sand
import json,gzip,math
import shapely
from shapely.geometry import LineString,Polygon,box,Point
from shapely.ops import unary_union,polygonize,linemerge
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));ways=[w for w in json.load(open(G+'/sea/coast.json'))['elements'] if w['type']=='way'];paths=json.load(open(G+'/paths.json'));out=[]
for e in plan:
    d=json.loads(gzip.open(W+e['scene']+'.json.gz').read());o=d['origin'];k=111320*math.cos(math.radians(o['lat']));H=d['half']
    sq=box(-H,-H,H,H);L=[]
    for w in ways:
        g=LineString([((p['lon']-o['lon'])*k,-(p['lat']-o['lat'])*111320) for p in w['geometry']])
        if g.intersects(sq):L.append(g)
    if not L:continue
    m=linemerge(unary_union(L)) if len(L)>1 else L[0]
    lines=unary_union([*L]);cells=list(polygonize(unary_union([lines.intersection(sq),sq.exterior])))
    sea=[]
    for c in cells:
        p=c.representative_point();best=min(((g.distance(p),g) for g in L),key=lambda t:t[0])[1]
        # nearest piece of coastline that bounds this cell; its water is on the right (screen frame: x east, z south, so right of travel = +cross)
        q=None
        for g in L:
            s=g.intersection(c.boundary.buffer(.05))
            if s.is_empty or s.length<1:continue
            for h in getattr(s,'geoms',[s]):
                if h.geom_type=='LineString' and h.length>1 and (q is None or h.length>q[0]):q=(h.length,g,h)
        if q is None:continue
        _,g,h=q;mid=h.interpolate(h.length/2);t=g.project(mid);a=g.interpolate(max(0,t-.3));b=g.interpolate(min(g.length,t+.3));dx,dz=b.x-a.x,b.y-a.y;n=math.hypot(dx,dz) or 1
        r=Point(mid.x-dz/n*.4,mid.y+dx/n*.4)   # right of travel with z south
        if c.contains(r):sea.append(c)
    if not sea:continue
    S=unary_union(sea);A=S.area/1e4
    loc=d['location'];w=[Polygon([(p['x'],p['z']) for p in a['polygon']]).buffer(0) for a in loc['areas'] if a['kind']=='water' and len(a['polygon'])>2];s=[Polygon([(p['x'],p['z']) for p in a['polygon']]).buffer(0) for a in loc['areas'] if a['kind']=='sand' and len(a['polygon'])>2]
    wu=unary_union(w) if w else Polygon();su=unary_union(s) if s else Polygon()
    drawn=S.intersection(wu).area/1e4;sand=S.intersection(su).area/1e4
    # nearest road to undrawn sea
    bare=S.difference(unary_union([wu,su])).buffer(-3);roads=[(LineString([(p['x'],p['z']) for p in r['centreline']]),r.get('name') or r['id']) for r in loc['roads'] if len(r['centreline'])>1]
    if bare.is_empty:continue
    dist,name,pt,to=min(((r.distance(bare),nm,*[Point(q) for q in shapely.shortest_line(r,bare).coords[::1]][:2]) for r,nm in roads),key=lambda t:t[0])
    way=LineString(paths[e['route']]).distance(bare)
    out.append(dict(route=e['route'],sea=round(A,1),water=round(drawn,1),sand=round(sand,1),bare=round(bare.area/1e4,1),share=round(bare.area/1e4/A,2),near=round(dist),road=name,x=round(pt.x,1),z=round(pt.y,1),tx=round(to.x,1),tz=round(to.y,1),way=round(way)))
out.sort(key=lambda r:-r['bare']);json.dump(out,open(G+'/sea/sea.json','w'))
print(len(out),'places have sea in their square that is not drawn as water')
for r in out:print(f"{r['route']:30s} sea {r['sea']:6.1f} ha, drawn as water {r['water']:6.1f}, sand {r['sand']:5.1f}, bare {r['bare']:6.1f} ha ({r['share']:.0%}); nearest road {r['road'][:24]} ({r['x']},{r['z']}) {r['near']} m, learner's way {r['way']} m")
