"""Original procedural British street assets, metres, Y up, front = -Z. Requires trimesh/numpy."""
from pathlib import Path
import trimesh, numpy as np, json, zipfile
O=Path('/mnt/data/driving_practice_uk_assets'); M=O/'models';M.mkdir(parents=True,exist_ok=True)
assets=[]
def colour(h):return [int(h[i:i+2],16) for i in (1,3,5)]+[255]
def box(s,center,size,c):
 m=trimesh.creation.box(extents=size);m.apply_translation(center);m.visual.vertex_colors=colour(c);s.append(m)
def cyl(s,center,radius,height,c,axis='y',segments=12):
 m=trimesh.creation.cylinder(radius=radius,height=height,sections=segments)
 if axis=='y':m.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]))
 elif axis=='x':m.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]))
 m.apply_translation(center);m.visual.vertex_colors=colour(c);s.append(m)
def sphere(s,center,radius,c):
 m=trimesh.creation.icosphere(subdivisions=1,radius=radius);m.apply_translation(center);m.visual.vertex_colors=colour(c);s.append(m)
def wheel(s,x,y,z,r=.36):cyl(s,(x,y,z),r,.09,'#15181d','x',16);cyl(s,(x+(.05 if x>0 else -.05),y,z),r*.52,.009,'#88949f','x',12)
def asset(id,category,build,dimensions,notes='',confidence='representative',source=[]):
 parts=[];build(parts);sc=trimesh.Scene()
 for i,p in enumerate(parts):sc.add_geometry(p,geom_name=f'{id}-{i}')
 fn=M/f'{id}.glb';fn.write_bytes(sc.export(file_type='glb'))
 a={'id':id,'file':f'models/{fn.name}','category':category,'dimensions_m':dimensions,'orientation':'Y-up; front -Z','pivot':'ground-centre (except specified frontages: ground centre)','status':'created; not visually verified in Babylon','confidence':confidence,'notes':notes,'sources':source,'geometry_parts':len(parts),'size_bytes':fn.stat().st_size};assets.append(a)
def shop(s,w=5.5,theme='#253b50',brick='#a76c53',floors=2):
 h=3.35+floors*2.85
 box(s,(0,h/2,1.35),(w,h,2.7),brick)
 box(s,(0,1.77,-.041),(w-.18,.58,.09),theme)
 box(s,(0,.37,-.061),(w-.16,.74,.11),theme)
 box(s,(-.85,1.75,-.08),(w-2.1,1.95,.06),'#4d7b84')
 for i in range(1,4):box(s,(-w/2+.4+(w-.8)*i/4,1.7,-.135),(.06,1.93,.08),'#d6d9d8')
 # recessed doorway (gives parallax; glazed door)
 box(s,(w/2-.85,1.15,.2),(.95,2.3,.09),'#294851')
 box(s,(w/2-1.36,1.15,.06),(.09,2.3,.48),'#b1b4b1')
 box(s,(w/2-.34,1.15,.06),(.09,2.3,.48),'#b1b4b1')
 for level in range(floors):
  for x in [-w*.26,w*.26]:
   box(s,(x,4.35+level*2.85,-.056),(.9,1.35,.07),'#667b87');box(s,(x,3.63+level*2.85,-.13),(1.04,.11,.21),'#d5cabc')
 box(s,(0,h+.08,1.32),(w+.2,.18,2.94),'#555a60')
asset('uk-shopfront-small','building',lambda s:shop(s,4.6,'#344e3a'),[4.6,9.05,2.7],'Editable blank fascia: brand lettering added by builder; no real property placement asserted')
asset('uk-shopfront-wide','building',lambda s:shop(s,8.6,'#332b48', '#c4b9a5',2),[8.6,9.05,2.7],'Large town-centre retail frontage, not a Tesco Extra supermarket')
def bus(s,red=False):
 base='#c42b30' if red else '#f0ede5';stripe='#a31621' if red else '#2c5c95'
 box(s,(0,1.72,0),(2.48,2.95,10.4),base);box(s,(0,2.25,-.015),(2.51,1.28,10.42),'#385768')
 box(s,(0,3.28,-4.98),(1.85,.39,.055),'#101820');box(s,(0,.73,-5.22),(2.15,.22,.07),'#414448')
 for x in [-1.26,1.26]:
  for z in [-3.7,3.55]:wheel(s,x,.48,z,.44)
 # UK left door is on left when facing front (-Z): -X
 box(s,(-1.29,1.32,-2.35),(.055,2.26,1.34),'#323b43')
 for z in [-2.95,-2.27,-1.68]:box(s,(-1.326,1.4,z),(.06,2.08,.045),'#9cbfc5')
 box(s,(0,.77,5.25),(2.1,.2,.04),'#a31219');box(s,(-.91,1.05,-5.23),(.38,.18,.06),'#f5dd79');box(s,(.91,1.05,-5.23),(.38,.18,.06),'#f5dd79')
 box(s,(0,3.23,5.23),(1.75,.3,.05),'#101820')
