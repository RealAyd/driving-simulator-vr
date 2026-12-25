# How the 199 new test centres look

Looked at by picture on 24 and 25 December 2026: 199 of 199 places, 1,238 pictures, all by day. Every place: a street of shops and a street of homes, each from behind the car and from above. Every fourth place: its works or big-store road. The ten places with the tallest buildings: a picture of the tallest. And one more of each thing that looked doubtful. Coordinates are metres from the test centre: x east, z south.

## In short

- **167 of 199 look right**, apart from the faults that are in nearly every place (listed below).
- **32 have something of their own that a learner would notice as wrong:**
  - the sea beside the learner's way is a green field, 13 places: Bangor, Barra, Campbeltown, Girvan, Lochgilphead, Montrose, Penzance, Portsmouth, Pwllheli, Rothesay, Stornoway, Ullapool, Whitby (cause H);
  - a road bridge over the learner's way is drawn inside out, 5: Belfast, Irvine, Livingston, Merthyr Tydfil, Peterborough (cause M);
  - a church, monument, chimney, castle or ordinary building stands as a tall block or a blank tower, 14: Airdrie, Alnwick, Barrow In Furness, Boston, Bredbury, Cardigan, Dundee, Elgin, Fraserburgh, Hereford, Hexham, Newtown, Oban, Thurso (causes A, B, P).
- How I decided. OK: the place itself looks right apart from the faults in nearly every place (K, G, I, J, Q, S, L, N, E, O, P, C, F, R, D). WRONG: the sea is missing within 60 m of the way for 290 m or more; or an inside-out bridge crosses the way; or something that is not a tall building is drawn four storeys high or more within about 150 m of the way (or so high that it is seen from afar).

### Right everywhere I looked

