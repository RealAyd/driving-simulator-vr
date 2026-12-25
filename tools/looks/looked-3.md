# Looked at: Fifty Routes (looks-3)

25 December 2026, on `claude/realism` at `da2b7a8`, merged with `d26245f9` and `cd6c0056` after. Every sheet opened. 803 questions: 641 right at once, 111 mended in the route or its parked cars, 51 left (the causes below, C1 to C8, or known already).

Blyth, Brodick and Huntly are held routes: `questions.cjs` waits 300 s for one and fails. Their pictures came from a build with them unlisted, not committed. `decisionDrive.centre` passes them over too; `decisionDrive.alone` drives them, and they pass.

![Before and after](examples-3.jpg)

## Causes in the code

| | Cause | Places |
| --- | --- | --- |
| C1 | No give way line where the car waits at the end of a road. Likely `junctionMouths` (`src/world/junctionControls.ts`): a crossroads, or a road whose end is a short piece | Brentwood 1 `king-edward-emerge` p(575.2,-460.9); Brentwood 2 `eagle-way-crossroads` p(72.3,1024); Norris Green 1 `townsend-crossroads` p(6.5,181.6); Norris Green 2 `townsend-crossroads` p(-63.6,-301.7), `lorenzo-loop` p(357.2,248.4) |
| C2 | The car 5.2 m short of its line, where a one-way road comes in at a slant. Likely `roomToPass` or `behind` (`src/decision/stopLines.ts`): the car is not square to the line | Belvedere 1 `leave-test-centre` p(427.9,271); Belvedere 2 `leave-test-centre` p(-87.1,-154) |
| C3 | A street name plate stands across the learner's car, or the one asked about. `src/decision/framing.ts`: a plate over the car costs .6 for each point, less than turning the camera on. The worst: Stirling 1 question 5 | Brentwood 2 `kavanaghs-emerge`; Brentwood 4 `warley-hill-emerge`, `warley-road-emerge`; Chesterfield 1 `tapton-emerge`; Darlington 1 `yarm-right`; Girvan 1 `old-street-left`; Heckmondwike 1 `church-lane-left`; Larne 1 `cairncastle-left`; Merthyr 1 `merthyr-left`; Stirling 1 `randolph-left`; Brodick 1 `glencloy-left-return` |
| C4 | The wrong lane of two or three at a line, or between two. Likely the lane taken on a one-way road (`src/test/routePath.ts`) | Ahead from the right-hand lane: Brentwood 3 `queens-roundabout` p(11,3.7), Darlington 1 `mcmullen-roundabout` p(-194,-333.2). First exit from the middle lane: Chesterfield 1 `sheffield-roundabout` p(333.6,-207.1), Swindon 1 `tewkesbury-cross` p(-82.8,881.1). Right from the left lane: Ashford 1 `station-lights` p(422.5,539.6). One triangle for two lanes: Bishopbriggs 1 `cadder-roundabout` |
| C5 | A wall, or grass over a garden wall, fills half of the picture; the one asked about half behind a house. `framing.ts`: nothing is taken off for how much of the picture a building fills | Belvedere 2 `centre-left` p(27.5,-129); Brentwood 4 `junction-road-left` p(222.2,-477.1); Blyth 1 `union-left` p(169.3,-60.4) |
| C6 | Markings drawn over one another. `src/world/buildWorld.ts` paints each road's own without looking at the next | Abergavenny 1 `monmouth-left` p(11.9,71.2), two give way lines; Carmarthen 1 `bronwydd-roundabout` p(427.9,-584.4), triangles; Newton Abbot 1 `station-zebra` p(-180.8,-62.4), a grey strip over the zig-zags |
| C7 | A car of the traffic 1.5 m inside a parked one. Likely `src/actors/traffic.ts`: it does not go out round one parked just past a bend | Larne 1 `antiville-pedestrian` p(-77.4,-261) |
| C8 | Two wooden sheds on a traffic island. The map's small buildings, drawn as garden sheds | West Didsbury 1 `princess-lights-west` p(-290.4,179.2) |

The front L plate and the front of the roof box are mirror-written in every moving-off question (FINDINGS 1, `src/cockpit/lPlates.ts`): still so, and left, as the learner's car is not to be changed.

Mended in the code, with a test: the picture was taken from inside a bus standing behind the car (Ludlow 1 `sheet-roundabout`; a bus over much of it at Swindon 1 `hillmead-roundabout`, Skipton 1 `eller-lane-roundabout`). Buses are now as tall for the camera as they are drawn, and the camera does not stand in a vehicle.

## What was mended in the routes, by cause

