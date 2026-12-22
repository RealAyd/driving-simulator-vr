#!/usr/bin/env python3
"""draw.py <dump.json> <out.png> [cx cz half] [marks.json]"""
import sys,json,math
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1]));out=sys.argv[2]
xs=[p[0] for r in d['roads'] for p in r['c']];zs=[p[1] for r in d['roads'] for p in r['c']]
if len(sys.argv)>5:cx,cz,half=map(float,sys.argv[3:6])
elif d.get('path'):
    px=[p[0] for p in d['path']];pz=[p[1] for p in d['path']];cx=(min(px)+max(px))/2;cz=(min(pz)+max(pz))/2;half=max(max(px)-min(px),max(pz)-min(pz))/2+120
else:cx=cz=0;half=max(max(xs),-min(xs),max(zs),-min(zs))
S=1800;k=S/(2*half)
T=lambda x,z:((x-cx+half)*k,(z-cz+half)*k)
im=Image.new('RGB',(S,S),'white');g=ImageDraw.Draw(im)
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13);fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
except Exception:f=fb=ImageFont.load_default()
for gx in range(int((cx-half)//100)*100,int(cx+half)+1,100):
    g.line([T(gx,cz-half),T(gx,cz+half)],fill='#eeeeee');g.text((T(gx,0)[0]+2,2),str(gx),fill='#999999',font=f)
for gz in range(int((cz-half)//100)*100,int(cz+half)+1,100):
    g.line([T(cx-half,gz),T(cx+half,gz)],fill='#eeeeee');g.text((2,T(0,gz)[1]+2),str(gz),fill='#999999',font=f)
named={}
for r in d['roads']:
    pts=[T(*p) for p in r['c']]
    col='#b0b0b0' if r['name'] else '#dddddd'
    g.line(pts,fill='#f59e0b' if r['oneway'] else col,width=max(2,int(r['lanes']*3*k)) if r['name'] else 2)
    if r['name']:
        L=sum(math.dist(a,b) for a,b in zip(r['c'],r['c'][1:]));named.setdefault(r['name'],[]).append((L,r['c']))
if d.get('path'):
    g.line([T(*p) for p in d['path']],fill='#2563eb',width=3)
    acc=0;last=d['path'][0];nxt=0
    for p in d['path'][1:]:
        acc+=math.dist(last,p);last=p
        if acc>=nxt:
            x,y=T(*p);g.ellipse([x-3,y-3,x+3,y+3],fill='#1e3a8a');g.text((x+4,y-14),str(int(nxt)),fill='#1e3a8a',font=f);nxt+=200
for n,ws in named.items():
    for L,c in ws:
        if L*k<70:continue
        m=c[len(c)//2];x,y=T(*m)
        if 0<x<S and 0<y<S:g.text((x+3,y+3),n,fill='#111111',font=f)
for m in d['minis']:x,y=T(m['x'],m['z']);g.ellipse([x-7,y-7,x+7,y+7],outline='#16a34a',width=3)
for m in d['rings']:x,y=T(m['x'],m['z']);r=m['r']*k;g.ellipse([x-r,y-r,x+r,y+r],outline='#16a34a',width=3)
for s in d['stops']:x,y=T(s['x'],s['z']);g.rectangle([x-4,y-4,x+4,y+4],fill='#dc2626')
for c in d['cross']:x,y=T(c['x'],c['z']);g.rectangle([x-5,y-5,x+5,y+5],outline='#7c3aed' if c['kind']=='zebra' else '#db2777',width=3)
for b in d.get('kerb',[]):x,y=T(*b);g.point((x,y),fill='#0f766e')
if len(sys.argv)>6:
    for i,m in enumerate(json.load(open(sys.argv[6]))):
        x,y=T(m[0],m[1]);g.ellipse([x-11,y-11,x+11,y+11],fill='#111111');g.text((x-5,y-9),str(m[2] if len(m)>2 else i+1),fill='white',font=fb)
im.save(out)
