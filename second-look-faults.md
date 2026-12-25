
# Second look, on the merged version (branch claude/realism at aabdc877, 25 Dec 2026)

Lines below are those of /home/user/music-wt at aabdc877. Counts: falseline.mjs, fixline.mjs, falseall.mjs (Y), extra.mjs (T, V), carsin.mjs (U), shore.mjs (X), pads.mjs (C). Order: worst first.

## Y. A false give way line and triangle where a driver leaves a roundabout or main road past a traffic island. NEW since the first look. CERTAIN, fix proven
- **What you see:** a road splits into two one-way halves round a triangular island where it meets a roundabout or a main road. The learner leaves the roundabout by the exit half, and across it, where the two halves come together again, stands a give way triangle and a double broken line facing the learner. There is nobody to give way to: the only other road there is the other half, which leads away.
- **Where:** src/world/junctionControls.ts:65 `splitMain` (used at :177). It takes the two-way road and the island's other half as "the main road drawn in two pieces", and this half as a side road coming in. Came with commit 0262d364 (24 Dec, 23:35 UTC); the version of the first look did not have it (8 of 8 spots looked at on both).
- **Fix:** in `splitMain`, straight after the line `const {a,b}=best as {a:Arm;b:Arm},same=...`:
  `const comes=others.filter(o=>!o.road.oneway||o.atEnd);`
  `if(!signed&&own.road.oneway&&own.atEnd&&comes.length===1&&!comes[0]!.road.oneway&&Math.PI-apart(comes[0]!.out,own.out)<Math.PI/4)return null;`
  (the only traffic that comes to this point is out of the two-way road this one runs straight on into, and it goes off down the other half)
