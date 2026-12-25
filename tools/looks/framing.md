# The Camera at a Question: Before and After

All 411 routes, 6,577 questions, each on a phone held upright and on its side, worked out by `again.mjs`. The scenes are without the passing traffic, which the app adds. Better and worse are by one number for each picture (`badness`).

## Sixth Change: Signs' Backs, Plates, and Corners of Buildings

25 December 2026. Before: `b266f9e4`. The scenes are those of whole drives now (`frames.mjs --drive`): who is where when each question really comes. As written, someone set going early stood nearer than the app has them, and Uxbridge 2's pedestrian, hidden by the corner shop, was counted as seen.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 14 | 9 | 49 | 35 |
| car covered by a quarter or more | 0 | 0 | 0 | 0 |
| the one asked about covered (sign, post, person, car) | 1 | 0 | 1 | 1 |
| a sign or plate over a tenth of the one asked about | 5 | 1 | 18 | 8 |
| a building over a quarter of the one asked about | 9 | 1 | 10 | 2 |
| the one asked about half hidden or more | 0 | 0 | 2 | 0 |
| the one asked about cut or out of the picture | 0 | 0 | 0 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 6 | 6 | 10 | 11 |
| where the next would come from hidden or out | 3 | 2 | 7 | 6 |
| a quarter or more walls, roofs, fences near | 0 | 0 | 0 | 0 |
| four tenths or more houses within 25 m | 1 | 1 | 0 | 0 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 14 | 14 | 16 | 16 |
| a post over 4% of the picture | 36 | 36 | 91 | 91 |
| things before the car over an eighth of the picture | 10 | 10 | 8 | 7 |
| the same over a quarter | 1 | 1 | 2 | 2 |
| a tree over an eighth | 3 | 3 | 0 | 0 |
| the road the next comes along half hidden or more | 3 | 2 | 6 | 5 |
| the road turned into not in it | 16 | 16 | 108 | 107 |
| the learner's car under a tenth of the width upright, a twelfth on its side | 194 | 193 | 244 | 243 |
| the sign it waits at behind another | 1 | 1 | 0 | 0 |
| a post cut open by the near plane | 11 | 10 | 44 | 40 |
| the back of a light or a sign within 6 m of the camera | 0 | 0 | 0 | 0 |
| no sky line | 3 | 2 | 10 | 14 |
| road in the picture, mean | 15.8% | 15.8% | 29.0% | 28.9% |
| things before the car, mean | 0.6% | 0.6% | 0.3% | 0.3% |
| pictures with something left out | 1478 | 1595 | 1479 | 1635 |
| height of the one asked about, median px | 19 | 19 | 19 | 19 |
| working out, mean and 99th of 100 (ms) | 11.8, 91 | 11.4, 85 | 6.6, 44 | 6.4, 41 |
| the same camera |  | 6469 |  | 6456 |
| turned by up to 20 degrees, or only nearer or higher |  | 73 |  | 94 |
| turned by 21 to 60 |  | 24 |  | 17 |
| turned by more |  | 11 |  | 10 |
| better (by more than .15) |  | 35 |  | 60 |
| worse (by more than .15) |  | 7 |  | 10 |
| worse, or with a fault it had not |  | 8 |  | 17 |

- **The grey back of a sign** goes, with its post, as a light's back does: over the learner's car or the one asked about, within 6 m of the camera, or over 2% of the picture (`signageMesh.ts` `leaveOut`). Name plates and bus stop flags read from both sides and stay.
- **A sign or plate over a tenth of the one asked about**: 23 pictures before, 9 now. A car is looked at from end to end; before, only 1.4 m at its middle.
- **A building over a quarter of them**: 19 before, 3 now, Uxbridge 2 `test-centre-lights` mended since by the route (its pedestrian is 2 m further over). Left: Morden 2 `churston-mini` upright and Pembroke Dock 4 `laws-mini` on its side, where no camera shows all of the car.

## Fifth Change: Posts at the Lens, Signs' Backs, and the Camera on Its Way