- Road surface, white lines, give-way marks, zebra and signal crossings, gullies, kerbs, and pavement along the streets.
- Terraces, semis and flats; rows of shops with their real names; big stores behind their car parks; works sheds in their yards; car parks with bays; inland rivers, lakes and docks as water; woods, hedges and garden walls. The real tower blocks (Glasgow, Middlesbrough, Southend, Swansea, Larne, Hamilton) stand where they should, as high as the map says.
- Trees, hedges and buildings keep off the roads: 0 of 723,085 buildings stand across a road, 0 hedges or walls, and no tree is drawn on one.
- Parked cars, people and traffic are where they belong. The light by day is good: nothing is too dark or too bright.
- Big buildings: no real building in the 199 is over 60 m (Glasgow's tower blocks; then Thorntree House in Middlesbrough, 52 m). The only taller things are the mill chimneys of Dundee and Bredbury and the ventilation tower of the prison in Cheetham Hill. Big blocks are in the right place and of the right size, but plain: flats, offices, schools and hospitals are all one box of brick or render with the same small window repeated.

### Faults by cause, by how much a learner would notice (worst first)

| | What is wrong | How many | Where in the code |
|---|---|---|---|
| K | From the second drive of a visit, other cars have no body or white windows and wheels (fix proven) | every place | src/actors/actorVisuals.ts:404, :193 |
| G | Every shop doorway is bricked up | 56,611 shop fronts, 198 places | src/world/streetscapeMesh.ts:435 |
| I | Pieces of pavement missing at junctions | 7,220 of 7,511 junctions on the ways, 199 places | src/world/buildWorld.ts:241-249 |
| J | Wedges of grass bite into the road at bends | 4,795, of them 430 on the ways in 144 places | src/world/buildWorld.ts:225 |
| Q | A line of grass across the road where it meets a mini-roundabout (fix proven) | 1,902 of 2,025 mouths, 162 places; 394 on the way in 96 | src/world/buildWorld.ts:225 |
| S | A dead-end street just stops in the grass, with nothing across it (fix tried) | 24,693 ends, 199 places; 1,800 on grass within 60 m of the way, in 188 | src/app/main.ts:2847 |
| M | Every road bridge is drawn inside out (fix proven) | 5 new places | src/world/bridgeMesh.ts:18 |
| H | The sea is grass | 44 places, beside the way in 13 | tools/centres/real/extract.py:82-83 |
| A | Churches, chimneys, monuments, castles drawn as houses, flats or shops | 409 churches in 140 places; 15 others in 11 | src/generator/buildCentre.js:239-242 |
| B | Ordinary houses drawn as tower blocks | 62 in 22 places | tools/centres/real/buildings.py:277, 280 |
| L | Petrol station shops drawn as houses | 194 of 213, 128 places | src/world/townscape.ts:229-232 |
| N | Petrol pumps on a lawn, or the station left out | 110 and 50 of 323 stations | src/world/signage.ts:391-407 |
| E | Tongues of pavement, and dark or white triangles, on the road at sharp bends | 5,281 tongues; triangles on the way in 102 places | src/world/buildWorld.ts:241-249, 222 |
| O | Narrow shops have no front at all (fix proven) | 222 shops, 85 places | src/world/streetscapeMesh.ts:413-414 |
| P | Big blocks have no window: those set back from the road, and hotels and offices with a shop in them (fix proven) | 1,028 in 151 places, 85 of them within 100 m of the way; and 86 in 50 places | src/world/streetscapeMesh.ts:374; src/world/townscape.ts:227 |
| C | Front paths and drives laid across paved ground | 8,517 paths, 195 places | src/world/frontGardens.ts:59-118 |
| F | Two buildings standing in one another | 732 pairs, 147 places | src/generator/buildCentre.js:230-255 |
| R | The restaurant model's awning has no cloth: a bar hangs in the air (fix proven) | 387 restaurants, 117 places | src/world/streetKit.ts:203 |
| D | A dark slab under parked cars | every place | src/assets/carSpecs.ts:37 |

- "Fix proven": I made the change in my own browser's copy of the page and saw the fault go. Before and after: /tmp/claude-0/s/663532355912/scratchpad/gal/faults/. Nothing in the app was changed.

### Drawn nowhere, in any place

- Double yellow lines, bus lanes, cycle lanes, yellow box junctions, speed humps. (The yellow zigzags at schools are drawn.)
- Local building styles: houses are the same English brick and render everywhere, in Stornoway as in Kent. Two thirds of the shop windows show the same picture of shelves (37,562 of 56,611).
- Hills: the ground is flat everywhere.

### Hull, 141 m

- It is real: Reckitt's Chimney in Morley Street, Stoneferry, 463 feet, the tallest structure in Hull ([Wikipedia: Stoneferry](https://en.wikipedia.org/wiki/Stoneferry)). It is not one of the 199 new places (scene hull-route-2, (674,142)). The app draws it as a plain sand-coloured column, 141 m high: /tmp/claude-0/s/663532355912/scratchpad/gal/big/hull-2-b674_142.jpg. Good.
- Among the 199 the tallest is Dundee's mill chimney, Cox's Stack, drawn 88 m high, wrongly with windows (cause A).

### Pictures

- Streets, 24 to a sheet: /tmp/claude-0/s/663532355912/scratchpad/gal/sheets/street-01.jpg to street-20.jpg
- From above: /tmp/claude-0/s/663532355912/scratchpad/gal/sheets/above-01.jpg to above-19.jpg
- Doubtful spots and tall buildings: /tmp/claude-0/s/663532355912/scratchpad/gal/sheets/extra-01.jpg to extra-11.jpg
- Each picture: /tmp/claude-0/s/663532355912/scratchpad/gal/pics/ (960 by 540); second looks: /tmp/claude-0/s/663532355912/scratchpad/gal/big/ (1280 by 720)
- The best twelve, to show: 
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/ashford-kent-1-works.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/crieff-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/dorchester-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/edinburgh-currie-1-zebra.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/enniskillen-1-homes.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/folkestone-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/glasgow-shieldhall-1-tall.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/kendal-oxenholme-road-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/northallerton-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/pwllheli-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/st-albans-1-shops.jpg
  - /tmp/claude-0/s/663532355912/scratchpad/gal/best/stornoway-1-homes.jpg

### What I could not do, and limits

- The pictures are drawn by software, so without shadows unless said, and the scenery stops about 200 m from the car in most of them. Emptiness far off in a picture is not a fault.
- I looked at two to nine spots in each place, not at every street. The counts by cause come from my scripts over all the scene files, so they do cover every street.
- Pictures taken before 23:14 UTC (86 places, Abergavenny to Glasgow Shieldhall in the list) show cause K; after that I kept the cars whole in my own browser, so the later ones show what a first drive shows.
- Chester has no street of shops, so only its homes were looked at. No place was skipped.
- Only by day and in dry weather. Heights marked "reference" in the scene files were checked only where they looked wrong.

## Faults by cause, for whoever fixes them

Written as each cause is certain. Lines are those of /home/user/cyc-wt on 24 Dec 2026, 22:40 UTC. Coordinates are metres from the test centre: x east, z south.
Scene file for a place: public/scenes/<place without -1>-route-1.json.gz. Pictures: /tmp/claude-0/s/663532355912/scratchpad/gal/pics/.
Counts come from my own scripts beside this file (geom.py, tongues.py, tongues_way.py, doubles2.py, layout.mjs, sea2.py, narrow.mjs, fold2.mjs, blank.mjs, tallstores.mjs, canopy.mjs, mini.py, kit.mjs, ends.mjs); each says at its top what it measures.
"The learner's way" is the path the app itself plans for the route (paths.mjs).

Order: how much a learner would notice it, worst first. (S was found last, on 25 Dec at 01:35 UTC. K was found at 23:10 UTC and put first; M at 23:45, N at 23:56 UTC, O and the triangles under E on 25 Dec at 00:26 UTC, P at 00:40, Q at 01:00, R at 01:05 UTC.)

### K. From the second drive of a visit, the other cars are broken: no body, white windows and wheels. CERTAIN, fix proven
- **What you see:** on the first drive after the page is opened every car is right. Go back to the menu and start another drive (any place, or the same one again): some cars are only seats, floor and wheels with no body, others have white windows, wheels and grilles, vans are white all over. "Drive again" in the same drive does not do it.
- **Where:** src/actors/actorVisuals.ts:404 (cars) and :193 (buses): `dispose:()=>root.dispose(false,true)`. The `true` also throws away the materials and pictures of the car, but every copy of a model shares those with the loaded model (src/assets/models.ts:164, `instantiateModelsToScene` with no cloning; the shared parts of :77 `vehicle-part-...`). Starting a drive takes the last drive's cars away (`runtime?.dispose()`, src/app/main.ts:2848), so the model itself is left with no material, and every later copy with it: parts with no material are drawn plain white, and a body whose picture is gone (:187, `paint.diffuseTexture=texture`) is not drawn at all. The road users' models were already saved from this (`release(copy)`, :327 and :350), and so was the sky on the paint (src/assets/vehicleFinish.ts:43-47); cars and buses were not.
- **Fix:** at :404 and :193 take the copy away without its materials: `root.dispose(false,false)`, after throwing away only what the copy made for itself (its paint, models.ts:174, and its tail lamp lens, :191, both also without their pictures). The lamps' materials are shared too (src/actors/vehicleLights.ts:178), so they must stay.
- **Proof:** I changed only those two calls in my own browser's copy of the page. Parts without a material, on 26 cars: first drive 0 of 405; second drive 296 of 386 as the app is, 0 of 386 with the change; third drive 296 of 383 as it is, 0 of 383 with the change.
- **Test:** make a car from a CarModel, dispose it, make another from the same CarModel: every mesh of the second one must have a material, and that material's picture must not be disposed. The same for a bus.
- **How many:** every place (it is the second start that does it, not the place), and all 26 of 26 cars had parts without a material.
- **Also (from reading, not seen):** the car that follows the learner is a copy of the learner's own model (src/app/main.ts:988), so after a drive that has one the learner's own car would lose its glass and wheels too. The same fix cures it.
- **Clearest:** /tmp/claude-0/s/663532355912/scratchpad/gal/faults/K-first-drive.jpg (right), K-second-drive-1.jpg (no body), K-second-drive-2.jpg (white windows and wheels), all three in edinburgh-currie-1; pics/edinburgh-currie-1-homes.jpg, on the right.
- **Note on my pictures:** those taken before 23:14 UTC (about 85 places) show it in most places, because I visit about 15 places in one page. From 23:14 on I kept the cars whole in my own browser so that the rest could be judged.

### G. Every shop doorway is bricked up. CERTAIN
- **What you see:** beside each shop window, where the door should be, there is plain wall with a thin dotted outline of a door.
- **Where:** src/world/streetscapeMesh.ts:435. The door is drawn at `f-recess` (f = .02 m in front of the wall; recess .08, .18 or .28 m from src/assets/ukShopfronts.ts:27), so it stands 6 to 26 cm BEHIND the wall, and the wall (line 365 or 366) is one unbroken sheet over the whole front. Lines 437 to 439 draw the sides of the recess; only their front edges stick out 2 cm, which is the dotted outline.
- **Fix:** cut the opening out of the ground-floor wall (d0 to d1, y0 to y0+2.3) for walls with `w.shopfront`, or draw the door in front of the wall (`f+.01`) and drop the recess.
- **Test:** for every wall with `shopfront`, no wall sheet may lie between the pavement and the door: door offset > 0, or the wall has a gap over d0..d1. Today `shopfrontVariant(...).recess > .02` is true for every unit.
- **How many:** 56,611 of 56,611 shop units, in 198 of 199 places (Chester has no shop fronts).
- **Clearest:** barnstaple-1 High Street (836,533) barnstaple-1-shops.jpg, "Boots" on the left; barnet-london-1 High Street (-733,-598) barnet-london-1-shops.jpg, "Cake Box"; ballater-1 Bridge Street (130,-311) ballater-1-shops.jpg.

### I. Pieces of pavement missing at nearly every junction. CERTAIN
- **What you see:** (1) opposite a side road the far pavement has a gap, two metres wide or more, with bare grass or yard and no kerb; (2) at the corners of a junction a square or a kite of grass, half a metre to two metres, sits at the kerb.
- **Where:** src/world/buildWorld.ts:241-249. Each pavement is a strip square to its own road, made of samples a metre apart, and `keep` drops a whole sample when any one of three points (inner edge, middle, outer edge) is within .2 m of another road's carriageway.
  - (1) `onOtherCarriageway` (roadGeometry.ts:161) measures the plain distance to the other road, so a side road has a round end that reaches right over the main road to the far kerb. If it is at least as wide as the main road (76% of T-junctions), the sample opposite is dropped.
  - (2) At a corner both pavements stop at their last whole sample, up to 1.2 m short; at a sharp corner much shorter, because the outer edge meets the other road first.
- **Fix:** (1) in `keep`, count another road only where the point lies beside it, not beyond its end (its surface ends square). (2) Do not drop the whole sample: end the strip's inner and outer edge separately, each at the place where it meets the other carriageway (search between the last good and the first bad sample). Then the two pavements meet at the corner.
- **Test:** ways.py. Near every joint of two roads, a point that `surfaceAt` (roadGeometry.ts:142) calls pavement must have pavement drawn on it, and one it calls carriageway must have road drawn on it and no pavement. Pieces of .3 m2 or more are faults. The same test catches E and J.
- **How many:** on the learners' ways 15,755 missing pieces at 7,220 of 7,511 junctions and joints, in all 199 places. In all, 28,474 of 37,402 T-junctions have the gap opposite the side road (farside.py).
- **Clearest:** airdrie-1 South Bridge Street opposite Hallcraig Street (436,-7), 6 m of pavement missing, airdrie-1-gap.jpg; cambridge-brookmount-court-1 Cobholm Place (-737,-150), cambridge-brookmount-court-1-homes-above.jpg (both kinds); camborne-1 Wilson Way (583,-92), camborne-1-works.jpg (bottom left). Biggest on a way: livingston-1 Livingston Road (-463,863), 22 m2; peterhead-1 Berryden Road (-249,-1677), 21 m2.

### J. Grass bites into the road where two pieces of road meet at a bend. CERTAIN
- **What you see:** on the outside of a bend a wedge of grass runs from the kerb towards the middle of the road; at a right-angled bend the whole outer corner of the road is missing.
- **Where:** src/world/buildWorld.ts:225: the road's surface is a strip over its own samples only, so it ends square at its last point. The map cuts one street into several pieces; where the next piece starts at an angle, the wedge between the two square ends stays open. The physics (`surfaceAt`) says road there, so the car drives over drawn grass.
- **Fix:** where two or more roads share an end point, lay a round piece of tarmac (radius: half the width of the second widest of them) at the road's height, as is done for mini-roundabouts at :324.
- **Test:** holes.py: the disc of that radius round every shared point must be covered by road; pieces of .6 m2 or more are faults (ways.py: .3 m2 on the ways only).
- **How many:** 4,795 wedges in 198 places; on the learner's own way 430 in 144 places (591 joints in 168 places counting from .3 m2).
- **Clearest:** alness-1 Caplich Road (1288,-603), 7.4 m2, alness-1-hole.jpg; portsmouth-1 Portsbridge Roundabout (562,668), 11.4 m2; sunderland-1 Castletown Road (-239,48), 7.7 m2; bristol-avonmouth-1 St Brendans Roundabout (-1638,38), bristol-avonmouth-1-overlap.jpg. The first three are on the learner's way. Full list: gal/holes.json.

### Q. A line of grass across the road at the mouth of a mini-roundabout. CERTAIN, fix proven
- **What you see:** where a road runs into a mini-roundabout, two green wedges come in from the kerbs and nearly meet in the middle: about .8 m deep at each kerb on an ordinary road, and up to 3 m on a wide one. From the driver's seat it is a green line across the road.
- **Where:** src/world/buildWorld.ts:225: the road's surface is dropped inside the junction's radius less half a metre, so it ends square about at the rim (the scene files have a point of the road right on it, 7 m from the middle), and :324 lays a round piece of tarmac of that radius. A square end and a round edge touch only in the middle.
- **Fix:** let the road run on under the disc until its own corners are inside it. In :225, for the carriageway only, in place of `!inJunction(s.x,s.z,-.5)`: `!location.junctions.some(j=>Math.hypot(s.x-j.position.x,s.z-j.position.z)<=Math.sqrt(Math.max(0,j.radius**2-half**2))-1)`. (The disc lies .001 m above the road, with the same tarmac. The last piece of road then has both its corners inside the disc, because the samples there are at most a metre apart.) Tried in my own browser's copy at Peterborough, Arbroath and Boston: the grass is gone and the roads run into the roundabout, faults/Q-mini-roundabout-before-after.jpg.
- **Test:** mini.py: from the last piece of road drawn to 2 m further in, the road's full width must be covered by tarmac; pieces of .6 m2 or more are faults.
- **How many:** 1,902 of the 2,025 mouths of the 646 mini-roundabouts, in 162 places; on the learner's own way 394 in 96 places; 219 are of 2 m2 or more. At five the strip goes right across the road (oswestry-1 Salop Road (-355,-833), .4 m wide, on the way).
- **Clearest:** peterborough-1 Bishop's Road (69,22), on the way, big/peterborough-bridge.jpg, at the foot of the picture; arbroath-1 Dundee Road (-51,526), 7.6 m2, on the way, big/arbroath-1-mini-46_521.jpg and the same from above, big/arbroath-1-mini-46_521-above.jpg; boston-1 Queen Street (-32,-583), 8.3 m2, on the way (paved land there, so it shows less). Full list: gal/mini.json.
- **Also there:** the pavements stop several metres short of the roundabout, so its outside has no kerb and no pavement at all: the round tarmac lies like a plate on the grass. That is cause I, (1) and (2), at its largest.

### S. A dead-end street just stops in the grass. CERTAIN, fix tried
- **What you see:** a cul-de-sac, or a street stopped up short of the main road, is cut off square: tarmac, kerbs and pavements end in a straight line on the lawn, with nothing across. The note at src/world/roadEnds.ts:34-40 says that the owner reported this at Brentwood, and that is what the hedge there was made for.
- **Where:** src/app/main.ts:2847: `if(!request.scene)closeRoadEnds(l);`. A ready-made scene is left out, and each of the 199 new places is one (so are the older ready-made ones). Only streets made on the spot from the map get the hedge.
- **Fix:** close them in ready-made scenes too, with three things to mind. (1) Not where a route of the place needs the way through: leave out an end within about 6 m of a learner's way or of a road user's path (24 ends; most are the test centre's own drive, where the way starts). `sets.onScene(request.scene)`, awaited on the next line, has the routes. (2) Not on a ring: `openRoadEnds` takes the join of a road that closes on itself for two ends (306 in the 199 places, e.g. Braidwater Roundabout, ballymena-1 (-193,-472)): add `if(Math.hypot(line[0]!.x-line.at(-1)!.x,line[0]!.z-line.at(-1)!.z)<1.5)continue;`. (3) Only within about 100 m of a way: 20 a place on average, 97 at most, where all of them would be 124 and 432, and buildWorld.ts:565 makes a mesh of its own for each.
- **How it looks:** tried in my own browser's copy at Dumbarton, Elgin, Hexham and Wallasey: every end is closed, faults/S-dead-ends-before-after.jpg. But the hedge is a flat dark green slab without leaves (buildWorld.ts:546, `blockColours.hedge`), and so is the one at the edge of the map. The hedge of the front gardens has leaves (streetscapeMesh.ts:277, `REGIONS.hedge`): draw these with it.
- **Test:** ends.mjs: after loading, every road end that nothing joins (openRoadEnds, rings left out), within 100 m of the way and not within 6 m of it, has a block `edge-barrier-end-` or `edge-barrier-` within 8 m.
- **How many:** 24,693 ends in all 199 places, 22,711 of them on grass or other soft ground. Of these 1,800 are within 60 m of the learner's way, in 188 places, and 541 within 30 m, in 160. (ends.jsonl. It gives each end's distance from the learner's way: keep it off the public branch.)
- **Clearest:** hinckley-1 Squires Green (838,76), big/hinckley-1-end-side.jpg; dumbarton-1 (-161,-676), 7 m from the way, big/dumbarton-1-end-161_-676.jpg; elgin-1 Bridge Street (-334,-54), 9 m, big/elgin-1-end-334_-54.jpg.

### M. Every road bridge is drawn inside out. CERTAIN, fix proven (one comparison)
- **What you see:** driving under a bridge, there is no grass bank and no edge to the deck: you look into a hollow shell, with the black underside of the ramp hanging in the air, thin loose slabs for the walls, and the far side of the bridge showing through. From above the deck is bare pale concrete (its underside) and the ramps are grass (no road on them).
- **Where:** src/world/bridgeMesh.ts:18, in `face`: `n·towards>0 ? p : [p[3],p[2],p[1],p[0]]`. `n` there is (b-a)x(d-a), and the engine shows a face from the side that (b-a)x(d-a) points AWAY from (its own ComputeNormals has the opposite sign; src/world/buildWorld.ts:366 turns the roundabout's grass round by that sign). So every face is turned the wrong way. Only the steel rails are right, because they are drawn from both sides (:31).
- **Fix:** `<0` in place of `>0` in line 18. Nothing else.
- **Proof:** I changed only that comparison in my own browser's copy of the page: the banks, the abutments, the deck's edge and the road on top all appear. /tmp/claude-0/s/663532355912/scratchpad/gal/faults/M-bridge-before-after.jpg (left as served, right with the change).
- **Test:** in the meshes that `bridgeMeshes` returns, work out the normals with VertexData.ComputeNormals: every one of `bridge-road` and `bridge-grass` must have y above 0, and of the faces of `bridge-concrete` at height 5.2 y below 0. Today it is the other way round.
- **How many:** 5 of the 199 places, and in all five the learner drives under it: Belfast (Stockmans Lane under Lisburn Road, (-50,779)), Irvine (four bridges of the A71: Riverside Way (-292,-130) and (-289,-142), Long Drive (246,-11) and (246,2)), Livingston (Houstoun Road, three, (-871,61) to (-882,72)), Merthyr Tydfil (Merthyr Road under the A4060, (103,304)), Peterborough (Bishop's Road under the A1139, (38,5) and (49,11)). Also 7 of the older scenes: belvedere-london-route-1, chichester-route-1 and -2, mill-hill-london-route-1, salisbury-route-2, widnes-route-1, worksop-route-1.
- **Clearest:** Merthyr Tydfil, car at (118,312.5) heading 296, or (88,295) heading 121; Livingston, car at (-848,39) heading 226; Irvine, car at (-284,-161) heading 194.

### H. The sea is grass. CERTAIN
- **What you see:** at seaside towns the bay, harbour or tidal river is green land to the horizon, right up to the promenade.
- **Where:** tools/centres/real/extract.py:82-83 keeps a shape only if the 2 km by 1 km cell of its MIDDLE is one of ours. The sea is drawn in the map as very large pieces whose middles are far out, so only 8 `ocean` pieces were kept for the whole country. tools/centres/real/buildings.py:111-116 (`rows`) then looks only 3 cells round the place, by middle again. Rivers above the tide, lakes and docks are small enough and are right.
- **Fix:** for the `water` table (and beaches in `land`) fetch by overlap (`bbox.xmin < cell right and bbox.xmax > cell left`, and so on), keep it whatever its middle, and let `rows` select `w` by its box alone. ground.py:87 and :122 then clip it to 460 m from a road by themselves. Or build the sea from the coastline: /tmp/claude-0/s/663532355912/scratchpad/gal/sea/coast.json (the coastline round all 199 places) and sea2.py (turns it into polygons, water on the right of the line).
- **Test:** sea2.py: area of real sea in the place's square that is neither `water` nor `sand`. Right: under 1 ha or 10%.
- **How many:** 44 of 199 places have sea missing, in 43 of them more than 1 ha. In 13 the learner drives beside it (within 60 m) for 290 to 2,300 m: Barra, Bangor, Campbeltown, Girvan, Lochgilphead, Montrose, Penzance, Portsmouth, Pwllheli, Rothesay, Stornoway, Ullapool, Whitby. Where each learner's way comes nearest to it: gal/sea/near.txt.
- **Clearest:** barra-1 (all of Castlebay, 65 ha; the learner drives 1.8 km of its shore, 4 m from it at (-135,-29)); rothesay-1 (227 ha; 2.3 km of its shore, 9 m at Mountstuart Road (360,-563)); ullapool-1 Shore Street (176,441) (30 ha, 15 m). Pictures looking out to where the sea should be: barra-1-sea.jpg, campbeltown-1-sea.jpg, bangor-1-sea.jpg. Largest: peterhead-1 443 ha, fraserburgh-1 281 ha, pwllheli-1 231 ha, wallasey-1 209 ha. Full list: gal/sea/sea.json.

### A. Churches, chimneys, monuments, tanks and castles drawn as houses, flats or shops. CERTAIN
Two causes, one place to fix.
- **A1. Churches.** src/generator/buildCentre.js:239-242 makes a church only of `building=church|chapel|mosque|temple`. The map mostly has them as `building=yes` + `amenity=place_of_worship`, and that tag is never read (nor `building=cathedral`). tools/centres/real/buildings.py:252-272 then guesses from the size: a home, a shop or an office.
  - **Fix:** in buildCentre.js: `w.tags.amenity==='place_of_worship' || ['church','chapel','cathedral','mosque','temple','synagogue','kingdom_hall'].includes(b)` gives `church`; for the 199 scenes already made, set `use` from the list below and rerun buildings.py.
  - **Test:** a building whose map tags have `amenity=place_of_worship` must have `use:'church'`.
  - **How many:** 409 churches in 140 places (only those with a church's name on them were checked, so at least that many; 499 are right). List with ids: gal/osm/church_wrong.json; tags: gal/osm/churchtags.json.
  - **Clearest:** boston-1 St Botolph's, "the Stump", 83 m in life (336,-917): a 12.6 m building with shop windows; peterborough-1 Peterborough Cathedral (-726,-60): a six-storey flat-roofed office block; cardigan-1 St Mary's (153,301): six storeys of flats. Pictures: boston-1-church.jpg, cardigan-1-church.jpg.
- **A2. Things that are not buildings.** buildCentre.js:239 never reads `man_made`, `historic` or `building=tower|silo|storage_tank|ruins|castle`, so they become 'other'; buildings.py:271 (`homelike`) makes a small one a home, and :280 gives it a storey every 2.9 m. streetscapeMesh.ts:394-420 then draws a front door and rows of windows.
  - **Fix:** carry the tag through as a use of its own (say 'structure'): plain walls, no doors, no windows, no roof ridge; round where the map outline is round.
  - **Test:** a building whose map tags have `man_made=chimney|tower|storage_tank|silo|gasometer|water_tower`, `historic=monument|memorial|castle|ruins|city_gate` or `building=tower|silo|storage_tank|ruins|castle` may not be drawn with windows. Without tags: 15 m or taller, under 130 m2, and more than twice as tall as its short side is wide.
  - **How many:** 15 of 15 m or more in 11 places from tags (gal/osm/notbuildings.json); with Alnwick Castle's towers and Hexham's Old Gaol, which the map tags only as `building=yes`, 13 places.
  - **Clearest:** dundee-1 Cox's Stack (391,504), a mill chimney, drawn 88 m high with 29 storeys of windows, dundee-1-tall.jpg; alnwick-1 Alnwick Castle's Barbican (-136,-429) and Abbott's Tower (-124,-496), drawn as 9 and 8 storeys of flats, alnwick-1-high.jpg; elgin-1 Duke of Gordon's Monument (-670,635), a column on a hill drawn as 9 storeys; bury-st-edmunds-1 Norman Tower (394,604), nine storeys of flats at the end of Churchgate Street, bury-st-edmunds-1-odd.jpg.

### B. Ordinary houses drawn as tower blocks. CERTAIN
- **What you see:** one house in a street of two-storey homes stands 13 to 60 m high on its own small outline.
- **Where:** tools/centres/real/buildings.py:277 `elif fl: levels = max(1, min(60, int(fl)))` believes any storey count in the map; :280 `max(3, round((h - .6) / 2.9))` believes any measured height, though over a small house it is often a tree, a crane or a slip.
- **Fix:** after the levels are known, for `use == 'residential'` with an outline under 130 m2 that is not part of a bigger building: if levels > 5, or the height is over 2.5 times the outline's short side, use 2 levels (or the measured height, if that is under 2.5 times).
- **Test:** b2.py: homes under 130 m2, not a piece of a larger one, 12 m or taller, with more than 5 levels or over 2.5 times their short side.
- **How many:** 62 in 22 places (23 from the map's storeys, 39 from a measured height); 13 within 150 m of the learner's way. List with ids: gal/tallhomes.json. (Seven of them, Cheltenham (-193,-406) and round it, are narrow four-storey town houses and may be right.)
- **The same slip on larger outlines (added 23:35 UTC):** b3.py counts homes of 5 storeys or more that have only a measured height, stand on under 260 m2, and have mostly houses of up to 3 storeys within 60 m: 84 in 37 places, 26 of them within 150 m of the learner's way in 13 places (list: gal/b3.json). Seen and certain: lerwick-1 (431,-159), 197 m2, drawn as ten storeys among two-storey houses, lerwick-1-high.jpg; inverurie-1 Balhalgardy Drive, five storeys, inverurie-1-high.jpg. Some of the others may be real small blocks. A safe rule: with only a measured height, no home on under 260 m2 among houses goes over 4 storeys.
- **Shops too:** kendal-oxenholme-road-1 B&Q (-223,261) is drawn as a blank brick box 21.6 m high, kendal-oxenholme-road-1-high2.jpg; a store like it stands about 8 to 10 m. oban-1 OG2GO (16,-87), a takeaway, is a blank grey box 29.4 m high, 88 m from the learner's way, oban-1-high2.jpg.
- **Clearest:** airdrie-1 Glamis Place, six houses of 60 m at (456,854) (435,882) (405,873) (424,842) (382,910) (408,921), airdrie-1-tall.jpg; hereford-1 four houses of 19 to 22 m at (-830,-176); lerwick-1 (431,-159). Doubtful, not to be used as a test: peterhead-1 (532,-530), (526,-496) and (512,-530) are pieces of a larger block that was itself measured at 19.4 m, peterhead-1-high2.jpg; pitlochry-1 has four neighbours of 16.4 m at (418,-58) to (449,-75), pitlochry-1-high.jpg. Both may be real flats.

### L. The shop at a petrol station is drawn as a house of two or three storeys. CERTAIN
- **What you see:** beside the pumps and their canopy, where Britain has a flat, single-storey shop, stands a white or brick house over a shop, with two rows of flats' windows and a pitched roof; the canopy stops at its first-floor windows.
- **Where:** src/generator/buildCentre.js:243: a mapped shop with no storeys on the map is given 3. tools/centres/real/buildings.py:283 and 285-286: a measured shop of 90 to 700 m2 is given at least 2 however low it was measured, and one that was not measured keeps the 3. src/world/townscape.ts:229-232 then draws a small one as "a house over a shop" with a pitched roof.
- **Fix:** where a shop stands alone within 25 m of a `fuel-station` (location.furniture), draw it with 1 storey, about 4.2 m high, flat roof, no windows above. It can be done in townscape.ts:229-232 alone, with no new scene files.
- **Test:** fuel2.py. For every `fuel-station`, the nearest shop within 25 m that has no other building within 1 m must have 1 storey, unless the map itself gives its storeys (`heightSource: map-levels`).
- **How many:** 194 of the 213 such shops (102 with 2 storeys, 93 with 3; one has its storeys from the map), in 128 places; 80 of them within 60 m of the learner's way, in 65 places. (A few of the 3-storey ones are brought down to 2 by townscape.ts:230.)
- **Clearest:** high-wycombe-1 Shell in Marlow Road (315,-513), big/high-wycombe-1-fuel315_-513.jpg; abergavenny-1 Esso and Morrisons Daily (-30,-425), 16 m from the way, big/abergavenny-1-fuel-30_-425.jpg; brecon-1 Morrisons (191,411), 15 m from the way, big/brecon-1-fuel191_411.jpg; luton-1 GG On the move (206,442), 15 m, big/luton-1-fuel206_442.jpg.

### N. Petrol pumps standing on a lawn, and stations left out. CERTAIN
- **What you see:** (1) the canopy, the pumps and their price board stand on mown grass, with no forecourt and no way in from the road. (2) Other petrol stations are not there at all: only grass, or the shop.
- **Where:** (1) src/generator/buildCentre.js:281-295 makes a `fuel-station` a point only, also where the map has the forecourt's outline (`f.nds`), and src/world/signage.ts:391-407 draws the canopy there. Nothing lays ground under it: tools/centres/real/ground.py:28 and :108 pave only land the map calls retail, commercial, industrial and so on. (2) signage.ts:398-407 tries 70 places for the canopy, at most 12 m back and 8 m to a side, and draws nothing when none is clear of every building and road.
- **Fix:** (1) in the bake, add to `yard` in ground.py:108 the outline of every `amenity=fuel` way, and for a station that is only a point a rectangle of about 26 m along the road by the distance from its kerb to 8 m behind the canopy, less the buildings. Or, with no new scene files, lay that rectangle in the app beside the canopy (signage.ts:407). (2) When no try fits, try again a little smaller (8 by 6 m) and further off (to 20 m), and at least draw the price board.
- **Test:** canopy.mjs asks the app's own `layoutSignage` where each canopy goes and takes 25 points under it: at least half must lie on `paved`, `yard` or `parking` land, and every `fuel-station` must have a canopy.
- **How many:** of 323 petrol stations in 168 places, 273 are drawn and 50 (in 45 places) are not. (1) 110 of the 273 stand on grass, in 78 places; 43 of them within 60 m of the learner's way, in 41 places. (2) 26 of the 50 left out are within 60 m of the way, in 23 places. (canopy.jsonl. An older count, lawnfuel.py, gave 127 on grass: it took the map's points, not the places where the app draws.) Two are drawn twice in one spot: Darlington (822,-60) and Nuneaton (-845,366).
- **Clearest:** (1) nelson-1 Springbank Services (-536,119), 12 m from the way, big/nelson-1-fuel-536_119.jpg; luton-1 (206,442), 15 m, big/luton-1-fuel206_442.jpg; nuneaton-1 Texaco (772,-317), big/nuneaton-1-fuel772_-317.jpg. (2) malton-1 JB Motors (-522,361), 8 m from the way; birmingham-cocks-moors-woods-1 Texaco (-292,140), 9 m; west-didsbury-manchester-1 (29,327), 12 m, big/west-didsbury-manchester-1-fuel29_327.jpg.

### E. A tongue of pavement on the road at the inside of a bend. CERTAIN
- **What you see:** a ragged flap of raised paving, one to four metres long, lying across the learner's side of the road at a sharp corner.
- **Where:** src/world/buildWorld.ts:241-249 (pavement and kerb) with `strips` (:110) and `resample` (:82). Each sample is pushed sideways from the centreline by half the road and more. Near a corner, the samples within half a road's width of it land on the other leg's carriageway, and the ribbon folds back on itself. `keep` (:243-247) tests every OTHER road (`onOtherCarriageway(..., road.id, ...)` leaves its own out), so nothing stops it.
- **Fix:** in `keep`, also drop a sample whose points p, q or k lie nearer than `half-.1` to the road's own centreline (`sampleRoad(road,v.x,v.z).distance`), and end the two pieces where their edges meet. The same for the central reservation (:260).
- **Test:** no point of a road's own pavement or kerb nearer to its own centreline than half its width less .1 m. Or: from one sample to the next the pushed-out edge must go the same way as the centreline (dot product above 0).
- **How many:** 5,281 pieces of 1.5 m2 or more in 198 of 199 places (tongues.json; none only in one place). On the learner's own way: 49 pieces in 34 places (tongues_way.json).
- **Clearest:** blackpool-1 The Pavilions (-626,138), on the way, blackpool-1-bend.jpg; alnwick-1 Ravensmede (976,286), on the way, alnwick-1-bend.jpg; arbroath-1 Russell Street (863,-797), arbroath-1-homes-above.jpg. Biggest on the way: malton-1 Peasey Hills Road (-280,350), 21 m2.
- **Also from the fold: dark or pure white triangles on the road.** `strips` (:110) lets `CreateRibbon` work out which way each piece faces, for the light. Where the strip folds back, some pieces face down, so the corners they share with their neighbours point down (a dark triangle) or nowhere (a pure white one; this needs the fold to lie on the edge of a 200 m road cell, :33 and :222).
  - **Fix:** in `strips`, when y0 === y1, set every normal to (0,1,0) after CreateRibbon (`mesh.setVerticesData('normal',...)`). This cures it even where a fold is left.
  - **Test:** every vertex of a flat strip has a normal of (0,1,0); none is (0,0,0).
  - **How many (road surface only, pieces of .3 m2 or more):** 16,213 in all 199 places, 364 of them on the learner's way in 102 places (fold.json: place, road, m2, x, z, metres from the way). White ones: 155 in 70 places, none right on a way.
  - **Clearest:** thurso-1 Traill Street (942,-262), a dark wedge of 13 m2 on the way, thurso-1-hole.jpg; peebles-1 Eastgate (336,599), a white one of 7 m2, 10 m from the way, faults/E-white-triangle.jpg; warwick-wedgenock-house-1 Taylor Court (433,599), white, 32 m from the way (from the count, not looked at).

### O. Narrow shops have no front at all, and narrow walls no windows. CERTAIN, fix proven
- **What you see:** in a row of shops, one or more is a blank slab of brick or render from pavement to roof: no window, no door, no name. The backs of narrow buildings are the same: a row of blank stepped slabs.
- **Where:** src/world/streetscapeMesh.ts:413-414: `const bays=Math.floor((len-.8)/2.8); if(bays<1)continue;`. A wall under 3.6 m has room for no bay, so the loop goes on to the next wall before it comes to `if(w.shopfront)` (:421), though townscape.ts:212 has marked every shop wall of 2.5 m or more on the street as a shop front.
- **Fix:** `const bays=Math.max(len>=2?1:0,Math.floor((len-.8)/2.8)); if(bays<1&&!w.shopfront)continue;`. One window of 1.2 m fits a wall of 2 m, and one shop unit fits 2.5 m. Tried in my own browser's copy at Aberystwyth and Monmouth: the blank slabs get their fascia, window and upstairs windows, faults/O-narrow-shops-before-after.jpg.
- **Test:** every wall with `shopfront` gets a fascia and glazing, whatever its length; every wall of 2 m or more of a building with windows gets at least one on each floor.
- **How many:** 222 shops in 85 places have no front at all, 64 of them within 60 m of the learner's way in 39 places; 873 of 22,819 shop walls on a street are blank (narrow.mjs, narrow.jsonl).
- **Clearest:** alnwick-1 Clayport Street (-161,-103), 9 m from the way, the blank white slab on the right of alnwick-1-shops.jpg; rhyl-1 Wellington Road (-834,-524), (-831,-526) and (-829,-528), three in a row, rhyl-1-shops.jpg; aberystwyth-park-avenue-1 Alexandra Road (-777,-391), (-772,-395) and (-766,-400), three in a row, 11 m from the way, big/aberystwyth-park-avenue-1-narrow-772_-395.jpg; monmouth-1 Monnow Street, Canton Kitchen (-549,343) and Fingal Rock (-551,345), 10 m from the way, their names on bare walls, big/monmouth-1-narrow-550_344.jpg; cheltenham-1 has most, 12. Backs: rochdale-manchester-1 Worsley Street (-318,-290), big/rochdale-worsley-street.jpg.

### P. Big blocks have no window at all. CERTAIN, fix proven
- **What you see:** (1) a hospital wing, a school, a block of flats or offices of three storeys or more, standing behind its lawn or car park, is one plain brown, red or grey box from the ground to the roof. (2) A hotel, an office block or an old mill with a shop, a restaurant or a gym in it is a steel shed or a blank brick box five or six storeys high, with one glazed way in at its foot.
- **Where:** (1) src/world/streetscapeMesh.ts:374: `if(t.detail==='low'&&!w.facesRoad&&!w.front&&!w.shopfront)continue;`. A building more than 70 m from the learner's way is given `detail:'low'` (tools/centres/real/buildings.py:314, src/generator/buildCentre.js:253), and then only a wall that stands right at a road keeps its windows (townscape.ts:211, FACING_GAP). That is right for the backs of terraces, which nobody sees, but a tall block stands clear above them. (2) src/world/townscape.ts:223-227 and :232: a shop of 450 m2 or more that does not stand at the pavement becomes a `store`, however high it is, and a store is drawn with no windows but its way in (streetscapeMesh.ts:371).
- **Fix:** (1) keep the rule for low buildings only: `if(t.detail==='low'&&t.levels<3&&!w.facesRoad&&!w.front&&!w.shopfront)continue;` (`plain` at :391 still leaves out the sills). Leave thin towers as they are, though: 12 m high or more, and higher than 1.5 times the square root of their ground area. There are 53 in the 199 places, nearly all chimneys, monuments and water towers with a measured height, and windows would make flats of them, e.g. the prison's ventilation tower in Cheetham Hill (-374,779) and the Duke of Gordon's Monument in Elgin (-670,635). (My trial did not have this exception.) It adds about 124,000 windows over all 199 places, 620 a place on average and 5,500 at most (Aberystwyth), each one flat quad. (2) At townscape.ts:227 `if(large&&b.height<=10)store=walls[k]!.front=true;else walls[k]!.shopfront=true`: a higher one keeps its storeys, its windows and a shop front. (Where the map gives no storeys and the measured height is over 12 m, the height itself is doubtful too: see B, Oban and Kendal.) Both parts tried in my own browser's copy at Barnsley, Barrow, Swansea (two) and Ashford: faults/P-big-blocks-before-after.jpg. Seen there: the hotel and the offices turn from steel into brick, and their one glazed way in with its name board becomes a row of shop windows without the name; if the name should stay, call `storeFront` (streetscapeMesh.ts:469) for that wall as well as drawing its windows upstairs.
- **Test:** no building of three levels or more, that is not `utility`, a church, a thin tower (see the fix) or a model from the street kit, may be left without a window on all its walls; and no `store` may be higher than 10 m.
- **How many:** (1) 1,028 of the 1,044 far buildings 9 m high or more, in 151 places; 85 of them within 100 m of the learner's way in 49 places, 193 within 150 m in 77 places (blank.mjs, blank.jsonl: route, then [metres from the way, name, x, z, id, use, height, levels]). (2) 394 of 3,101 stores are over 9 m high, in 118 places; 86 are over 12 m, in 50 places, 24 of those within 150 m of the way in 19 places (tallstores.mjs, tallstores.jsonl, the same columns).
- **Clearest:** (1) barrow-in-furness-1 Furness College's AMTC (-777,354), 127 m from the way, big/barrow-in-furness-1-b-777_354.jpg; barnsley-1 hospital wards (258,-374), 71 m, big/barnsley-1-t258_-374.jpg; melton-mowbray-1 (-54,198), 74 m, big/melton-mowbray-1-p-54_198.jpg. (2) swansea-1 The Village hotel (177,-260), 38 m from the way, big/swansea-1-s177_-260.jpg, and The Ellipse offices (-154,-234), 31 m, big/swansea-1-s-154_-234.jpg; ashford-kent-1 Connect 38 offices (460,454), 36 m, big/ashford-kent-1-s460_454.jpg; st-albans-1 The Maltings (-251,176), 77 m, big/st-albans-1-s-251_176.jpg.

### C. Front paths and drives laid across paved ground and yards. CERTAIN
- **What you see:** cream strips across the concrete, like a zebra crossing, and parked cars on "drives" in the middle of a shopping street or a yard.
- **Where:** src/world/frontGardens.ts:59-118. `free` (:81) asks only whether a point is a road, a pavement or inside a building. It never asks what the ground is, so a home over a shop or beside a yard gets a path, a drive, a car and a garden wall on ground the map says is paved.
- **Fix:** pass in the areas and skip a front whose garden (its middle, half way to the pavement) is on `paved`, `yard`, `parking` or `street`.
- **Test:** no `path` or `drive` pad whose middle is inside one of those areas (layout.mjs counts them).
- **How many:** 8,517 paths, 2,619 drives and 1,619 cars, in 195 places (10 or more in 171). That is 1.3% of all paths.
- **Clearest:** airdrie-1 South Bridge Street (366,-122), airdrie-1-shops.jpg; barrow-in-furness-1 outside Halfords (-209,766), barrow-in-furness-1-works.jpg; most: cheltenham-1 (-675,278) and glasgow-shieldhall-1 (-953,640).

### F. Two buildings standing in one another. CERTAIN
- **What you see:** chimneys and strips of other roofs poking through a big roof; two fronts flickering in one wall.
- **Where:** src/generator/buildCentre.js:230-255 takes every outline in the map. The map often has one round a whole block or shopping centre and the houses or units inside it as well. tools/centres/real/buildings.py drops doubles only among the outlines it adds itself (:221-226), not among those the scene already has (:196-201).
- **Fix:** in buildings.py after :201: for a building with others inside it (90% or more of each) of about its height: if they cover 60% of it, drop the outer one; otherwise drop the inner ones and keep their names as shops of the outer one.
- **Test:** no two buildings within 3 m of the same height that share 20 m2 and 35% of the smaller (doubles2.py). A tower on a lower block is right and does not count.
- **How many:** 732 pairs in 147 places, 266 of them one wholly inside the other. Within 60 m of the learner's way: 133 pairs in 57 places.
- **Clearest:** ballymena-1 (-620,-720), ballymena-1-double.jpg; barrow-in-furness-1 Storey Square (571,939), barrow-in-furness-1-double.jpg; arbroath-1 The Steading (-284,-198), arbroath-1-double.jpg. Ids: gal/doubles2.json.

### R. The restaurant's awning has no cloth: a bar hangs in the air. CERTAIN (small), fix proven
- **What you see:** in front of every "TABLE & VINE" a dark bar and two thin rods float over the pavement at head height.
- **Where:** the model has the striped cloth, 3.2 m2 of cream and 3.2 m2 of green, but only its underside (every one of its triangles in public/assets/licensed/london-starter/restaurant.glb and restaurant-lite.glb faces down), and src/world/streetKit.ts:203 (`m.backFaceCulling=true`) hides a side that faces away. The cloth slopes down towards the road, so a driver, like the camera behind the car, looks at its top. tools/assets/build-london-starter.mjs (`soup`) copies each surface once, also where the pack's material is seen from both sides.
- **Fix:** in streetKit.ts:203 `m.backFaceCulling=false; m.twoSidedLighting=true`, or in `soup` push each triangle a second time the other way round when `mat.getDoubleSided()`. The first was tried in my own browser's copy at Newtown: the green and cream awnings are there on both sides of the street, and nothing else in the picture has changed, faults/R-awning-before-after.jpg.
- **Test:** in both restaurant files, the triangles between 1.9 and 2.5 m up and more than .3 m in front of the wall (z > .3) must have about as much area facing up as down. Today it is .1 m2 up and 6.4 m2 down. (The market stall's canvas is right: 3.8 and 3.8.)
- **How many:** 387 restaurants in 117 places, 134 of them within 60 m of the learner's way in 66 places (kit.mjs, kit.jsonl).
- **Clearest:** newtown-1 Severn Street (-284,110), best/newtown-1-shops.jpg, on the left; winchester-1 Parchment Street (694,-541), best/winchester-1-shops.jpg, on the left; aberystwyth-park-avenue-1 (-472,-621), 4 m from the way.

### D. A dark slab sticks out from under parked cars. CERTAIN (small)
- **What you see:** a hard-edged dark rectangle on the ground beyond the car's sides, nose and tail.
- **Where:** src/app/main.ts:526 gives buildStreetscape the model's own size (`CAR_MODELS[c.model].width/.length`), but parked cars are drawn smaller (`parkedSize`, src/assets/carSpecs.ts:37). streetscapeMesh.ts:720-726 means the patch to stay inside the body.
- **Fix:** `const s=parkedSize(CAR_MODELS[c.model])` and pass `s.width`, `s.length`.
- **Test:** patch shorter than the drawn car by .4 m and narrower by .24 m for every model. Today it is LONGER than the drawn car for 7 of the 10 models parked at kerbs (saloon by 22 cm, hatchback-2 by 16, the Batch B hatchback by 15, pickup by 14).
- **How many:** every place, more than half of the parked cars.
- **Clearest:** birmingham-cocks-moors-woods-1 Greenwood Close (-961,-843) birmingham-cocks-moors-woods-1-homes.jpg; basildon-1 Braeburn Way (-348,155) basildon-1-homes.jpg; abergavenny-1 (-226,-95) abergavenny-1-works.jpg.

## One line a place

- **abergavenny-1**: OK. Cross Street shops, homes and works all look right. Dark rectangle shows outside a parked car near (-226,-95) (cause D).
- **aberystwyth-park-avenue-1**: OK. Cambrian Place shops and homes look right.
- **airdrie-1**: WRONG. Glamis Place: six ordinary houses drawn as 20-storey, 60 m towers at (456,854) (435,882) (405,873) (424,842) (382,910) (408,921): certain (cause B). South Bridge Street (366,-122): front paths and drives with parked cars laid across the paved pavement of the high street: certain (cause C).
- **alness-1**: OK. Shops and homes look right.
- **alnwick-1**: WRONG. Alnwick Castle's towers, seen from The Peth (-150,-536), are drawn as blocks of flats: Abbott's Tower (-124,-496) as 8 storeys of brick, the Barbican (-136,-429) as 9 storeys of pale concrete with windows: certain (cause A). Shops and homes look right. Clayport Street (-161,-103), 9 m from the way: a narrow shop is a blank white slab (cause O).
- **arbroath-1**: OK. Cairnie Street and Russell Street look right. Russell Street bend (863,-797): a tongue of pavement lies on the road (cause E, certain).
- **armagh-1**: OK. Shops road is a hospital or business yard, bare paving on both sides as mapped; Orangefield Drive homes look right.
- **ashfield-1**: OK. Outram Street shops, Brookdale Road homes look right.
- **ashford-kent-1**: OK. Bank Street, Hardinge Road and Carlton Road all look right. The Connect 38 offices (460,454), 36 m from the way, are a blank brick box of five storeys (cause P).
- **ayr-1**: OK. Fernbank and North Park Avenue look right.
- **bala-1**: OK. Stryd yr Eglwys and Y Stryd Fawr (the High Street): shops, homes, lines, pavements right.
- **ballater-1**: OK. Bridge Street and Albert Road look right; people on the pavements.
- **ballymena-1**: OK. Crebilly Road, Hope Street and the Railway Street works look right. Off to one side, near Linenhall Street (-620,-720), a big block has two smaller houses inside it, their chimneys poking through its roof: certain (cause F).
- **banbury-1**: OK. South Bar Street and Fairfax Close look right.
- **banff-1**: OK. Old Castle Gate and Coldhome Street look right.
- **bangor-1**: WRONG. The Menai Strait is a green field (20 ha), 24 m from the learner's way in Beach Road (-216,-763) and beside it for 630 m: certain (cause H). Glanrafon shops and Orme Road homes look right.
- **barnet-london-1**: OK. High Street and Lucan Road look right; every shop door on High Street is bricked up (cause G).
- **barnsley-1**: OK. McLintock Way shops, works and Blenheim Avenue homes look right. The hospital's ward block (258,-374), 71 m from the way, is five storeys of blank white wall (cause P).
- **barnstaple-1**: OK. High Street and Clifton Street look right; "Boots" on High Street (836,533) shows the bricked-up doorway clearly (cause G). The tidal river is partly missing (cause H).
- **barra-1**: WRONG. Castlebay has no sea: all 65 ha of the bay are grass. The learner drives 1.8 km of its shore, 4 m from it at (-135,-29): certain (cause H). Main Street itself looks right.
- **barrow-in-furness-1**: WRONG. Furness College's AMTC (-777,354), a low workshop hall, stands 33.6 m high with no window, a blank brown tower across open grass 127 m from the learner's way: certain (causes B and P; Wikipedia's list of Barrow's buildings of 25 m and more does not have it). Dalton Road shops and Parry Street homes look right. Cream paths laid across the concrete in front of Halfords (-209,766) (cause C); two buildings in one another at Storey Square (571,939) (cause F).
- **basildon-1**: OK. Shops, homes and the A127 bridge look right. Dark slabs under the cars in Braeburn Way (-348,155) (cause D). Only one building with a shop front in the whole area.
- **belfast-1**: WRONG. Kennedy Way shops and Hugh Street homes look right. Stockmans Lane goes under Lisburn Road at (-50,779), on the learner's way: the bridge is drawn inside out (cause M). Certain.
- **berwick-on-tweed-1**: OK. Braeside homes and the shops look right. Bridge Street (361,-1272) lies at the edge of the area, with nothing behind the houses; the river mouth is partly missing (cause H).
- **birmingham-cocks-moors-woods-1**: OK. Shops, homes and works look right. Dark slabs under the cars in Greenwood Close (-961,-843) (cause D).
- **birmingham-kings-heath-1**: OK. Shops and homes look right.
- **birmingham-shirley-1**: OK. Longmore Road shops, homes and the road bridge look right.
- **bishopbriggs-1**: OK. Shops and homes look right. Only one building with a shop front in the area.
- **bishops-stortford-1**: OK. Shops, homes, works and the A120 bridge look right. Jenkins Lane (744,215): a small farm building drawn as a thin tower (cause B).
- **blackburn-with-darwen-1**: OK. Shops and homes look right. Snape Street (44,1091) lies at the edge of the area, with nothing behind.
- **blackpool-1**: OK. Shops and Edgeway Road homes look right. The Pavilions (-626,138): a flap of pavement across the road on the learner's way (cause E).
- **bolton-manchester-1**: OK. Orlando Street works, shops and Eustace Street homes look right.
- **boston-1**: WRONG. St Botolph's, the 83 m "Stump" (336,-917), 151 m from the learner's way and in life seen from all over the town, is a four-storey brick block with shop windows: certain (cause A1). Shops, Florin Drive homes and the works look right. Trafalgar Place (4,-630): a flap of pavement on the bend (cause E).
- **brecon-1**: OK. Lion Street and John Street look right; the river is there.
- **bredbury-manchester-1**: WRONG. The 61 m chimney at (-1044,579) by Crookilley Way has 20 storeys of windows, like a thin tower of flats: certain (cause A2). Stockport Road West shops and the homes look right.
- **bridgend-1**: OK. The A4061 by the river and New Castle Hill look right.
- **bristol-avonmouth-1**: OK. High Street, Bradley Crescent and Willment Way works look right. Two storage tanks (-445,-888) (-452,-896) are drawn as flats (cause A2).
- **bristol-kingswood-1**: OK. New Cheltenham Road with its zebra crossing and Jinty Lane look right.
- **bromley-london-1**: OK. East Street and Plymouth Road look right; dark slab under a parked car at (274,531) (cause D).
- **burgess-hill-1**: OK. London Road and Pepper Drive look right.
- **bury-manchester-1**: OK. Buckley Street, Holly Street and Samuel Street works look right.
- **bury-st-edmunds-1**: OK. St Johns Street and Princes Street look right. Norman Tower (394,604) and Abbey Gate (372,461) are drawn as flats (cause A2).
- **buxton-1**: OK. Holker Avenue and Kelsons Avenue look right.
- **callander-1**: OK. Main Street and Finlay Road look right; Main Street is two very long buildings with the same shops all along.
- **camborne-1**: OK. Agar Way, homes and Wilson Way works look right. A square of grass sits in the pavement at the sharp corner at (583,-92).
- **cambridge-brookmount-court-1**: OK. Cambridge Road and Cobholm Place look right; Cambridge Road ends at the edge of the area, bare concrete beyond.
- **campbeltown-1**: WRONG. Campbeltown Loch (47 ha) is a green field, 16 m from the learner's way in Kinloch Road (78,88) and beside it for 1.1 km: certain (cause H). Burnbank Street and the homes look right.
- **canterbury-1**: OK. St Margaret's Street and St Peter's Grove look right. Christchurch Gate (-324,-721) is drawn as flats (cause A2).
- **cardigan-1**: WRONG. St Mary's Church (153,301), 40 m from the learner's way, is six storeys of flats: certain (cause A1). Stryd Fawr, Feidrfair and Heol y Gorsaf look right. A corner of a neighbour's roof pokes out of a shop front at (-43,17). The tidal river, 67 m from the way at (330,275), is grass (cause H).
- **carlisle-1**: OK. Ann Street and Osborne Avenue look right.
- **carmarthen-1**: OK. Dark Gate and Belvedere Avenue look right.
- **castle-douglas-1**: OK. Kings Court and Miller Road look right.
- **cheetham-hill-manchester-1**: OK. Lockett Street shops, Rhine Drive homes and Cheviot Street works look right. The 73 m tower (-374,772) is the prison's ventilation tower, drawn plain, as it should be.
- **cheltenham-1**: OK. Shops, homes and the six-storey flats look right.
- **chester-1**: OK. Homes look right. No shops in the area, so no shopping street to look at.
- **chingford-london-1**: OK. Station Road shops (with real names) and Garfield Road homes look right.
- **chippenham-1**: OK. Audley Road, Partridge Close and the works road look right.
- **chorley-1**: OK. Church Street and Fielden Street look right.
- **cookstown-1**: OK. Castle Road and Riverside Drive look right; only a handful of shops in the area.
- **craigavon-1**: OK. Carn Court Road (big stores on concrete) and Kernan Hill Manor look right; few shops in the area.
- **crawley-1**: OK. The Pavillions, Oakapple Close and the road by the A23 look right. Five homes of 19 to 22 m near (994,-323) are much taller than their neighbours (cause B, not certain).
- **crewe-1**: OK. Chester Street shops and St Clair Street homes look right.
- **crieff-1**: OK. Church Street and Millar Street look right.
- **cumnock-1**: OK. Barrhill Road and Holmburn Road look right; hardly a shop front in view on the main street.
- **darlington-1**: OK. Richmond Way homes look right. Henson Road (362,-721): cream paths laid across the concrete in front of a store (cause C). Banks Road ends at the edge of the area, bare concrete beyond.
- **doncaster-1**: OK. Wheatley Hall Road and Evans Court look right.
- **dorchester-1**: OK. Buttermarket and Billingsmoor Lane look right. At (1558,-112), 73 m from the way, a five-storey block has no window (cause P).
- **downpatrick-1**: OK. Homes look right. St Patrick's Avenue (-830,-749) lies at the edge of the area: open grass where the rest of the town should be.
- **dumbarton-1**: OK. King Street and Pappert look right.
- **dundee-1**: WRONG. Cox's Stack (391,504), a mill chimney drawn 88 m high that can be seen from much of Lochee, has 29 storeys of windows, like a thin tower of flats: certain (cause A2). High Street and Eastwell Road look right.
- **dunfermline-vine-1**: OK. Halbeath Bypass and Kinnaird Place look right. The football ground's stands (-948,74) (-1032,57) are drawn as flats (cause A2, from the map).
- **duns-1**: OK. Easter Street and North Street look right.
- **eastbourne-1**: OK. Carlton Road, Sydney Road and Fort Road look right. The sea, 141 ha, is grass (cause H); the learner's way comes within 131 m of it.
- **edinburgh-currie-1**: OK. Juniperlee shops (Iceland) and Juniper Avenue homes look right. The broken white car facing the learner in Juniper Avenue (1152,-280) is how I found cause K.
- **edinburgh-musselburgh-1**: OK. Campie Lane and Seaview Crescent look right; the Coillesdene House tower is real. The sea is grass, but 268 m from the way (cause H).
- **elgin-1**: WRONG. The Duke of Gordon's Monument (-670,635), a column on a hill, is a square slab nine storeys high, 126 m from the learner's way; St Giles' Church (-240,585) is a brick block of flats with a shop front under its blank tower (-224,580), 123 m from it; and the Cathedral's two west towers (310,368), 520 m off, are seven-storey flats: certain (causes A1, A2). Commerce Street, High Street and Grove Place look right.
- **enniskillen-1**: OK. Cross Street and Kilmacormick Avenue look right. High Street (-962,877) is two very long buildings with one front each.
- **exeter-1**: OK. The Space Place shops and Rowland Way homes look right. The way runs along the edge of the area at (-433,-663), with open grass beyond.
- **featherstone-1**: OK. Shops and homes look right; only 4 named shops in the area.
- **folkestone-1**: OK. Sandgate Road and Walton Road look right. The sea is grass but 452 m off (cause H). Boots (835,-61) stands 26 m high, doubtful.
- **forfar-1**: OK. Shops and homes look right.
- **fraserburgh-1**: WRONG. The South Parish Church (-55,76), 37 m from the learner's way, is a four-storey block of red-brick flats, and Saltoun Mausoleum (-75,-313), 14 m from it, a house of four storeys: certain (causes A1, A2). Broad Street and George Street look right. The sea is grass 134 m from the way (cause H).
- **galashiels-1**: OK. Shops and homes look right.
- **gateshead-1**: OK. Shops and homes look right. Amethyst Road (103,-1304) is at the edge of the area, with bare concrete beyond.
- **girvan-1**: WRONG. Girvan's harbour and shore are missing: 191 ha of sea are grass, 24 m from the learner's way in Bridge Street (186,-304): certain (cause H). Bridge Street shops, Deacon's Place homes and the big store look right. In Nursery Court (448,-268) two rows of houses stand in one another (cause F).
- **glasgow-shieldhall-1**: OK. Govan Road, Murroes Road homes and the real 60 m tower blocks in Queensland Drive look right, and so do the hospital's towers by Langlands Drive, but for the one with the helipad (112,-77), which has no window (cause P).
- **gloucester-1**: OK. The office park (353,-349) and Darell Close homes look right.
- **golspie-1**: OK. Kinghorn Court and Grant Crescent look right. The sea is grass 109 m from the way by Church Street (-360,408) (cause H).
- **gosforth-1**: OK. Great Lime Road, Ascot Drive and Canterbury Way look right.
- **grimsby-coldwater-1**: OK. The dual carriageway with shops beside it and the long terraces look right. One house at (791,-625), 148 m from the way, is six storeys high among two-storey houses (cause B).
- **haddington-1**: OK. High Street and Princess Mary Place look right. In High Street (523,364) the houses on the right have strips of garden path and grass laid over grey paving (cause C).
- **hamilton-1**: OK. Townhead Street shops, Woodview Terrace homes and the real 40 m tower look right. At (380,378) the road stops with a square notch of grass where it turns (cause J).
- **hartlepool-1**: OK. Church Street, Thirlmere Street and the Bowser Street works look right. The sea is grass 181 m from the way (cause H).
- **heckmondwike-1**: OK. Market Place and Spring Bank Drive look right.
- **hereford-1**: WRONG. Three Elms Road (-830,-176): five small houses in a row are drawn as brick towers of seven storeys, 20 to 22 m high, by a road of ordinary houses, 126 to 144 m from the learner's way: certain (cause B). Faraday Road works and Taunton Way homes look right.
- **hexham-1**: WRONG. Hexham Old Gaol, a stone tower of the 1330s at the end of Hallgate (620,362), is drawn as seven storeys of brick flats, 124 m from the learner's way: certain (cause A). Eastgate shops and Valley View homes look right.
- **heysham-1**: OK. Main Street, Combermere Road and the Shore Road works look right. The sea, 69 m from the way by Smithy Lane (-376,64), is a green field (cause H).
- **high-wycombe-1**: OK. Marlow Road shops, Robins Close homes and the Handy Cross roundabout look right.
- **hinckley-1**: OK. Royal Court shops and Squires Green homes look right.
- **hornchurch-london-1**: OK. High Street ("The Fatling", people on the pavements) and Victor Close look right.
- **horsforth-1**: OK. Hopwood Close, Springfield Mount and the store in Outwood Lane look right.
- **inverurie-1**: OK. West High Street shops and Davah Court homes look right. Off the way, by Balhalgardy Drive (-1214,-189), one house is drawn as a five-storey block (cause B).
- **ipswich-1**: OK. Nacton Road and Malcom Road look right.
- **irvine-1**: WRONG. The way goes under the A71 four times, at Riverside Way (-292,-130), (-289,-142) and Long Drive (246,-11), (246,2): the bridges are drawn inside out (cause M). Certain. Greenwood Gate and Pladda Court look right; much of the way is open country, as on the map; only 6 named shops.
- **isle-of-skye-portree-1**: OK. Bayfield Road shops, Cabhsa nan Slugannan homes and the Broom Place works look right. The harbour is bare paving to the horizon at Beaumont Crescent (673,482), 87 m from the way (cause H).
- **kelso-1**: OK. Jamieson's Entry and Springwood Rise look right. Hermitage Lane (-190,-379), 12 m from the way: two rows of houses stand in one another (cause F).
- **kendal-oxenholme-road-1**: OK. Lound Road by the river (drawn as water), with yellow school zigzags, and Burland Grove look right. Off the way, B&Q in Burton Road (-223,261) is a blank brick box 21.6 m high, more than twice what a store like it stands (cause B).
- **lanark-1**: OK. Wellgate shops and the homes by Broomgate look right.
- **larne-1**: OK. Lower Cross Street, Point Street, Carson Street and the real 49 m tower in Inver Road look right.
- **lee-on-the-solent-1**: OK. Stubbington Green shops round the green and Leviathan Close homes look right. The sea is grass 87 m from the way by Salterns Road (cause H).
- **leeds-colton-mill-1**: OK. Stile Hill Way and The Wickets look right.
- **leighton-buzzard-stanbridge-road-1**: OK. Cherrycourt Way works and Gibson Drive homes look right.
- **lerwick-1**: OK. Harrison Square shops and the homes look right. Off the way, one house by Commercial Street (431,-159) is drawn as a ten-storey tower (cause B, certain).
- **lichfield-1**: OK. Sandford Street shops and Ivanhoe Road homes look right; the eight-storey flats in Swan Road have their storeys from the map.
- **lincoln-1**: OK. Farrier Road and Elvington Road look right.
- **livingston-1**: WRONG. Houstoun Road goes under three bridges at (-871,61) to (-882,72), on the learner's way: drawn inside out (cause M). A thin tower, seven storeys of flats on a plot of 31 m2, stands by Craigshill Road (76,568), 105 m from the way, among two-storey houses: certain that it is not flats (cause B). Fernbank, Garry Walk and the works round the test centre look right.
- **llanelli-1**: OK. Station Road, James Street and Market Street look right. St Elli Church (27,463), 64 m from the way, is drawn as a three-storey office block (cause A).
- **llantrisant-1**: OK. Hensol Road and Dol-y-Llan look right; only 3 named shops in the area.
- **lochgilphead-1**: WRONG. Loch Gilp (30 ha of sea) is a green field, 17 m from the learner's way in Poltalloch Street (-191,252) and beside it for 660 m: certain (cause H). Argyll Street shops and the homes look right.
- **loughton-london-1**: OK. High Road shops and Forest Road homes look right.
- **louth-1**: OK. Eastgate, Newmarket and Albion Place look right. By the test centre (-30,-32) a wedge of grass cuts into the corner of the junction (cause J).
- **ludlow-1**: OK. Tower Street ("The Old Cobblers Shop", "French Pantry") and Bitterley Close look right; the bricked-up doors show clearly in Tower Street (-993,-290) (cause G).
- **luton-1**: OK. Lyndhurst Road and Arthur Street look right.
- **maidstone-1**: OK. High Street shops and Campbell Road homes look right.
- **malton-1**: OK. Peasey Hills Road, where three roads meet (-280,350) on the way: strips of pavement lie across the middle of the road (cause E). Otherwise right.
- **melton-mowbray-1**: OK. Right, but by Staveley Road (-54,198), 74 m from the way, a five-storey block has no window (cause P), and one house by West Avenue (-750,48) is a six-storey block among two-storey homes, and the learner's way does not pass it (cause B).
- **merthyr-tydfil-1**: WRONG. Merthyr Road goes under the A4060 at (103,304), on the learner's way: the bridge is drawn inside out (cause M). Certain.
- **middlesbrough-1**: OK. Market Street, Kindersley Street and the real 17-storey Thorntree House by Cargo Fleet Lane look right.
- **monmouth-1**: OK. Castle Hill shops, Glendower Street homes and Hadnock Road works look right.
- **montrose-1**: WRONG. The sea at Montrose Basin and the harbour (198 ha) is sand and a green field, 13 m from the learner's way in Rossie Island Road (-828,-63) and beside it for 700 m: certain (cause H). High Street and Carnegie Street look right.
- **nelson-1**: OK. Streets look right. Nelson Baptist church (559,-444) is drawn as four storeys of flats, 565 m from the way (cause A); two rows of houses in William Street (241,-508) stand in one another (cause F).
- **newport-gwent-1**: OK. The river Usk by City Bridge (-140,-437), 69 m from the way, is grass with a fence (cause H).
- **newport-isle-of-wight-1**: OK. High Street, Royal Exchange and Bloomsbury Park look right.
- **newry-1**: OK. Downshire Road and High Street look right.
- **newton-abbot-1**: OK. Brunel Road works and Gloucester Road homes look right. The river Teign, 89 m from the way by Collett Way (414,-484), is grass (cause H).
- **newton-stewart-1**: OK. Victoria Street and Queen Street, with the river Cree beside them, look right.
- **newtown-1**: WRONG. Newtown Baptist Church (-262,334), 19 m from the learner's way, is a four-storey block of red-brick flats: certain (cause A1). Severn Street, St Mary's Close and Station Road look right.
- **newtownards-1**: OK. High Street and Scraboview Terrace look right.
- **northallerton-1**: OK. Zetland Street and Rufus Way look right. High Street (6,337): two shops share 1,632 m2 (cause F); High Street (-203,-37): a strip of pavement across the road, off the way (cause E).
- **nottingham-chilwell-1**: OK. The shops by Nottingham Road and Denacre Avenue look right.
- **nuneaton-1**: OK. Abbey Green, Warwick Avenue and Pool Road look right. The Texaco pumps (772,-317), 267 m from the way, stand on a lawn (cause N).
- **oban-1**: WRONG. A shop with a takeaway, OG2GO (16,-87), 88 m from the learner's way, is a blank grey box 29 m high, as high as nine storeys, over the car park: fairly sure (causes B and P). Aird's Place, Lunga Road and the harbour look right. Lochavullin Road (-34,642), on the way: a strip of pavement lies across the road (cause E). Oban Parish Church (338,202) is drawn as homes (cause A).
- **omagh-1**: OK. Gortrush Industrial Estate and Hunters Crescent look right; only 2 named shops.
- **orkney-1**: OK. Bridge Street and Pickaquoy Drive look right. Two houses are thin towers, seven storeys at (1054,-384) and five at (513,581), 766 and 281 m from the way (cause B).
- **oswestry-1**: OK. Leg Street, College Road and Radfords Field look right. Salop Road (-333,-827), 16 m from the way: two shops stand in one another (cause F).
- **peebles-1**: OK. High Street shops and Damcroft homes look right. In Eastgate (336,599), 10 m from the way, a pure white triangle of 7 m2 lies on the road (cause E, wrongly lit fold).
- **penzance-1**: WRONG. Mount's Bay (143 ha of sea) is a green field, 41 m from the learner's way in Western Promenade Road (92,639) and beside it for 290 m: certain (cause H). Two houses by High Street (327,-162), 200 m from the way, are six-storey towers (cause B). Cross Street and the homes look right.
- **perth-arran-road-1**: OK. The shops, Colonsay Street and the Dunkeld Road dual carriageway look right.
- **peterborough-1**: WRONG. Bishop's Road goes under the A1139 at (38,5) and (49,11), on the learner's way: the bridges are drawn inside out (cause M). Certain. The cathedral (-726,-60), 186 m from the way, is a plain flat-roofed box (cause A). Priestgate, Morris Street and the real seven-storey flats by London Road look right.
- **peterhead-1**: OK. Clerkhill Road shops and the homes look right. A group of six-storey flats at (532,-530), 26 m from the way, was measured so high and may be real: doubtful (cause B). The harbour, 218 m from the way, is grass (cause H).
- **pitlochry-1**: OK. Streets look right. Four blocks of flats in Finlay Terrace (418,-58), 83 m from the way, stand five storeys high in a small town: doubtful (cause B).
- **plymouth-1**: OK. Trelawney Avenue shops and the homes look right. The way passes over The Parkway without a bridge being drawn (the lower road stops at a parapet, as the app means it to).
- **poole-1**: OK. Shops, homes and the A3049 dual carriageway look right.
- **portsmouth-1**: WRONG. Ports Creek (16 ha of sea), which the learner's way crosses at Portsbridge Roundabout (618,648), is grass: certain (cause H). Shops and homes look right.
- **pwllheli-1**: WRONG. The harbour and the sea (231 ha) are a green field, 16 m from the learner's way in Ffordd y Cob (423,-736) and beside it for 690 m: certain (cause H). Shops and homes look right.
- **redditch-1**: OK. Peakman Street and Melen Street look right.
- **redhill-aerodrome-1**: OK. Honeycrock Lane, Prince Albert Square and the works in Kings Mill Lane look right.
- **rhyl-1**: OK. Wellington Road shops and County Drive homes look right. St David's Square (-401,64), on the way: a strip of pavement lies across the road (cause E). Church Street (-838,-719): two big stores share 328 m2 (cause F).
- **rochdale-manchester-1**: OK. Equitable Street looks right. In Worsley Street (-336,-300) the backs of eight narrow shops are a row of blank slabs: a wall under 3.6 m gets no window (cause O).
- **rothesay-1**: WRONG. Rothesay Bay is a green field: 227 ha of sea, and the learner drives 2.3 km of its shore, 9 m from it at Mountstuart Road (360,-563): certain (cause H). Thin towers stand by the pier (-635,20) (cause B). The streets of the town look right.
- **rugby-1**: OK. Lawford Road, Bennett Street and Paynes Lane look right.
- **sale-1**: OK. Northenden Road shops and Eaton Road homes look right.
- **scunthorpe-1**: OK. Ravendale Street North and Regents Close look right.
- **sevenoaks-1**: OK. Lime Tree Walk, the High Street with its zebra and buses, and Bethel Road look right.
- **skegness-1**: OK. Lyndhurst Court, Cross Street and Grantham Drive look right.
- **skipton-1**: OK. Sidgwick Court by the canal and the homes look right.
- **slough-london-1**: OK. Willoughby Road shops and New Road homes look right.
- **southend-on-sea-1**: OK. Earls Hall Parade shops, the homes, the towers of the Civic Centre by Victoria Avenue (-99,599) and the twelve-storey flats by Burr Hill Chase look right. At (-50,-442) a row of houses stands inside a flat-roofed block (cause F).
- **southport-liverpool-1**: OK. Shops, homes and the seven-storey flats by the A565 look right. By Bridge Street (182,81) houses stand in one another (cause F).
- **speke-liverpool-1**: OK. Church Road shops and Canterbury Street homes look right.
- **st-albans-1**: OK. Holywell Hill shops, Pageant Road homes and the Cathedral (a stone church with its name on a board) look right. The Maltings (-251,176), 77 m from the way, is a blank brown wall seven storeys high (cause P).
- **steeton-1**: OK. Steeton Grove by the hospital and Elmsley Street terraces look right.
- **stirling-1**: OK. Baker Street shops, South Street homes and the works in Borrowmeadow Road look right. Beside the way at (275,-601), 9 to 26 m off, three five-storey blocks (height from the map's survey; probably right).
- **stoke-on-trent-cobridge-1**: OK. Shops and homes look right. By Cross Hill (-421,-404), 175 m from the way, two rows of houses stand in one another (cause F).
- **stoke-on-trent-newcastle-under-lyme-1**: OK. Clayton Lane shops, works and homes and Keele's round hall look right.
- **stornoway-1**: WRONG. The harbour is a green field (48 ha of sea), 16 m from the learner's way in Ceann a' Bhaigh (-395,187) and beside it for 1.0 km: certain (cause H). The war memorial (-1092,-971) is a nine-storey block of flats (cause A2). Mol a Tuath shops and Ionad Cholumbia homes look right.
- **sunderland-1**: OK. Ethel Terrace shops, the homes and Riverbank Road works look right.
- **swansea-1**: OK. Little Wind Street, the marina flats, New Cut Bridge and the river look right. The Village hotel (177,-260) and The Ellipse offices (-154,-234), 38 and 31 m from the way, are steel sheds six and five storeys high with no window (cause P). The sea beyond the docks, 700 m from the way, is a green field (cause H).
- **taunton-1**: OK. Obridge Viaduct with the car showroom, Radlet Close homes and Admiralty Way look right.
- **telford-1**: OK. Hadley Park East and Courtland Drive look right.
- **thurso-1**: WRONG. St Andrew's Church (828,-386), 30 m from the learner's way, is a white five-storey block of flats: certain (cause A1). Traill Street shops, Duncan Street homes and the works look right; in Traill Street (942,-262), on the way, a dark wedge lies on the road (cause E). The sea, 86 m from the way at Olrig Street (560,-522), is a green field (cause H).
- **trowbridge-1**: OK. Stallard Street shops, Jasmine Way homes and Orchard Road's junction look right.
- **tunbridge-wells-1**: OK. Grosvenor Road shops and the homes look right.
- **ullapool-1**: WRONG. Loch Broom is a green field (30 ha of sea), 15 m from the learner's way in Shore Street (176,441) and beside it for 390 m: certain (cause H). Argyle Street and Market Street look right.
- **wakefield-1**: OK. Cross Lane shops, Clement Street homes and Flamnshaw Way works look right. Where two works roads split at (-716,-437), off the way, pavement lies on the road (cause E).
- **wallasey-1**: OK. Liscard Road shops, Halville Road homes and the promenade's sands look right. The river beyond (209 ha), 190 m from the way at the nearest, is a green field (cause H). In Withens Lane (-917,-787) two rows of houses stand in one another (cause F).
- **warwick-wedgenock-house-1**: OK. New Street shops, Gisburn Close homes, the five-storey flats at North Rock and the works look right.
- **watford-1**: OK. Bushey Mill Lane shops and Ashdown Road homes look right.
- **wednesbury-1**: OK. Carnegie Drive homes and Brookside works look right. Springhead (-656,648) ends at the edge of the area, with a zebra crossing against the closing hedge.
- **wellingborough-1**: OK. Brooke Close and Ambleside Close look right. First Avenue (476,754), on the way: a flap of pavement on the bend (cause E).
- **west-didsbury-manchester-1**: OK. Burton Road shops, Aycliffe Avenue homes, Barlow Moor Road's junction and the turning circle in Darley Avenue look right.
- **whitby-1**: WRONG. The harbour and the river Esk are green fields (101 ha of tidal water): the learner drives beside them for 420 m, 33 m off at Spital Bridge (-152,143), and New Bridge (-449,397) crosses grass: certain (cause H). Haggersgate and Skinner Street look right.
- **winchester-1**: OK. Parchment Street shops, Upper Brook Street homes and Station Road look right. The Cathedral (794,-286) is a plain stone box with no roof and few windows.
- **worcester-1**: OK. Shipston Close shops and Pippen Field homes look right. At (1123,124) the way runs along the edge of the area: open paving and grass to the horizon.
- **worthing-1**: OK. Goring Road shops, High Street homes and the six-storey block in The Boulevard look right.
- **wrexham-1**: OK. Bradley Road's shops, car parks and signals and Coronation Road homes look right.
- **yeading-london-1**: OK. Willow Tree Lane shops, Norwood Gardens homes and the test centre's yard look right.
- **yeovil-1**: OK. Bluebell Road, its roundabout and Roche Close homes look right.
- **york-1**: OK. Kathryn Avenue's stores and Willow Glade homes look right. Whenby Grove (-557,194), off the way: pavement lies across the road's end (cause E).
