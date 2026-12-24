#!/usr/bin/env python3
"""omap.py osm lat lon half out.png 'Road A,Road B' [cx cz] : map in scene metres round lat,lon, traced roads red"""
import sys,math,xml.etree.ElementTree as E
from PIL import Image,ImageDraw,ImageFont
osm,lat0,lon0,half,out,tr=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5],{s.strip().lower() for s in sys.argv[6].split(',')}
cx,cz=(float(sys.argv[7]),float(sys.argv[8])) if len(sys.argv)>8 else (0,0)
KX=111320*math.cos(lat0*math.pi/180);N=1700;k=N/(2*half)
root=E.parse(osm).getroot();nd={};nt={}
for n in root.iter('node'):
    nd[n.get('id')]=((float(n.get('lon'))-lon0)*KX,-(float(n.get('lat'))-lat0)*111320)
    t={x.get('k'):x.get('v') for x in n.findall('tag')}
    if t:nt[n.get('id')]=t
P=lambda p:((p[0]-cx+half)*k,(p[1]-cz+half)*k)
im=Image.new('RGB',(N,N),'white');d=ImageDraw.Draw(im);f=ImageFont.load_default(size=15);fs=ImageFont.load_default(size=13)
W={'trunk':7,'primary':7,'secondary':6,'tertiary':5,'unclassified':4,'residential':4,'living_street':3,'service':1,'motorway':8}
C={'trunk':'#f0a060','motorway':'#6080ff','primary':'#f5c070','secondary':'#e8d870','tertiary':'#b8b8b8','unclassified':'#c4c4c4','residential':'#d0d0d0','service':'#e4e4e4'}
lab={}
for g in range(int(-4000),4001,200):
    x=P((g,0))[0];y=P((0,g))[1]
    d.line([(x,0),(x,N)],fill='#eef');d.line([(0,y),(N,y)],fill='#eef');d.text((x+2,2),str(g),fill='#88a',font=fs);d.text((2,y+2),str(g),fill='#88a',font=fs)
hwn=set()
for w in root.iter('way'):
    t={x.get('k'):x.get('v') for x in w.findall('tag')};h=(t.get('highway') or '').replace('_link','')
    if h not in W:continue
    refs=[x.get('ref') for x in w.findall('nd') if x.get('ref') in nd];hwn.update(refs)
    pts=[P(nd[r]) for r in refs]
    if len(pts)<2:continue
    nm=t.get('name','');red=nm.lower() in tr
    d.line(pts,fill='#d02020' if red else C.get(h,'#ccc'),width=W[h]+(1 if red else 0))
    if t.get('oneway')=='yes':
        m=len(pts)//2;a,b=pts[m-1],pts[m];L=math.dist(a,b) or 1;q=((a[0]+b[0])/2,(a[1]+b[1])/2);u=((b[0]-a[0])/L,(b[1]-a[1])/L)
        d.polygon([(q[0]+u[0]*7,q[1]+u[1]*7),(q[0]-u[0]*4-u[1]*4,q[1]-u[1]*4+u[0]*4),(q[0]-u[0]*4+u[1]*4,q[1]-u[1]*4-u[0]*4)],fill='#2050c0')
    if nm:
        L=sum(math.dist(a,b) for a,b in zip(pts,pts[1:]));m=pts[len(pts)//2]
        if 0<m[0]<N and 0<m[1]<N and (nm not in lab or L>lab[nm][0]):lab[nm]=(L,m,red)
for i,t in nt.items():
    if i not in hwn:continue
    h=t.get('highway');x,y=P(nd[i])
    if h=='traffic_signals':d.ellipse([x-6,y-6,x+6,y+6],fill='#00a000')
    elif h=='mini_roundabout':d.ellipse([x-7,y-7,x+7,y+7],outline='#8000c0',width=4)
    elif h=='crossing':
        c=t.get('crossing','')+t.get('crossing:markings','');col='#00c0c0' if 'signal' in c else '#000' if 'zebra' in c else None
        if col:d.rectangle([x-4,y-4,x+4,y+4],fill=col)
for nm,(L,m,red) in lab.items():
    if L*1>18:d.text((m[0]+4,m[1]-7),nm,fill='#900000' if red else '#333',font=f if red else fs)
x,y=P((0,0));d.line([(x-12,y),(x+12,y)],fill='blue',width=3);d.line([(x,y-12),(x,y+12)],fill='blue',width=3)
im.save(out)