25 December 2026. Before: `claude/realism` at `8aec06a0`.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 16 | 5 | 57 | 28 |
| car covered by a quarter or more | 1 | 0 | 0 | 0 |
| the one asked about covered (sign, post, person, car) | 0 | 0 | 1 | 2 |
| the one asked about half hidden or more | 0 | 0 | 1 | 1 |
| the one asked about cut or out of the picture | 0 | 0 | 0 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 9 | 10 | 8 | 8 |
| where the next would come from hidden or out | 1 | 1 | 7 | 7 |
| a quarter or more walls, roofs, fences near | 0 | 0 | 0 | 0 |
| four tenths or more houses within 25 m | 1 | 1 | 0 | 0 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 19 | 20 | 15 | 15 |
| a post over 4% of the picture | 34 | 34 | 81 | 80 |
| things before the car over an eighth of the picture | 8 | 7 | 13 | 11 |
| the same over a quarter | 1 | 1 | 1 | 1 |
| a tree over an eighth | 3 | 3 | 3 | 2 |
| the road the next comes along half hidden or more | 2 | 2 | 5 | 5 |
| the road turned into not in it | 16 | 16 | 107 | 110 |
| the learner's car under a tenth of the width upright, a twelfth on its side | 193 | 200 | 239 | 252 |
| the sign it waits at behind another | 3 | 3 | 0 | 0 |
| a post cut open by the near plane | 255 | 31 | 347 | 72 |
| the back of a traffic light within 6 m of the camera | 8 | 0 | 7 | 0 |
| no sky line | 2 | 3 | 8 | 10 |
| road in the picture, mean | 16.1% | 16.1% | 28.6% | 28.7% |
| things before the car, mean | 0.6% | 0.6% | 0.3% | 0.3% |
| pictures with something left out | 1113 | 1487 | 1035 | 1486 |
| height of the one asked about, median px | 19 | 19 | 18 | 18 |
| working out, mean and 99th of 100 (ms) | 11.7, 91 | 9.8, 71 | 6.6, 45 | 5.6, 38 |
| the same camera |  | 6441 |  | 6368 |
| turned by up to 20 degrees, or only nearer or higher |  | 96 |  | 163 |
| turned by 21 to 60 |  | 36 |  | 39 |
| turned by more |  | 4 |  | 7 |
| better (by more than .15) |  | 35 |  | 83 |
| worse (by more than .15) |  | 12 |  | 24 |
| worse, or with a fault it had not |  | 23 |  | 49 |