asset('uk-single-decker-bus','vehicle',lambda s:bus(s),[2.5,3.25,10.5],'Generic unbranded UK bus; left passenger door. Static GLB, wheel/door animation to be wired by builder')
asset('uk-red-single-decker-bus','vehicle',lambda s:bus(s,True),[2.5,3.25,10.5],'Red colourway only; NOT a verified TfL route/operator')
def person(s,coat='#3b5568',skin='#ab7755',bag=False):
 cyl(s,(0,1.15,0),.24,.81,coat);sphere(s,(0,1.72,0),.20,skin)
 for x in [-.12,.12]:box(s,(x,.40,0),(.16,.8,.19),'#252b31')
 for x in [-.31,.31]:box(s,(x,1.15,0),(.12,.7,.17),skin)
 if bag:box(s,(-.46,.63,.05),(.32,.37,.21),'#b58f62')
asset('uk-pedestrian-shopper','person',lambda s:person(s,bag=True),[.95,1.95,.45],'Rigless 3D standing pose with bag; builder can apply group/root walking path')
asset('uk-pedestrian-waiting','person',lambda s:person(s,'#7a4043','#684a3e'),[.8,1.95,.45],'Static waiting variant; no animations embedded')
def pushchair(s):
 person(s,'#31465d','#b98b6b');box(s,(.0,.23,-.9),(.65,.12,1.0),'#232b36')
 for x in [-.37,.37]:
  for z in [-1.22,-.55]:wheel(s,x,.22,z,.19)
 box(s,(0,.62,-.9),(.68,.48,.75),'#49596c');box(s,(0,.92,-.87),(.69,.32,.58),'#444f61')
 for x in [-.34,.34]:box(s,(x,.9,-.23),(.045,.12,.54),'#8a939b')
asset('uk-adult-pushchair','person',pushchair,[1.0,1.95,2.0],'Adult and buggy combined static prop; must remain on pavements and not enter unassessed conflicts')
def bike(s,delivery=False):
 for z in [-.65,.65]:cyl(s,(0,.47,z),.42,.07,'#1b1e21','x',20)
 # 3D tubes represented by slender boxes, outline identifiable from oblique views
 for center,size in [((0,.75,0),(.075,.07,1.12)),((0,.88,-.12),(.08,.65,.08)),((0,1.2,-.42),(.62,.07,.08)),((0,.95,.38),(.4,.07,.07))]:box(s,center,size,'#c7c8c4')
 cyl(s,(0,1.46,-.11),.22,.61,'#d9ae2f');sphere(s,(0,1.92,-.27),.19,'#8d684d');sphere(s,(0,2.08,-.26),.21,'#edf04d')
 for x in [-.14,.14]:box(s,(x,.80,.11),(.11,.76,.11),'#2d3038')
 if delivery:box(s,(0,1.49,.40),(.62,.65,.45),'#46a77e')
asset('uk-cyclist','person',lambda s:bike(s),[.85,2.3,2.0],'Recognisable 3D bicycle and rider; static, no pedal animation tracks yet')
asset('uk-delivery-cyclist','person',lambda s:bike(s,True),[.85,2.3,2.0],'Delivery bag unbranded; hazard movement must be scenario-connected')
def shelter(s):
 for x in [-1.65,1.65]:
  for z in [-.55,.55]:box(s,(x,1.2,z),(.09,2.4,.09),'#4a565c')
 box(s,(0,2.47,0),(3.6,.12,1.42),'#3c4a55')
 box(s,(0,1.3,.58),(3.32,1.95,.06),'#a4b9bd')
 box(s,(0,.49,.22),(2.35,.12,.45),'#6e7777')
 for x in [-1,1]:box(s,(x,.26,.22),(.08,.53,.08),'#6e7777')
asset('uk-bus-shelter','street-furniture',shelter,[3.6,2.55,1.42],'Generic UK glass shelter; only place where mapped/verified')
def flag(s):
 cyl(s,(0,1.55,0),.047,3.1,'#686f73');box(s,(.29,2.76,0),(.57,.55,.075),'#bd2730');box(s,(.29,2.47,0),(.49,.13,.08),'#f0f1ee')
asset('uk-bus-stop-flag','street-furniture',flag,[.63,3.1,.1],'Blank signage field, no route/stop labels invented')
def bollard(s):cyl(s,(0,.53,0),.10,1.06,'#292c30');box(s,(0,.81,-.102),(.17,.17,.022),'#e5ddbd')
asset('uk-bollard','street-furniture',bollard,[.2,1.06,.2],'Generic dark UK pedestrian bollard')
def bench(s):
 for x in [-.9,.9]:
  box(s,(x,.35,0),(.09,.7,.42),'#414447')
 for z in [-.19,0,.19]:box(s,(0,.65,z),(2.05,.09,.14),'#84654d')
 for y in [.92,1.12,1.32]:box(s,(0,y,.23),(2.05,.10,.12),'#84654d')
