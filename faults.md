# Faults by cause, for whoever fixes them

Written as each cause is certain. Lines are those of /home/user/cyc-wt on 24 Dec 2026, 22:40 UTC. Coordinates are metres from the test centre: x east, z south.
Scene file for a place: public/scenes/<place without -1>-route-1.json.gz. Pictures: /tmp/claude-0/s/663532355912/scratchpad/gal/pics/.
Counts come from my own scripts beside this file (geom.py, tongues.py, tongues_way.py, doubles2.py, layout.mjs, sea2.py); each says at its top what it measures.
"The learner's way" is the path the app itself plans for the route (paths.mjs).

Order: how much a learner would notice it, worst first. (K was found last, at 23:10 UTC, and put first.)

## K. From the second drive of a visit, the other cars are broken: no body, white windows and wheels. CERTAIN, fix proven
- **What you see:** on the first drive after the page is opened every car is right. Go back to the menu and start another drive (any place, or the same one again): some cars are only seats, floor and wheels with no body, others have white windows, wheels and grilles, vans are white all over. "Drive again" in the same drive does not do it.
- **Where:** src/actors/actorVisuals.ts:404 (cars) and :193 (buses): `dispose:()=>root.dispose(false,true)`. The `true` also throws away the materials and pictures of the car, but every copy of a model shares those with the loaded model (src/assets/models.ts:164, `instantiateModelsToScene` with no cloning; the shared parts of :77 `vehicle-part-...`). Starting a drive takes the last drive's cars away (`runtime?.dispose()`, src/app/main.ts:2848), so the model itself is left with no material, and every later copy with it: parts with no material are drawn plain white, and a body whose picture is gone (:187, `paint.diffuseTexture=texture`) is not drawn at all. The road users' models were already saved from this (`release(copy)`, :327 and :350), and so was the sky on the paint (src/assets/vehicleFinish.ts:43-47); cars and buses were not.
- **Fix:** at :404 and :193 take the copy away without its materials: `root.dispose(false,false)`, after throwing away only what the copy made for itself (its paint, models.ts:174, and its tail lamp lens, :191, both also without their pictures). The lamps' materials are shared too (src/actors/vehicleLights.ts:178), so they must stay.
- **Proof:** I changed only those two calls in my own browser's copy of the page. Parts without a material, on 26 cars: first drive 0 of 405; second drive 296 of 386 as the app is, 0 of 386 with the change; third drive 296 of 383 as it is, 0 of 383 with the change.
- **Test:** make a car from a CarModel, dispose it, make another from the same CarModel: every mesh of the second one must have a material, and that material's picture must not be disposed. The same for a bus.
- **How many:** every place (it is the second start that does it, not the place), and all 26 of 26 cars had parts without a material.
- **Also (from reading, not seen):** the car that follows the learner is a copy of the learner's own model (src/app/main.ts:988), so after a drive that has one the learner's own car would lose its glass and wheels too. The same fix cures it.
- **Clearest:** /tmp/claude-0/s/663532355912/scratchpad/gal/faults/K-first-drive.jpg (right), K-second-drive-1.jpg (no body), K-second-drive-2.jpg (white windows and wheels), all three in edinburgh-currie-1; pics/edinburgh-currie-1-homes.jpg, on the right.
- **Note on my pictures:** those taken before 23:14 UTC (about 85 places) show it in most places, because I visit about 15 places in one page. From 23:14 on I kept the cars whole in my own browser so that the rest could be judged.