- **Someone on foot asked about too far off (50 to 81 m), or before they are on the road,** where the answer says they are crossing or stepping off the kerb. Asked about 24 m before the stop now, with them on the road: 40 questions. The other lists will have the same: the drafts all put the question 34 to 42 m before the stop.
- **Pushed out by a parked car a few metres off** at a line, at a pull-up or stopped for someone crossing: that car is taken away (`src/decision/kerbClear.ts` names them).
- **Words:** a car of the wrong colour, from the wrong side, a right signal for an exit straight ahead, "was coming ... was close".

## Left by the checks

The same on the routes before this work, and not mended here:

- **Directions** (`word_checks.mjs --full`): Huntly 1 `depot-pedestrian`, "Follow the road ahead" 4 m before the road bends 60° right at its end; Letchworth 1 `hillshott-mini`, said before the mini-roundabout ahead of the one asked about; Ludlow 1 `sheet-roundabout`, 2.6 s before the question (was 2.3; no room for more). Norris Green 1 and 2 `townsend-crossroads` and Belvedere 2 `leave-test-centre`: the checker reads the bend, the signal is right.
- **Kerb** (`car_line.mjs`): Birmingham Kingstanding 4 `college-roundabout`, .4 m over for 4 m at p(357.4,458).
- **Closer than 300 m** (`check_route.mjs`): Belvedere 2 (6 and 7), Brentwood 1 (six pairs, and 12 scenarios), Greenock 1 (1 and 2, 3 and 4), Letchworth 1 (2 and 3), Norris Green 1 (6 and 7). Known junctions too few: Blyth 1, Cambridge Brookmount 1. Greenock 1: 37% on confirmed roads.

## Route by route

The numbers are the questions on the route's sheets.