- **Proof:** on a copy (gal/patched/junctionControls.ts), all 199 places: 612 of 42,025 lines go, each with nobody to give way to; no other line goes, comes or moves. tests/unit/splitJunctions.test.ts passes on the copy; two new tests are in gal/patched/split.test.ts (the island's one fails on the app as it is, and passes with the change).
- **How many:** 658 false lines in 154 of the 199 places (4 of them have a sign on the map and stay); the learner drives over 75 of them, in 57 places; with the change over 2 (Fraserburgh Broad Street, which has a sign on the map, and Middlesbrough Cargo Fleet Lane at (-841,-219), which comes another way). In all 413 scene files, the older centres included: 1,439 in 304.
- **Also (from reading, not seen):** src/actors/traffic.ts:386 uses the same list, so other cars slow or stop there for nobody. The examiner does not mark the learner for it (src/assessment/mockTest.ts:104 takes STOP lines only), and no sign is put up (src/world/signage.ts:251).
- **Clearest:** gal/faults/Y-false-give-way-lines.jpg (before left, after right: Dorchester, Taunton, Worcester, Skipton, Llantrisant, Swansea); gal/extra/barrow-in-furness-1-join.jpg; at Chilwell (491,185) the line runs 22 m down the middle of Nottingham Road, gal/extra/nottingham-chilwell-1-line.jpg.

## U. Parked cars stand in the walls of houses. CERTAIN
- **What you see:** half a car comes out of a wall or a porch.
- **Where:** src/world/frontGardens.ts:106-109. The test before a drive is laid looks at one point only (`free(at((s0+s1)/2,edge(...)-1))`, one metre in from the pavement), and `parkOn` (:32-39) is given a test for hard ground and the way, not for buildings. A neighbour's porch, garage or side wing across the drive is not seen.
- **Fix:** ask `inBuilding` at several points along the drive (its middle and both sides, every metre from the pavement to the wall, leaving out the last half metre at the house itself), and leave out both the drive and its car when one is inside; or give `parkOn` a test that also asks `inBuilding(p,.1)` at the car's four corners.
- **How many:** 5,236 of 370,494 parked cars in 196 places (4,266 of them quite inside, so unseen); partly inside, so seen, within 30 m of the way: 178 in 95 places.
- **Clearest:** gal/extra/cardigan-1-carwall.jpg (a car's front out of a red wall), gal/extra/barra-1-carwall.jpg (a car half in a porch).

## V. Garden sheds and garages as tall as houses. CERTAIN
- **What you see:** a brick or metal box, 8 to 16 m high and a few metres wide, without a window, beside the street.
- **Where:** src/world/rightBuildings.ts:101: only buildings of use `residential` are doubted (`doubtful=buildings.filter(b=>b.use==='residential'&&...)`), so a shed (`utility`) keeps a height that was measured over the tree beside it.
- **Fix:** in rightBuildings, for `utility` under 60 m2 and one storey: height at most 3.2 m.
- **How many:** under 60 m2 and 8 m or taller: 212 in 86 places, 27 within 100 m of the way in 24; 5 m or taller within 60 m of the way: 322 in 139 places.
- **Clearest:** gal/extra/scunthorpe-1-shed.jpg (-10,224, 10.9 m, 11 m from the way); fraserburgh-1 (-36,-213, 13.6 m), gal/extra/fraserburgh-1-shed.jpg.

## T. Grass at the foot of the new shop doors. CERTAIN (small)
- **What you see:** the doors now stand back in their doorway, and the floor of that doorway is grass where no pavement reaches under the wall.
- **Where:** src/world/streetscapeMesh.ts:419-426 draws the doorway's back, glass, two sides and ceiling, but no floor.
- **Fix:** after :426: `b.detail.flat([P(d0,y0+.01),P(d1,y0+.01),P(d1,y0+.01,back),P(d0,y0+.01,back)],COLOURS.stone,[0,1,0]);` (not tried)
- **How many:** 19,697 of 55,566 doorways in 189 places; 4,490 within 30 m of the way in 153.
- **Clearest:** gal/after/whitby-1-homes.jpg, both sides (enlarged: gal/crops/doors2.jpg).

## X. The rock at the edge of the sea is open at its corners. CERTAIN (small)
- **What you see:** where the shore turns, the sloping slabs of rock do not meet: slivers and gaps, and a slab's bare end.
- **Where:** src/world/sea.ts:236 and on (`kind==='2'`): each edge's slope is drawn alone, square to its own edge, not mitred with its neighbour, and an edge that has no rock neighbour gets no end face.
- **Fix:** push the lower edge out along the mean of the two edges' normals at a shared corner; close open ends with a triangle.
- **How many:** 54 places by the sea; 237 such corners and ends within 60 m of the way, in 22 places.
- **Clearest:** gal/extra/lochgilphead-1-sea.jpg, gal/extra/penzance-1-sea.jpg.

## What is left of the first look's causes
- **A:** tools/centres/real/landmarks.py does not know mausoleums, and two castles are not in the map data as castles. Near the way: Fraserburgh, Saltoun Mausoleum (osm-1489254088, 13 m, a four-storey brick house); Swansea, the Norwegian Church (-404,-127, 22 m, a shop with its name on it); Rothesay Castle (osm-606822665, 9 m, a 30 m2 "shop" of three storeys in the moat; the castle itself is missing); Airdrie, New Wellwynd church (84 m); Bury, St Paul's (osm-449885436, 87 m); Heckmondwike, Upper Independent Chapel (osm-789763912, 91 m); Cobridge, Bethal Chapel (96 m); Barra, Kisimul Castle in the bay (osm-888484354 to 888484361, 190 m, red-brick houses).
- **B:** 173 homes of five storeys and more are left in 36 places (173 of 5+: 138 have the storeys on the map, 35 are measured). Barrow's AMTC, 33.6 m at (-777,354), is a measured height on a college building of use `civic`, which no rule doubts.
- **C:** 4,028 of 813,002 front paths and drives still touch a road, a pavement or hard ground, 241 of them within 40 m of the way. Looked at in the five places with most of them (Carmarthen, Ashford, Melton Mowbray, Monmouth, Bala): nothing to be seen from the car. Seen only in Campbeltown's shop street (gal/extra/campbeltown-1-shops.jpg).
- **F:** Cardigan, a roof corner out of a shop front at (-43,17); `partOverlaps` compares only buildings within 3 m of one another in height.
