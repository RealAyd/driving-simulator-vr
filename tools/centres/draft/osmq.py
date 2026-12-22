#!/usr/bin/env python3
"""osmq.py <osm> <lat0> <lon0> [name-substr,...]  -- overview in scene metres (x east, z south) round lat0,lon0."""
import sys,math,xml.etree.ElementTree as E
osm,lat0,lon0=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
want=[s.lower() for s in sys.argv[4].split(',')] if len(sys.argv)>4 else []
KX=111320*math.cos(lat0*math.pi/180)
root=E.parse(osm).getroot()
nodes={};ntags={}
for n in root.iter('node'):
    nodes[n.get('id')]=((float(n.get('lon'))-lon0)*KX,-(float(n.get('lat'))-lat0)*111320)
    t={x.get('k'):x.get('v') for x in n.findall('tag')}
    if t:ntags[n.get('id')]=t
DRIVE={'motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','service','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link'}
ways=[]
for w in root.iter('way'):
    t={x.get('k'):x.get('v') for x in w.findall('tag')}
    nd=[x.get('ref') for x in w.findall('nd')]
    ways.append((w.get('id'),t,nd))
byname={}
for wid,t,nd in ways:
    if t.get('highway') in DRIVE:
        pts=[nodes[r] for r in nd if r in nodes]
        if len(pts)<2:continue
        L=sum(math.dist(a,b) for a,b in zip(pts,pts[1:]))
        nm=t.get('name') or ('('+t.get('highway')+(' rbt' if t.get('junction')=='roundabout' else '')+')')
        byname.setdefault(nm,[]).append((wid,t,pts,L))
print('== named roads (len m, ends, type, oneway, maxspeed, ways)')
for nm,ws in sorted(byname.items()):
    if nm.startswith('(') and not want:continue
    if want and not any(s in nm.lower() for s in want):continue
    for wid,t,pts,L in ws:
        print(f"{nm:28s} {L:5.0f} ({pts[0][0]:.0f},{pts[0][1]:.0f})->({pts[-1][0]:.0f},{pts[-1][1]:.0f}) {t.get('highway')} {'1way' if t.get('oneway')=='yes' else ''} {t.get('maxspeed','')} {t.get('junction','')} w{wid}")
if not want:
    print('== summary of names:',', '.join(f"{n}({sum(w[3] for w in ws):.0f})" for n,ws in sorted(byname.items()) if not n.startswith('(')))
print('== nodes')
hw=set()
for wid,t,nd in ways:
    if t.get('highway') in DRIVE:hw.update(nd)
def roadsat(nid):
    return sorted({(t.get('name') or t.get('highway')) for wid,t,nd in ways if t.get('highway') in DRIVE and nid in nd})
for nid,t in ntags.items():
    k=t.get('highway')
    if k in('traffic_signals','mini_roundabout') or (k=='crossing' and nid in hw) or t.get('amenity')=='driving_school' or 'test' in (t.get('name','').lower()):
        x,z=nodes[nid]
        if abs(x)<1500 and abs(z)<1500:print(f"{k or t.get('amenity')} ({x:.0f},{z:.0f}) {t.get('crossing','')} {t.get('crossing:markings','')} {t.get('name','')} on {roadsat(nid)} n{nid}")
print('== roundabouts')
for wid,t,nd in ways:
    if t.get('junction')=='roundabout':
        pts=[nodes[r] for r in nd if r in nodes];cx=sum(p[0] for p in pts)/len(pts);cz=sum(p[1] for p in pts)/len(pts)
        print(f"rbt ({cx:.0f},{cz:.0f}) r~{max(math.dist(p,(cx,cz)) for p in pts):.0f} {t.get('name','')} {t.get('highway')} w{wid}")
print('== named places with test/centre')
for wid,t,nd in ways:
    n=t.get('name','')
    if any(s in n.lower() for s in ['test centre','driving','business centre','business village','business park']):
        pts=[nodes[r] for r in nd if r in nodes];print(n,f"({pts[0][0]:.0f},{pts[0][1]:.0f})",t.get('building',''),t.get('highway',''),'w'+wid)
