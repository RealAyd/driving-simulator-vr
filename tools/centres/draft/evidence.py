#!/usr/bin/env python3
"""evidence.py <spec.json>: writes content/sources/pass2/<slug>-evidence.json from a short spec.
spec: {slug,centre,lat,lon,address,address_note,url,traces,note,roads:[[name,count],...],osm,origin:[lat,lon],
       junctions:[{name,kind,x,z,note}], unmatched:[...], summary}"""
import sys,json,math,xml.etree.ElementTree as E
sp=json.load(open(sys.argv[1]))
lat0,lon0=sp['origin'];KX=111320*math.cos(lat0*math.pi/180)
root=E.parse(sp['osm']).getroot()
nodes={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in root.iter('node')}
cx=(sp['lon']-lon0)*KX;cz=-(sp['lat']-lat0)*111320
def xz(ll):return ((ll[1]-lon0)*KX,-(ll[0]-lat0)*111320)
best={}
for w in root.iter('way'):
    t={x.get('k'):x.get('v') for x in w.findall('tag')}
    if 'highway' not in t or 'name' not in t:continue
    nd=[nodes[x.get('ref')] for x in w.findall('nd') if x.get('ref') in nodes]
    if not nd:continue
    m=nd[len(nd)//2];x,z=xz(m);d=math.hypot(x-cx,z-cz)
    if t['name'] not in best or d<best[t['name']][0]:best[t['name']]=(d,m,w.get('id'))
places=[];unmatched=list(sp.get('unmatched',[]));names=[]
for name,count in sp['roads']:
    names.append(name)
    if name in best and best[name][0]<6000:
        d,m,wid=best[name]
        places.append({"name":name,"kind":"road","map":{"lat":round(m[0],6),"lon":round(m[1],6)},"sources":["s1"],"confidence":"likely","note":f"On {count} of {sp['traces']} traces."})
    else:unmatched.append(name)
for j in sp.get('junctions',[]):
    places.append({"name":j['name'],"kind":j['kind'],"map":{"lat":round(lat0-j['z']/111320,6),"lon":round(lon0+j['x']/KX,6)},"sources":["s1"],"confidence":"likely","note":j.get('note','Our reading: two traced roads meet.')})
out={"centre":sp['centre'],"status":"ok","centre_position":{"lat":sp['lat'],"lon":sp['lon']},"address_checked":sp.get('checked',"2026-12-22"),"address":sp['address'],"address_note":sp['address_note'],
 "searches":[f"{sp['url'].replace('https://','')} (2026-12-22)","gov.uk Find a driving test centre (2026-12-22)"],"not_used":[],
 "sources":[{"id":"s1","kind":"route-list","author":"routepov.com (recorded test traces, centre page)","url":sp['url'],"published":sp.get('published',"undated"),"read_on":"2026-12-22","first_hand":True,"before_centre_moved":False,"names":names,"note":sp['note']}],
 "places":places,"unmatched":unmatched,"summary":sp['summary']}
json.dump(out,open(f"content/sources/pass2/{sp['slug']}-evidence.json",'w'),indent=1,ensure_ascii=False);open(f"content/sources/pass2/{sp['slug']}-evidence.json",'a').write('\n')
print('places',len(places),'unmatched',unmatched)