## G. Every shop doorway is bricked up. CERTAIN
- **What you see:** beside each shop window, where the door should be, there is plain wall with a thin dotted outline of a door.
- **Where:** src/world/streetscapeMesh.ts:435. The door is drawn at `f-recess` (f = .02 m in front of the wall; recess .08, .18 or .28 m from src/assets/ukShopfronts.ts:27), so it stands 6 to 26 cm BEHIND the wall, and the wall (line 365 or 366) is one unbroken sheet over the whole front. Lines 437 to 439 draw the sides of the recess; only their front edges stick out 2 cm, which is the dotted outline.
- **Fix:** cut the opening out of the ground-floor wall (d0 to d1, y0 to y0+2.3) for walls with `w.shopfront`, or draw the door in front of the wall (`f+.01`) and drop the recess.
- **Test:** for every wall with `shopfront`, no wall sheet may lie between the pavement and the door: door offset > 0, or the wall has a gap over d0..d1. Today `shopfrontVariant(...).recess > .02` is true for every unit.
- **How many:** 56,611 of 56,611 shop units, in 198 of 199 places (Chester has no shop fronts).
- **Clearest:** barnstaple-1 High Street (836,533) barnstaple-1-shops.jpg, "Boots" on the left; barnet-london-1 High Street (-733,-598) barnet-london-1-shops.jpg, "Cake Box"; ballater-1 Bridge Street (130,-311) ballater-1-shops.jpg.

## I. Pieces of pavement missing at nearly every junction. CERTAIN
- **What you see:** (1) opposite a side road the far pavement has a gap, two metres wide or more, with bare grass or yard and no kerb; (2) at the corners of a junction a square or a kite of grass, half a metre to two metres, sits at the kerb.
- **Where:** src/world/buildWorld.ts:241-249. Each pavement is a strip square to its own road, made of samples a metre apart, and `keep` drops a whole sample when any one of three points (inner edge, middle, outer edge) is within .2 m of another road's carriageway.
  - (1) `onOtherCarriageway` (roadGeometry.ts:161) measures the plain distance to the other road, so a side road has a round end that reaches right over the main road to the far kerb. If it is at least as wide as the main road (76% of T-junctions), the sample opposite is dropped.
  - (2) At a corner both pavements stop at their last whole sample, up to 1.2 m short; at a sharp corner much shorter, because the outer edge meets the other road first.
- **Fix:** (1) in `keep`, count another road only where the point lies beside it, not beyond its end (its surface ends square). (2) Do not drop the whole sample: end the strip's inner and outer edge separately, each at the place where it meets the other carriageway (search between the last good and the first bad sample). Then the two pavements meet at the corner.
- **Test:** ways.py. Near every joint of two roads, a point that `surfaceAt` (roadGeometry.ts:142) calls pavement must have pavement drawn on it, and one it calls carriageway must have road drawn on it and no pavement. Pieces of .3 m2 or more are faults. The same test catches E and J.
- **How many:** on the learners' ways 15,755 missing pieces at 7,220 of 7,511 junctions and joints, in all 199 places. In all, 28,474 of 37,402 T-junctions have the gap opposite the side road (farside.py).
- **Clearest:** airdrie-1 South Bridge Street opposite Hallcraig Street (436,-7), 6 m of pavement missing, airdrie-1-gap.jpg; cambridge-brookmount-court-1 Cobholm Place (-737,-150), cambridge-brookmount-court-1-homes-above.jpg (both kinds); camborne-1 Wilson Way (583,-92), camborne-1-works.jpg (bottom left). Biggest on a way: livingston-1 Livingston Road (-463,863), 22 m2; peterhead-1 Berryden Road (-249,-1677), 21 m2.

## J. Grass bites into the road where two pieces of road meet at a bend. CERTAIN
- **What you see:** on the outside of a bend a wedge of grass runs from the kerb towards the middle of the road; at a right-angled bend the whole outer corner of the road is missing.
- **Where:** src/world/buildWorld.ts:225: the road's surface is a strip over its own samples only, so it ends square at its last point. The map cuts one street into several pieces; where the next piece starts at an angle, the wedge between the two square ends stays open. The physics (`surfaceAt`) says road there, so the car drives over drawn grass.
- **Fix:** where two or more roads share an end point, lay a round piece of tarmac (radius: half the width of the second widest of them) at the road's height, as is done for mini-roundabouts at :324.
- **Test:** holes.py: the disc of that radius round every shared point must be covered by road; pieces of .6 m2 or more are faults (ways.py: .3 m2 on the ways only).
- **How many:** 4,795 wedges in 198 places; on the learner's own way 430 in 144 places (591 joints in 168 places counting from .3 m2).
- **Clearest:** alness-1 Caplich Road (1288,-603), 7.4 m2, alness-1-hole.jpg; portsmouth-1 Portsbridge Roundabout (562,668), 11.4 m2; sunderland-1 Castletown Road (-239,48), 7.7 m2; bristol-avonmouth-1 St Brendans Roundabout (-1638,38), bristol-avonmouth-1-overlap.jpg. The first three are on the learner's way. Full list: gal/holes.json.