| Route | Questions | Right | Mended | Left |
| --- | --- | --- | --- | --- |
| aberdeen-north-1 | 16 | 13 | 3: asked nearer. 15, 16: waits at the mouth, not 20 m before it |  |
| belvedere-london-1 | 16 | 14 |  | 1, 2: 5.2 m short of the line (C2) |
| belvedere-london-2 | 16 | 12 | 15: asked with the pedestrian on the road | 1, 2: 5.2 m short of the line (C2). 15, 16: half the picture is grass, over a garden wall (C5) |
| birmingham-kingstanding-2 | 15 | 15 |  |  |
| birmingham-kingstanding-3 | 15 | 13 | 7: asked nearer. 15: the car on its own side at the mini-roundabout, not 1.2 m over |  |
| birmingham-kingstanding-4 | 16 | 13 | 2: the car that had gone by is white, not grey | 9, 10: kerb (known) |
| brentwood-1 | 25 | 21 | 4: words and picture agree that someone is crossing. 20: no "at 20 mph" at 25 | 24, 25: no give way line (C1) |
| brentwood-2 | 16 | 10 | 1: asked at the corner, before the turn, where the signal is still to be given and the person on the zebra is seen past the shop. 3: asked at the line, the red car in view. 4: the van is the blue one | 3, 4: name plate over the car (C3). 12, 13: no give way line (C1). 14: the black car 9 pixels high |
| brentwood-3 | 16 | 14 |  | 13, 14: right-hand of two lanes, going ahead (C4) |
| brentwood-4 | 16 | 12 |  | 1, 2, 13: name plate over the car (C3). 16: a wall fills half (C5) |
| cambridge-brookmount-court-1 | 16 | 12 | 3, 11: asked with the pedestrian on the road, and nearer. 15, 16: on its own side at the line |  |
| chesterfield-1 | 16 | 12 | 6: the second question at the Highfield Lane crossing never came; it comes | 3, 4: middle of three lanes for the first exit (C4). 14: name plate over the car (C3) |
| chesterfield-2 | 16 | 12 | 3: asked at the line, the blue car in view. 5: asked with the pedestrian on the crossing. 9, 10: on its own side at the line |  |
| coventry-1 | 16 | 12 | 1, 9: asked nearer. 13: "the end of Bayton Road, at the edge of Bayton Road" reworded. 15: the second exit is straight ahead: no right signal asked |  |
| greenock-1 | 16 | 13 | 5, 9, 15: "the car was coming ... was close" put right |  |
| huddersfield-1 | 15 | 11 | 4 to 6: stopped at the kerb, not 1.5 m out | 11: stop line (known) |
| huddersfield-2 | 15 | 15 |  |  |
| letchworth-1 | 16 | 15 | 3: asked with the pedestrian on the crossing |  |
| norris-green-liverpool-1 | 16 | 9 | 3, 13: asked 73 to 81 m off, now nearer. 5: asked with the pedestrian on the crossing. 15, 16: the blue car keeps its side | 11, 12: no give way line (C1) |
| norris-green-liverpool-2 | 16 | 11 | 15: asked with the pedestrian on the crossing | 1, 2: no give way line (C1). 13, 14: a roundabout the app does not know (known), no line (C1) |
| norwich-peachman-way-1 | 16 | 9 | 1, 7, 9, 11, 13, 15: asked 58 m off, now about 40. 8: not pushed over the middle by a parked car |  |
| rotherham-1 | 16 | 15 | 3: asked with the pedestrian at the kerb, and nearer |  |
| stevenage-1 | 16 | 16 |  |  |
| stevenage-2 | 16 | 11 | 3: asked with the pedestrian on the crossing. 8 to 10: stopped at the kerb, not 1.8 m out; the blue car not 3 m over. 15: on its own side |  |
| swindon-1 | 16 | 13 | 14: no bus over half the picture | 7, 8: "in the left lane", and in the middle of three (C4) |
| abergavenny-1 | 16 | 10 | 1, 2: on its own side at the line. 3, 7: asked with the pedestrian on the road, and nearer | 11, 12: two give way lines run into one another (C6) |
| ashford-kent-1 | 16 | 14 | 3: asked with the pedestrian on the crossing, and nearer | 2: left of two lanes, turning right (C4) |
| barnsley-1 | 16 | 14 | 3, 13: asked nearer, the pedestrian at the kerb |  |
| bishopbriggs-1 | 16 | 12 | 1, 13: asked nearer, the pedestrian on the road | 11, 12: one triangle for two lanes, the car between them (C4) |
| carmarthen-1 | 16 | 13 | 3, 15: asked with the pedestrian on the crossing | 13: triangles drawn over one another (C6) |
| darlington-1 | 16 | 11 | 7, 13: asked with the pedestrian on the road, and nearer | 1: name plate over the car (C3). 15, 16: right-hand of two lanes, going ahead (C4) |
| dunfermline-vine-1 | 16 | 15 | 11: asked with the pedestrian on the crossing |  |
| exeter-1 | 16 | 15 | 11: asked nearer, the pedestrian at the kerb |  |
| girvan-1 | 16 | 13 | 9, 11: asked nearer, the pedestrian at the kerb | 13: the blue car behind two name plates (C3) |
| heckmondwike-1 | 16 | 12 | 3, 7: asked with the pedestrian on the road, and nearer. 4: not 1.2 m over the middle between parked cars | 5: name plate over the car (C3) |
| isle-of-skye-portree-1 | 16 | 14 | 3, 7: asked nearer |  |
| larne-1 | 16 | 7 | 1, 5, 13: asked nearer, the pedestrian on the road. 7 to 10: pulled up on a school's zig-zags; now 17 m before them. 14: not 1.6 m over the middle | 11: name plate over the car (C3). 13: a car of the traffic drives through a parked one (C7) |
| ludlow-1 | 16 | 10 | 3, 9, 13: asked nearer, the pedestrian on the road. 10: on its own side. 15, 16: the picture was taken inside a bus |  |
| merthyr-tydfil-1 | 16 | 13 | 7, 11: asked nearer, the pedestrian on the road | 1: name plate over the car (C3) |
| newton-abbot-1 | 16 | 11 | 3, 7: asked nearer. 1, 8: not pushed over the middle by a parked car | 4: a grey strip lies over the zig-zags (C6) |
| penzance-1 | 16 | 14 | 1: asked with the pedestrian on the crossing. 3: the white car comes from ahead, turning right, not from the right |  |
| poole-1 | 14 | 13 | 3: asked nearer |  |
| skipton-1 | 16 | 13 | 7, 15: asked 60 m off, now nearer. 12: a bus's mirror in the corner | 7: SCHOOL KEEP CLEAR mirrored (mended on looks-q1) |
| stirling-1 | 16 | 13 | 1: the white car comes from ahead, turning right, not from the right | 5, 6: name plate over the car (C3) |
| ullapool-1 | 16 | 14 | 13: the pedestrian was hidden by a parked car, 50 m off. 14: not 1.5 m over the middle |  |
| west-didsbury-manchester-1 | 16 | 11 | 3, 11: asked nearer, the pedestrian on the road | 4: SCHOOL KEEP CLEAR mirrored (mended on looks-q1). 15, 16: wooden sheds on the traffic island (C8) |
| yeovil-1 | 16 | 15 | 11: asked with the pedestrian on the crossing |  |
| blyth-1 | 16 | 13 | 1, 11: asked nearer, the pedestrian on the road | 13: the black car half behind the corner house (C5) |
| brodick-isle-of-arran-1 | 16 | 15 |  | 7: name plate over the car (C3) |
| huntly-1 | 16 | 13 | 9, 15: asked nearer. 15, 16: the pedestrian not behind a parked car, the car not 1.5 m over the middle. 9: on its own side |  |
