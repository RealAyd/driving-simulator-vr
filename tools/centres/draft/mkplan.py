#!/usr/bin/env python3
"""mkplan.py <loops.json> <n> <slug> <Label> <osm> <lat> <lon> <out plan.json> '<Road A>,<Road B>' [pad=200]
Takes loop n of findloop.py --json: builds the scene round it and writes the plan (scene metres of that scene) for loops.mjs."""
import sys,json,math,subprocess
f,n,slug,label,osm,lat,lon,out,tr=sys.argv[1:10];pad=float(sys.argv[10]) if len(sys.argv)>10 else 200
L=json.load(open(f))[int(n)-1];lat,lon=float(lat),float(lon);KX=111320*math.cos(lat*math.pi/180)
pts=L['through']+L['start'];x=[p[0] for p in pts];z=[p[1] for p in pts];cx,cz=round((min(x)+max(x))/2),round((min(z)+max(z))/2)
half=math.ceil((max(max(x)-min(x),max(z)-min(z))/2+pad)/50)*50;la,lo=lat-cz/111320,lon+cx/KX
KX2=111320*math.cos(la*math.pi/180)
T=lambda p:[round((lon+p[0]/KX-lo)*KX2),round(-((lat-p[1]/111320)-la)*111320)]
ln=L['start'];cu=[0]
for p,q in zip(ln,ln[1:]):cu.append(cu[-1]+math.dist(p,q))
def proj(p):
    b=(1e9,0)
    for i in range(1,len(ln)):
        a,c=ln[i-1],ln[i];dx,dz=c[0]-a[0],c[1]-a[1];l=dx*dx+dz*dz or 1e-9;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));b=min(b,(math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]),cu[i-1]+t*(cu[i]-cu[i-1])))
    return b
def on(s):
    s=max(0,min(cu[-1],s));i=next(i for i in range(1,len(cu)) if cu[i]>=s-1e-6);a,c=ln[i-1],ln[i];l=cu[i]-cu[i-1] or 1e-9;t=(s-cu[i-1])/l;return [a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],((c[0]-a[0])/l,(c[1]-a[1])/l)
s0=max(min(14,cu[-1]*.4),min(cu[-1]-6,proj(L['at'])[1]));c0,u=on(s0);sp=T([c0[0]+u[1]*1.5,c0[1]-u[0]*1.5]);h=round(math.degrees(math.atan2(u[0],-u[1]))%360)
th=[p for i,p in enumerate(L['through']) if i>0 or proj(p)[0]>5 or proj(p)[1]>s0+15]
if len(L['through'])>1 and proj(L['through'][-1])[0]<5:th=th[:-1]
if s0>22:th.append(on((s0-12))[0])
else:th.append(on(max(1,s0-10))[0])
th=[T(p) for p in th]
import os;json.dump(half,open(os.path.join(os.path.dirname(out),'half.json'),'w'))
print('scene centre',round(la,6),round(lo,6),'half',half)
import os
pp=f'content/packs/{slug}/osm-patches.json';old=json.load(open(pp)) if os.path.exists(pp) else []
have={x['id'] for x in old if x.get('k')=='name'};old+=[dict(op='set-tag',type='way',id=int(w),k='name',v=r,why='A short road with no name on the map; the planner only turns on to a named one. Named by its road number, or by the road it carries on.') for w,r in L['name'].items() if int(w) not in have]
if old:
    os.makedirs(os.path.dirname(pp),exist_ok=True);open(pp,'w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in old)+'\n]\n')
    po=osm.replace('.osm','.patched.osm');r=subprocess.run([sys.executable,'-I','tools/centres/patch_osm.py',osm,pp,po],capture_output=True,text=True);print(r.stdout,r.stderr);osm=po
c=['node','tools/scenes/build_scene.mjs',f'{slug}-route-1',label,f'{la:.6f}',f'{lo:.6f}',str(half),osm];print(' '.join(c));print(subprocess.run(c,capture_output=True,text=True).stdout[-300:])
json.dump(dict(scene=f'{slug}-route-1',start=dict(x=sp[0],z=sp[1],headingDeg=h),traced=tr.split(','),through=th),open(out,'w'));print(open(out).read())