## H. The sea is grass. CERTAIN
- **What you see:** at seaside towns the bay, harbour or tidal river is green land to the horizon, right up to the promenade.
- **Where:** tools/centres/real/extract.py:82-83 keeps a shape only if the 2 km by 1 km cell of its MIDDLE is one of ours. The sea is drawn in the map as very large pieces whose middles are far out, so only 8 `ocean` pieces were kept for the whole country. tools/centres/real/buildings.py:111-116 (`rows`) then looks only 3 cells round the place, by middle again. Rivers above the tide, lakes and docks are small enough and are right.
- **Fix:** for the `water` table (and beaches in `land`) fetch by overlap (`bbox.xmin < cell right and bbox.xmax > cell left`, and so on), keep it whatever its middle, and let `rows` select `w` by its box alone. ground.py:87 and :122 then clip it to 460 m from a road by themselves. Or build the sea from the coastline: /tmp/claude-0/s/663532355912/scratchpad/gal/sea/coast.json (the coastline round all 199 places) and sea2.py (turns it into polygons, water on the right of the line).
- **Test:** sea2.py: area of real sea in the place's square that is neither `water` nor `sand`. Right: under 1 ha or 10%.
- **How many:** 44 of 199 places have sea missing, in 43 of them more than 1 ha. In 13 the learner drives within 40 m of it, in 20 within 100 m.
- **Clearest:** barra-1 (all of Castlebay, 65 ha; the way passes 4 m from the shore at (-543,-332)); rothesay-1 (227 ha, 9 m, at (-601,17)); ullapool-1 Shore Street (171,441) (30 ha, 15 m). Pictures looking out to where the sea should be: barra-1-sea.jpg, campbeltown-1-sea.jpg, bangor-1-sea.jpg. Largest: peterhead-1 443 ha, fraserburgh-1 281 ha, pwllheli-1 231 ha, wallasey-1 209 ha. Full list: gal/sea/sea.json.

## A. Churches, chimneys, monuments, tanks and castles drawn as houses, flats or shops. CERTAIN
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
  - **Clearest:** dundee-1 Cox's Stack (391,504), an 86 m mill chimney drawn as 29 storeys of flats, dundee-1-tall.jpg; alnwick-1 Alnwick Castle's Barbican (-136,-429) and Abbott's Tower (-124,-496), drawn as 9 and 8 storeys of flats, alnwick-1-high.jpg; elgin-1 Duke of Gordon's Monument (-670,635), a column on a hill drawn as 9 storeys; bury-st-edmunds-1 Norman Tower (394,604), nine storeys of flats at the end of Churchgate Street, bury-st-edmunds-1-odd.jpg.