- **A lamp post, pole, tree or arm within 2.4 m of the camera** is left out, whatever it hides (Swindon 2, question 8). The posts still counted as cut open are sign posts and traffic lights, which are kept; most are below the picture.
- **The back of a traffic light** within 6 m of the camera, or over 2% of the picture, is left out with its pole (`signalLights.ts` `leaveOut`): only where the lamps of no head on the pole can be read from there (from behind, or from nearly above: Brentwood 1, question 11), never the one asked about.
- **The same light wherever it stands over the car** or the one asked about, however far from the camera; and what covers the car is looked for every quarter of a metre round it (Knaresborough 2, `york-road-lights`: a light's back over the boot, between two places looked at a metre apart). 17 more pictures have something left out for it; every camera is the same.
- **The GIVE WAY or STOP sign the car waits at** is to be seen past other signs (Swindon 2, question 5).
- **What covers the learner's car** is looked for to its very corners: a name plate over the back bumper went unnoticed (Morden 2 `hillcross-emerge`).
- **On the way to a question's picture and back** the camera stays this side of a wall (`roomBehind.ts` `way`). Worked out for 1,660 such moves on every eighth route: 453 frames with a wall between before, 114 now, about two at a time in the 49 moves that still have any.
- **Bay parking** (`roomBehind.ts` `clear`): clean at its own height; dragged down low it went into the buildings behind the bays. Of 5,208 views worked out in the practice car park, 152 had a wall between before, 3 now.

## Fourth Change: The Learner's Car Easy to Find

25 December 2026, `claude/realism` at `8d95a4ee`. This table is all of it: before the second change (`d0f85751`) and now, on the same streets.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 24 | 15 | 47 | 59 |
| car covered by a quarter or more | 0 | 1 | 0 | 0 |
| the one asked about covered (sign, post, person, car) | 33 | 1 | 38 | 2 |
| the one asked about half hidden or more | 0 | 0 | 1 | 1 |
| the one asked about cut or out of the picture | 0 | 0 | 0 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 21 | 9 | 46 | 9 |
| where the next would come from hidden or out | 6 | 3 | 4 | 7 |
| a quarter or more walls, roofs, fences near | 13 | 1 | 1 | 0 |
| four tenths or more houses within 25 m | 1 | 1 | 2 | 0 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 24 | 21 | 14 | 16 |
| a post over 4% of the picture | 216 | 33 | 259 | 83 |
| things before the car over an eighth of the picture | 121 | 8 | 44 | 11 |
| the same over a quarter | 19 | 1 | 11 | 1 |
| a tree over an eighth | 69 | 3 | 26 | 3 |
| the road the next comes along half hidden or more | 19 | 3 | 9 | 5 |
| the road turned into not in it | 9 | 16 | 458 | 104 |
| the learner's car under a tenth of the width upright, a twelfth on its side | 140 | 187 | 140 | 236 |
| no sky line | 0 | 3 | 5 | 11 |
| road in the picture, mean | 16.1% | 16.0% | 29.7% | 28.5% |
| things before the car, mean | 1.3% | 0.6% | 0.8% | 0.3% |
| pictures with something left out | 0 | 1113 | 0 | 1028 |
| height of the one asked about, median px | 18 | 19 | 19 | 18 |
| working out, mean and 99th of 100 (ms) | 10.4, 62 | 12.0, 85 | 5.9, 34 | 6.7, 47 |
| the same camera |  | 3849 |  | 4696 |
| turned by up to 20 degrees, or only nearer or higher |  | 2415 |  | 1573 |
| turned by 21 to 60 |  | 247 |  | 243 |
| turned by more |  | 66 |  | 65 |
| better (by more than .15) |  | 586 |  | 539 |
| worse (by more than .15) |  | 84 |  | 120 |
| worse, or with a fault it had not |  | 197 |  | 245 |

- **The learner's car** is to be a tenth of the picture's width upright and a twelfth on its side; less costs. On its side:

| | Before the second change | After it | After the third | Now |
| --- | ---: | ---: | ---: | ---: |
| Under a twelfth | 140 | 231 | 327 | 236 |
| Under three quarters of that | 31 | 74 | 166 | 16 |
| The road turned into not in it | 458 | 217 | 50 | 104 |

- The two pull against each other (`OWN_COST`, `INTO_COST_WIDE` in `framing.ts`): the third change alone showed the road more often, with the car a speck.
- **A place mapped as a wood where no wood is drawn** has a lawn's ground, not a brown floor (`trees.ts` `woodFloors`; Luton 1). That is 8,007 of the 14,197 mapped woods in the scenes; the rest keep theirs.

## Third Change: The Road Turned Into, and the Camera on the Move

25 December 2026. Before: the second change, on `claude/realism` at `48589847`.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 15 | 13 | 50 | 52 |
| car covered by a quarter or more | 1 | 1 | 0 | 0 |
| the one asked about covered (sign, post, person, car) | 1 | 1 | 2 | 2 |
| the one asked about half hidden or more | 0 | 0 | 1 | 1 |
| the one asked about cut or out of the picture | 0 | 0 | 0 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 9 | 8 | 7 | 8 |
| where the next would come from hidden or out | 4 | 3 | 2 | 3 |
| a quarter or more walls, roofs, fences near | 1 | 1 | 0 | 0 |
| four tenths or more houses within 25 m | 1 | 1 | 0 | 0 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 21 | 21 | 16 | 16 |
| a post over 4% of the picture | 33 | 33 | 83 | 83 |
| things before the car over an eighth of the picture | 13 | 9 | 6 | 8 |
| the same over a quarter | 0 | 1 | 0 | 1 |
| a tree over an eighth | 4 | 4 | 0 | 2 |
| the road the next comes along half hidden or more | 4 | 3 | 5 | 5 |
| the road turned into not in it | 12 | 12 | 217 | 50 |
| no sky line | 3 | 3 | 3 | 10 |
| road in the picture, mean | 16.0% | 16.0% | 29.0% | 28.3% |
| things before the car, mean | 0.6% | 0.6% | 0.3% | 0.3% |
| pictures with something left out | 1116 | 1113 | 1000 | 1028 |
| height of the one asked about, median px | 19 | 19 | 19 | 18 |
| working out, mean and 99th of 100 (ms) | 9.4, 71 | 20.1, 151 | 4.9, 34 | 11.1, 82 |
| the same camera |  | 6513 |  | 6085 |
| turned by up to 20 degrees, or only nearer or higher |  | 42 |  | 321 |
| turned by 21 to 60 |  | 16 |  | 121 |
| turned by more |  | 6 |  | 50 |
| better (by more than .15) |  | 14 |  | 69 |
| worse (by more than .15) |  | 9 |  | 70 |
| worse, or with a fault it had not |  | 10 |  | 81 |

### What Changed

- **The road turned into, on a phone on its side**: missing from 50 pictures, from 217 (104 since the fourth change). No small turn of the camera could hold it with the car and the one asked about (they are 100 degrees apart in half a screen), so the camera may go 30 or 36 m back. The learner's car is smaller in those pictures.
- **Walls are paid for all the way to the car**, however far back the camera is; and the corner of a house or its roof over the car.
- **On the move** (`src/decision/roomBehind.ts`: free drive, lessons, the mock test, between questions): the camera draws in and rises where a building, a wall or a bus is behind the car, quickly, and goes out again slowly.

### On the Move, Counted

- `chase.mjs`, straight behind, every metre of all 411 routes (1,703 km), as the camera was: never inside a building or behind one. In a tree's crown 45 m, beside a post or plate about 160 m; those are left as they are.
- `chase.mjs --turned 90`, the view dragged to the side, 41 routes (170 km): inside or behind a building for 3,180 m as it was, 4 m now.
- `chase.cjs`, at the wheel at ten places (four mock tests, four free drives, two lessons), two minutes each but Pwllheli (71 s in eight short drives): 0 s inside or behind anything solid. In an earlier run at Brentwood, stood still, a bus waited behind: 89 s inside it as the camera was, 0 s now.

### Walls and Roofs Over a Third of the Picture

Upright 5 pictures and on its side 3, as before this change; 19 and 11 before the second one. Drawn and clear: Morden 2 `cannon-hill-lights`, Pontefract 1 and 2, Folkestone 1.

### Upright

A touch phone held upright is asked to be turned and the drive waits, so on a phone the pictures seen are the ones on its side. The upright ones are for a tall window without touch.

### Left

- **The car partly covered, on its side**: 52, from 50.

## Second Change: What Stands in the Picture

25 December 2026. Before: `claude/realism` at `af64549e`. Ten pairs of pictures: branch `claude/looks-framing-pictures-2`.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 25 | 15 | 47 | 49 |
| car covered by a quarter or more | 0 | 1 | 0 | 0 |
| the one asked about covered (sign, post, person, car) | 31 | 1 | 36 | 1 |
| the one asked about half hidden or more | 1 | 1 | 2 | 2 |
| the one asked about cut or out of the picture | 0 | 0 | 0 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 21 | 9 | 45 | 7 |
| where the next would come from hidden or out | 6 | 4 | 3 | 2 |
| a quarter or more walls, roofs, fences near | 14 | 1 | 1 | 0 |
| four tenths or more houses within 25 m | 1 | 1 | 2 | 0 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 25 | 21 | 15 | 16 |
| a post over 4% of the picture | 213 | 33 | 253 | 81 |
| things before the car over an eighth of the picture | 125 | 15 | 46 | 6 |
| the same over a quarter | 20 | 0 | 10 | 0 |
| a tree over an eighth | 71 | 4 | 24 | 0 |
| the road the next comes along half hidden or more | 20 | 4 | 9 | 5 |
| the road turned into not in it | 7 | 11 | 459 | 216 |
| no sky line | 0 | 4 | 5 | 3 |
| road in the picture, mean | 16.1% | 16.0% | 29.7% | 29.0% |
| things before the car, mean | 1.3% | 0.6% | 0.8% | 0.3% |
| pictures with something left out | 0 | 1112 | 0 | 981 |
| height of the one asked about, median px | 18 | 19 | 19 | 19 |
| working out, mean and 99th of 100 (ms) | 8.2, 48 | 9.6, 71 | 4.7, 27 | 5.0, 34 |
| the same camera |  | 3881 |  | 4883 |
| turned by up to 20 degrees, or only nearer or higher |  | 2382 |  | 1483 |
| turned by 21 to 60 |  | 257 |  | 184 |
| turned by more |  | 57 |  | 27 |
| better (by more than .15) |  | 585 |  | 517 |
| worse (by more than .15) |  | 83 |  | 95 |
| worse, or with a fault it had not |  | 108 |  | 110 |

"Things before the car": nearer the camera than the learner's car and neither road nor traffic, as a share of the picture outside the panel.

### What Changed

- **The camera moves first** (`src/decision/framing.ts`): walls and houses nearer than the car cost more, it may go 25 m back, and it draws closer for someone under about 12 pixels high.
- **Then some things are left out** (`leaveOut`, `src/world/leaveOut.ts`): trees, lamp posts, telegraph poles and people of the crowd that stand before the car, the one asked about or the road the next one comes along, or that take much of the picture. Only while the picture stands still for a question; they are drawn again in the same frame the drive goes on. Nothing is left out while the car moves. A few numbers are written to the graphics card at each change, and nothing more is drawn. Signs, lights, buildings, walls and traffic are never left out.
- **What the camera did not know of**: flat roofs (it looked down through them to the ground: Blyth 1), the clumps of a wood, containers in yards.

### Looked At

The questions worse by more than .15 (178 by the last table), most of them drawn one build earlier with the same camera; and the 16 places named beforehand.

### Left

- **The road turned into, on a phone on its side**: out of 216 pictures, from 459.
- **The car partly covered, on its side**: 49, from 47: name plates, signs and vehicles, which are never left out.
- **Upright, 15 pictures** still have things before the car over an eighth of the picture; none over a quarter.
- **Under 12 pixels high**: 16 pictures, from 66.

## First Change

25 December 2026. Before: `claude/realism` at `38d0927`. Ten pairs of pictures: branch `claude/looks-framing-pictures`.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 247 | 29 | 346 | 60 |
| car covered by a quarter or more | 53 | 0 | 65 | 2 |
| the one asked about covered (sign, post, person, car) | 182 | 29 | 212 | 32 |
| the one asked about half hidden or more | 21 | 1 | 18 | 2 |
| the one asked about cut or out of the picture | 0 | 0 | 1 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 26 | 22 | 37 | 43 |
| where the next would come from hidden or out | 57 | 3 | 205 | 5 |
| a quarter or more walls, roofs, fences near | 47 | 7 | 12 | 1 |
| four tenths or more houses within 25 m | 16 | 2 | 7 | 1 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 103 | 21 | 97 | 19 |
| a post over 4% of the picture | 323 | 207 | 341 | 256 |
| the road turned into not in it | 10 | 6 | 273 | 425 |
| no sky line | 1 | 0 | 3 | 4 |
| road in the picture, mean | 16.6% | 16.1% | 30.1% | 29.3% |
| height of the one asked about, median px | 18 | 18 | 19 | 19 |
| working out, mean and 99th of 100 (ms) | 6.2, 30 | 7.2, 34 | 3.7, 20 | 4.2, 26 |
| the same camera |  | 3410 |  | 3758 |
| turned by up to 20 degrees, or only nearer or higher |  | 2789 |  | 2321 |
| turned by 21 to 60 |  | 305 |  | 398 |
| turned by more |  | 73 |  | 100 |
| better (by more than .15) |  | 1352 |  | 1383 |
| worse (by more than .15) |  | 61 |  | 102 |
| worse, or with a fault it had not |  | 107 |  | 338 |

"Worse, or with a fault it had not" is mostly the road turned into, below.

### What Changed

- **Name plates** (`src/world/signage.ts`), at every place at once: 4.5 m further from the corner where there is room, at the back of the pavement or at its kerb. They stood right beside the car waiting at the line.
- **The camera** (`src/decision/framing.ts`): the price of something over the car, or over the one asked about, goes by how much it covers; walls, houses, hedges, bare grass and vehicles that fill the picture cost by their share of it. It may turn a little aside to leave a post out, and go right round the car where nothing nearer will do.
- **At a roundabout's line with nobody in the question** the picture shows the right (`runner.ts` `focus`; East Kilbride 1). A car waited for that turns off before the learner is the one asked about (Pontefract 2).
- **"Which lane, which signal"** has its picture fitted too, and shows whoever is coming (West Wickham 2).

### Looked At

Every question worse by more than .15 (163 pictures), and 60 others at random, 12 of them at night; the ones at random on a phone on its side only. The worse ones were drawn just before the last small changes to the camera, or just after.

### How Long It Takes

Every tenth route, one at a time on the same machine (not a phone): half the questions take under 3 ms, as before, and the slowest of 658 takes 14 ms more than it did.

### Left

- **The road turned into is out of the picture more often on a phone on its side** (273 to 425). The free part is half as wide as the screen, and it cannot hold both: where the next car would come from, hidden or out in 205 before and 5 now, was put first.
- **Blyth 1 `union-left`, upright:** a wall and the corner house still fill nearly half; the street is narrow.
- **A post over the car or beside it** where every other place is worse: Bletchley 2 `church-green-emerge`; over part of the grey car in the lane question at West Wickham 2.
- **Under 12 pixels high:** 65 pictures, far off as the routes have them.