asset('uk-bench','street-furniture',bench,[2.05,1.38,.5],'Generic bench; council design and placement unverified')
def litterbin(s):box(s,(0,.52,0),(.45,1.04,.43),'#29383b');box(s,(0,1.08,0),(.51,.10,.5),'#20292b');box(s,(0,.77,-.225),(.3,.11,.02),'#121a1c')
asset('uk-litter-bin','street-furniture',litterbin,[.51,1.13,.5],'Unbranded square British public litter bin')
def lamp(s):cyl(s,(0,2.95,0),.08,5.9,'#586268');box(s,(.48,5.82,0),(.95,.11,.12),'#586268');box(s,(.93,5.72,0),(.34,.14,.25),'#e6e9d6')
asset('uk-street-lamp','street-furniture',lamp,[1.1,6.0,.3],'Representative lamp, do not treat as surveyed placement')
def motorcycle(s):
 for z in [-.7,.72]:cyl(s,(0,.38,z),.38,.16,'#181b1d','x')
 box(s,(0,.82,0),(.42,.39,1.3),'#233d4e');box(s,(0,1.12,.15),(.52,.14,.58),'#262a2e')
 cyl(s,(0,1.4,-.2),.23,.58,'#797063');sphere(s,(0,1.84,-.32),.22,'#282f39')
 box(s,(0,1.14,-.75),(.75,.08,.1),'#b2b5b5')
asset('uk-motorbike-rider','vehicle',motorcycle,[.85,2.06,2.2],'Generic unbranded 3D rider and motorcycle; static pose')
O.mkdir(exist_ok=True)
manifest={'pack':'Driving Practice — Original Procedural UK Streets v0.1','created':'2026-10-19','authoring_script':'build_uk_assets.py','licence':'Original geometry generated for this project; no third-party geometry or extracted map imagery','unit':'metres','axes':'Y up, right-handed source coordinates; front -Z','pivot':'ground centre','animation':'No embedded animations: all GLBs are static, use the existing scenario actor system for movement','placement':'Not placed. Building agent owns real-world site placement and integration','models':assets,'source_references':[{'name':'Boots Brentwood High Street','url':'https://www.boots.com/stores/72-brentwood-high-street-cm14-4rh','note':'51 High Street; verify within scene bounds before assigning business name'},{'name':'M&S Brentwood','url':'https://www.marksandspencer.com/stores/brentwood-3256','note':'43-45 High Street; verify within scene bounds before assigning business name'},{'name':'OpenStreetMap attribution','url':'https://www.openstreetmap.org/copyright','note':'location geometry evidence, not used to create geometry in this pack'},{'name':'Brentwood council public realm proposal','url':'https://brentwood.moderngov.co.uk/ieIssueDetails.aspx?IId=13316&Opt=3','note':'Future benches/wayfinding proposal is not evidence of current street placement'}]}
(O/'manifest.json').write_text(json.dumps(manifest,indent=2))
(O/'README.md').write_text('''# Driving Practice UK asset handover (v0.1)\n\n**Asset creation only.** No scene placements, behaviour changes, main/production modifications, or preview deployment.\n\nThese are original procedural, low-detail starter GLBs intended for Babylon.js review and adaptation. **They have not been rendered in the actual simulator or tested on an iPhone.**\n\nCoordinate contract: metres, Y up, model forward -Z, pivot at ground centre. Each GLB has its own meshes and vertex colours; check colour/material import in Babylon before using. Use instances for repeats. Avoid discarding existing stronger procedural models.\n\n**Critical limitation:** the rider, cyclist, pedestrians and buses are *static geometry*. Wheels/legs/doors do not have animated bones or GLTF animation clips. Building agent must attach existing movement/assessment systems or add animation, not treat these GLBs as ready-made autonomous hazards.\n\n**Branding:** fascia surfaces and bus destination displays are blank. Add text using the existing sign renderer only after confirming business name/route. No copied logos, trade dress or endorsements.\n\n**Evidence:** this pack is *asset definitions*, not a survey. Existing repo has OSM/NaPTAN and building data with provenance. Distinguish mapped vs estimated location placements and do not invent regulation signs/markings.\n\nBuilder integration: import selected GLBs through the existing Babylon model loader, normalize axes and sizing in an isolated gallery, preserve material colours, add collision bounds where needed, ensure scenery is non-assessed; any moving conflict must connect to the scenario actor and evidence systems. Dispose imported containers on location switch.\n\nRun generation with `python build_uk_assets.py` with trimesh and numpy installed. The script is the editable procedural source for all GLBs.\n''')
zipname=Path('/mnt/data/driving_practice_uk_asset_pack_v01.zip')
with zipfile.ZipFile(zipname,'w',zipfile.ZIP_DEFLATED) as z:
 for p in O.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(O.parent))
 z.write('/mnt/data/build_uk_assets.py','driving_practice_uk_assets/build_uk_assets.py')
print(len(assets),'models',zipname,zipname.stat().st_size)
for a in assets:print(a['id'],a['size_bytes'])