## B. Ordinary houses drawn as tower blocks. CERTAIN
- **What you see:** one house in a street of two-storey homes stands 13 to 60 m high on its own small outline.
- **Where:** tools/centres/real/buildings.py:277 `elif fl: levels = max(1, min(60, int(fl)))` believes any storey count in the map; :280 `max(3, round((h - .6) / 2.9))` believes any measured height, though over a small house it is often a tree, a crane or a slip.
- **Fix:** after the levels are known, for `use == 'residential'` with an outline under 130 m2 that is not part of a bigger building: if levels > 5, or the height is over 2.5 times the outline's short side, use 2 levels (or the measured height, if that is under 2.5 times).
- **Test:** b2.py: homes under 130 m2, not a piece of a larger one, 12 m or taller, with more than 5 levels or over 2.5 times their short side.
- **How many:** 62 in 22 places (23 from the map's storeys, 39 from a measured height); 13 within 150 m of the learner's way. List with ids: gal/tallhomes.json. (Seven of them, Cheltenham (-193,-406) and round it, are narrow four-storey town houses and may be right.)
- **The same slip on larger outlines (added 23:35 UTC):** b3.py counts homes of 5 storeys or more that have only a measured height, stand on under 260 m2, and have mostly houses of up to 3 storeys within 60 m: 84 in 37 places, 26 of them within 150 m of the learner's way in 13 places (list: gal/b3.json). Seen and certain: lerwick-1 (431,-159), 197 m2, drawn as ten storeys among two-storey houses, lerwick-1-high.jpg; inverurie-1 Balhalgardy Drive, five storeys, inverurie-1-high.jpg. Some of the others may be real small blocks. A safe rule: with only a measured height, no home on under 260 m2 among houses goes over 4 storeys.
- **Shops too:** kendal-oxenholme-road-1 B&Q (-223,261) is drawn as a blank brick box 21.6 m high, kendal-oxenholme-road-1-high2.jpg; a store like it stands about 8 to 10 m.
- **Clearest:** airdrie-1 Glamis Place, six houses of 60 m at (456,854) (435,882) (405,873) (424,842) (382,910) (408,921), airdrie-1-tall.jpg; hereford-1 four houses of 19 to 22 m at (-830,-176); peterhead-1 (532,-530) and (526,-496), 19 m, 26 m from the learner's way.

## L. The shop at a petrol station is drawn as a house of two or three storeys. CERTAIN
- **What you see:** beside the pumps and their canopy, where Britain has a flat, single-storey shop, stands a white or brick house over a shop, with two rows of flats' windows and a pitched roof; the canopy stops at its first-floor windows.
- **Where:** src/generator/buildCentre.js:243: a mapped shop with no storeys on the map is given 3. tools/centres/real/buildings.py:283 and 285-286: a measured shop of 90 to 700 m2 is given at least 2 however low it was measured, and one that was not measured keeps the 3. src/world/townscape.ts:229-232 then draws a small one as "a house over a shop" with a pitched roof.
- **Fix:** where a shop stands alone within 25 m of a `fuel-station` (location.furniture), draw it with 1 storey, about 4.2 m high, flat roof, no windows above. It can be done in townscape.ts:229-232 alone, with no new scene files.
- **Test:** fuel2.py. For every `fuel-station`, the nearest shop within 25 m that has no other building within 1 m must have 1 storey, unless the map itself gives its storeys (`heightSource: map-levels`).
- **How many:** 194 of the 213 such shops (102 with 2 storeys, 93 with 3; one has its storeys from the map), in 128 places; 80 of them within 60 m of the learner's way, in 65 places. (A few of the 3-storey ones are brought down to 2 by townscape.ts:230.)
- **Clearest:** high-wycombe-1 Shell in Marlow Road (315,-513), high-wycombe-1-shops.jpg on the left and high-wycombe-1-shops-above.jpg; abergavenny-1 Esso and Morrisons Daily (-30,-425), 16 m from the way; brecon-1 Morrisons (191,411), 15 m from the way.

## E. A tongue of pavement on the road at the inside of a bend. CERTAIN
- **What you see:** a ragged flap of raised paving, one to four metres long, lying across the learner's side of the road at a sharp corner.
- **Where:** src/world/buildWorld.ts:241-249 (pavement and kerb) with `strips` (:110) and `resample` (:82). Each sample is pushed sideways from the centreline by half the road and more. Near a corner, the samples within half a road's width of it land on the other leg's carriageway, and the ribbon folds back on itself. `keep` (:243-247) tests every OTHER road (`onOtherCarriageway(..., road.id, ...)` leaves its own out), so nothing stops it.
- **Fix:** in `keep`, also drop a sample whose points p, q or k lie nearer than `half-.1` to the road's own centreline (`sampleRoad(road,v.x,v.z).distance`), and end the two pieces where their edges meet. The same for the central reservation (:260).
- **Test:** no point of a road's own pavement or kerb nearer to its own centreline than half its width less .1 m. Or: from one sample to the next the pushed-out edge must go the same way as the centreline (dot product above 0).
- **How many:** 5,281 pieces of 1.5 m2 or more in 198 of 199 places (tongues.json; none only in one place). On the learner's own way: 49 pieces in 34 places (tongues_way.json).
- **Clearest:** blackpool-1 The Pavilions (-626,138), on the way, blackpool-1-bend.jpg; alnwick-1 Ravensmede (976,286), on the way, alnwick-1-bend.jpg; arbroath-1 Russell Street (863,-797), arbroath-1-homes-above.jpg. Biggest on the way: malton-1 Peasey Hills Road (-280,350), 21 m2.

## C. Front paths and drives laid across paved ground and yards. CERTAIN
- **What you see:** cream strips across the concrete, like a zebra crossing, and parked cars on "drives" in the middle of a shopping street or a yard.
- **Where:** src/world/frontGardens.ts:59-118. `free` (:81) asks only whether a point is a road, a pavement or inside a building. It never asks what the ground is, so a home over a shop or beside a yard gets a path, a drive, a car and a garden wall on ground the map says is paved.
- **Fix:** pass in the areas and skip a front whose garden (its middle, half way to the pavement) is on `paved`, `yard`, `parking` or `street`.
- **Test:** no `path` or `drive` pad whose middle is inside one of those areas (layout.mjs counts them).
- **How many:** 8,517 paths, 2,619 drives and 1,619 cars, in 195 places (10 or more in 171). That is 1.3% of all paths.
- **Clearest:** airdrie-1 South Bridge Street (366,-122), airdrie-1-shops.jpg; barrow-in-furness-1 outside Halfords (-209,766), barrow-in-furness-1-works.jpg; most: cheltenham-1 (-675,278) and glasgow-shieldhall-1 (-953,640).

## F. Two buildings standing in one another. CERTAIN
- **What you see:** chimneys and strips of other roofs poking through a big roof; two fronts flickering in one wall.
- **Where:** src/generator/buildCentre.js:230-255 takes every outline in the map. The map often has one round a whole block or shopping centre and the houses or units inside it as well. tools/centres/real/buildings.py drops doubles only among the outlines it adds itself (:221-226), not among those the scene already has (:196-201).
- **Fix:** in buildings.py after :201: for a building with others inside it (90% or more of each) of about its height: if they cover 60% of it, drop the outer one; otherwise drop the inner ones and keep their names as shops of the outer one.
- **Test:** no two buildings within 3 m of the same height that share 20 m2 and 35% of the smaller (doubles2.py). A tower on a lower block is right and does not count.
- **How many:** 732 pairs in 147 places, 266 of them one wholly inside the other. Within 60 m of the learner's way: 133 pairs in 57 places.
- **Clearest:** ballymena-1 (-620,-720), ballymena-1-double.jpg; barrow-in-furness-1 Storey Square (571,939), barrow-in-furness-1-double.jpg; arbroath-1 The Steading (-284,-198), arbroath-1-double.jpg. Ids: gal/doubles2.json.

## D. A dark slab sticks out from under parked cars. CERTAIN (small)
- **What you see:** a hard-edged dark rectangle on the ground beyond the car's sides, nose and tail.
- **Where:** src/app/main.ts:526 gives buildStreetscape the model's own size (`CAR_MODELS[c.model].width/.length`), but parked cars are drawn smaller (`parkedSize`, src/assets/carSpecs.ts:37). streetscapeMesh.ts:720-726 means the patch to stay inside the body.
- **Fix:** `const s=parkedSize(CAR_MODELS[c.model])` and pass `s.width`, `s.length`.
- **Test:** patch shorter than the drawn car by .4 m and narrower by .24 m for every model. Today it is LONGER than the drawn car for 7 of the 10 models parked at kerbs (saloon by 22 cm, hatchback-2 by 16, the Batch B hatchback by 15, pickup by 14).
- **How many:** every place, more than half of the parked cars.
- **Clearest:** birmingham-cocks-moors-woods-1 Greenwood Close (-961,-843) birmingham-cocks-moors-woods-1-homes.jpg; basildon-1 Braeburn Way (-348,155) basildon-1-homes.jpg; abergavenny-1 (-226,-95) abergavenny-1-works.jpg.
