# Birmingham (Kingstanding): scenario review

Scene checks: python on public/scenes/birmingham-kingstanding-route-{1..4}.json.gz (x east, z south). Bearings below are compass.

## birmingham-kingstanding-1: Birmingham (Kingstanding): Dyas Road and Warren Farm Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | Minor | Scenario right (white car from the north arm of Birdbrook Road, left turn south). `instruction` "drive out of the test centre, and at the end of the road turn left" skips the first turn: the way out (service-1349546738) meets Rodlington Avenue at (-446,-327) where the car turns left, 33 m before Birdbrook Road; "at the end of the road" reads as that first junction. Say "turn left out of the test centre, and at the end of the road turn left". |
| 2 | leave-test-centre / clear | OK | Fresh look right and look left, go. |
| 3 | dyas-crossing / approach | OK | Scene: signal crossing on Dyas Road (one-way eastbound carriageway) at (-135,-24.8) = `lights`; Dyas Road 30 mph matches "at 30 mph"; mirror, slow; no signal ahead. |
| 4 | dyas-crossing / line | OK | Pedestrian (-135.4,-28.6)->(-134.6,-21.2) crosses the car's lane from its left kerb on red; wait. |
| 5 | dyas-crossing / clear | OK | Check the crossing both ways, go on green. |
| 6 | warren-farm-mini / approach | OK | mini-228947: entry Warren Farm Road 253, 1st Cranbourne Road 347 (left), 2nd Warren Farm Road 073 (ahead), 3rd Dulwich Road 159 (right); car from the left-hand arm gives way to the car (it is on that driver's right); MSM, look right, go. |
| 7 | plumstead-turn / approach | OK | Crossroads at (452,101): Dulwich Road 264/076, Plumstead Road 342/159; right into Plumstead Road (south), endAt bearing 156; MSM, position. |
| 8 | plumstead-turn / centre | OK | Grey car oncoming from the east, going straight on: wait. |
| 9 | plumstead-turn / clear | OK | Look into Plumstead Road, go. |
| 10 | chingford-pull-up / approach | OK | Scene: no side road within 10 m of the stop and no bus stop within 60 m; "at 30 mph" matches Chingford Road 30. |
| 11 | chingford-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 12 | chingford-move-off / check | OK | Cyclist coming past: mirror and blind spot, wait. |
| 13 | chingford-move-off / clear | OK | Fresh blind spot, go. |
| 14 | warren-farm-lights / approach | Minor | Right turn and green correct; but the car's way (warren-farm-road-7931096) crosses Hawthorn Road's north-east-bound one-way (hawthorn-road-142383682, from the Kingstanding Road lights, i.e. from the car's right) at (-65,29) before merging with the black car's carriageway, and only `look-left` is required; `look-right` appears in just one accepted sequence. A check right before turning should be asked for too. |
| 15 | birdbrook-roundabout / approach | Minor | Exits checked on the ring (tertiary-8002296, clockwise): from the Dyas Road east entry, 1st Birdbrook Road south, 2nd Dyas Road west, 3rd Birdbrook Road north = endAt: "third exit", right signal correct. `where` calls it "the Birdbrook Road roundabout" while both `state`s and ROUTES.md call it "the Dyas Road roundabout". |
| 16 | birdbrook-roundabout / line | OK | Blue car from Birdbrook Road north comes round past the east entry (RING_CAR): give way. |
| 17 | birdbrook-roundabout / clear | OK | Fresh look right, go. |

Route vs evidence: OK, `through` follows ROUTES.md (Rodlington Avenue, Birdbrook Road, Dyas Road, Hawthorn Road, Warren Farm Road, Dulwich Road, Plumstead Road, Chingford Road); Dyas Road 30 mph and the other stated limits match the scene.
Counts: OK 14, Minor 3, Wrong 0

## birmingham-kingstanding-2: Birmingham (Kingstanding): Old Oscott Lane and Aldridge Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | Minor | MSM for the right turn fine. `instruction` "drive out of the test centre, and at the end of the road turn right" skips the left turn where the way out (service-1349546738) meets Rodlington Avenue at (409,-227), 33 m before Birdbrook Road (same as route 1). |
| 2 | leave-test-centre / line | OK | White car from the south (left), into the far lane the car joins; look left, give way; creep serious. |
| 3 | leave-test-centre / clear | OK | Look right (near lane) and fresh look left, go. |
| 4 | old-oscott-left / approach | Wrong | Scene: Birdbrook Road ends at (209,-507), where Old Oscott Lane (bearing 228) and Old Oscott Hill (bearing 048) run straight through; the car is emerging left from the end of Birdbrook Road, not turning off a main road. `instruction` "Take the next road on the left" should be "At the end of the road, turn left"; route 3 (challenge 2) treats the same junction as Birdbrook Road giving way to Old Oscott Hill. |
| 5 | old-oscott-left / line | Wrong | Same junction: accepted `['give-way']` and `['look-left','give-way']` never ask for a look right, though traffic coming down Old Oscott Hill (from the right, route 3's red car) has priority over the car emerging into the near lane. The pedestrian crossing the mouth (HC 170) part is right. |
| 6 | old-oscott-left / clear | Wrong | Accepted `['look-left','go']` lets the car pull out of a give way junction without looking right; there should be a required fresh look right (Junctions - observation). |
| 7 | old-oscott-roundabout / approach | Minor | Ring tertiary-8002317 (clockwise): from Old Oscott Lane north, 1st Dyas Road east, 2nd Old Oscott Lane south = ahead: "second exit", no signal correct. Names disagree: `where` "the Dyas Road roundabout", both `state`s "the Old Oscott Lane roundabout" (and route 1 uses "the Dyas Road roundabout" for the Birdbrook Road one). |
| 8 | old-oscott-roundabout / line | OK | Red car from Dyas Road west comes round past the entry to Dyas Road east: give way. |
| 9 | old-oscott-roundabout / clear | OK | Fresh look right, go. |
| 10 | aldridge-lights / approach | OK | Junction (-117,266): car from Old Oscott Lane (NE arm) heading 223, Aldridge Road 294 is the right turn; MSM, red. |
| 11 | aldridge-lights / line | OK | Wait at red. |
| 12 | aldridge-lights / clear | Minor | Crossroads with Beeches Road opposite (beeches-road-628150330 one-way into the junction): turning right on a full green you give way to oncoming traffic going ahead from Beeches Road, but `clear` accepts `['mirror-right','go']` with no look ahead/at oncoming traffic, and the explain says "the way was clear" without asking the learner to check it. |
| 13 | dyas-turn / approach | OK | Dyas Road is the first road on the right after instructAt (57 m); MSM, position optional. |
| 14 | dyas-turn / centre | OK | Grey car oncoming, turning left into Dyas Road: the right-turner gives way to it (HC 180). |
| 15 | dyas-turn / clear | OK | Look into Dyas Road, go. |
| 16 | dyas-pull-up / approach | OK | Scene: no side road within 10 m and no bus stop within 60 m of the stop; Dyas Road 30 mph matches. |
| 17 | dyas-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 18 | dyas-move-off / check | OK | Black car coming past: mirror and blind spot, wait. |
| 19 | dyas-move-off / clear | OK | Fresh blind spot, go. |
| 20 | rodlington-left / approach | OK | Rodlington Avenue is the first road on the left after instructAt (45 m); left-turner has priority over the oncoming right-turner (HC 180); look in, go. |

Route vs evidence: OK, `through` follows ROUTES.md (Rodlington Avenue, Birdbrook Road, Old Oscott Lane, Dyas Road roundabout, Aldridge Road, Dyas Road, back up Old Oscott Lane); all stated limits 30 mph match.
Counts: OK 14, Minor 3, Wrong 3

## birmingham-kingstanding-3: Birmingham (Kingstanding): Old Oscott Hill and Shady Lane
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | Minor | Same `instruction` wording as routes 1 and 2: "drive out of the test centre, and at the end of the road turn right" leaves out the left turn from the way out on to Rodlington Avenue, 33 m before Birdbrook Road. |
| 2 | leave-test-centre / line | OK | White car coming up Birdbrook Road from the left into the lane joined; look left, give way. |
| 3 | leave-test-centre / clear | OK | Look right and fresh look left, go. |
| 4 | old-oscott-emerge / approach | OK | Birdbrook Road ends at (-496,-303) on the straight Old Oscott Lane (229) / Old Oscott Hill (049) line, with the Oscott School Lane one-way loop opposite; right on to Old Oscott Hill (endAt NE); MSM. |
| 5 | old-oscott-emerge / line | OK | Red car coming down Old Oscott Hill from the right into Old Oscott Lane: look right, give way. |
| 6 | old-oscott-emerge / clear | OK | Fresh look right and look left (far lane), go. |
| 7 | kingstanding-emerge / approach | OK | Old Oscott Hill meets Kingstanding Road's northbound one-way carriageway (kingstanding-road-431515768, west side) at (122,-591); left turn north; MSM. |
| 8 | kingstanding-emerge / line | OK | Blue car coming north on that carriageway from the right; look right, give way. |
| 9 | kingstanding-emerge / clear | OK | Fresh look right, look left, go. |
| 10 | kingstanding-crossing / approach | OK | signals-12 crossing on the northbound carriageway at (88.7,-915.8); 30 mph matches; mirror, slow. |
| 11 | kingstanding-crossing / line | OK | Pedestrian (91.7,-916)->(83.6,-917.6) from the central reservation (east) into the car's lane; wait at red. |
| 12 | kingstanding-crossing / clear | OK | Check both ways, go on green. |
| 13 | shady-lights / approach | OK | signals-1 has Kings Road, Shady Lane and Wandsworth Road (as the message says); Shady Lane at bearing ~204 from the Kings Road approach (290) is a left turn; MSM, slow. |
| 14 | shady-lights / line | OK | Wait at red. |
| 15 | shady-lights / clear | OK | Look, go on green. |
| 16 | shady-pull-up / approach | OK | Stop 134 m past Dunedin Road (left), no other side road within 10 m and no bus stop nearby; "south-west of Dunedin Road" right; 30 mph matches. |
| 17 | shady-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 18 | shady-move-off / check | OK | Cyclist coming past; mirror and blind spot, wait. |
| 19 | shady-move-off / clear | OK | Fresh blind spot, go. |
| 20 | shady-mini / approach | OK | mini-305886: entry Shady Lane 069, 1st exit Oscott School Lane 160 (left, two-way here), then Shady Lane 257: left turn and left signal right; the black car at Oscott School Lane gives way to the car from its right. |

Route vs evidence: OK, `through` follows ROUTES.md (Rodlington Avenue, Birdbrook Road, Old Oscott Hill, Kingstanding Road, Kings Road, Shady Lane, Oscott School Lane, Birdbrook Road). (ROUTES.md row 1 says the white car comes "down" Birdbrook Road from the left; the route file says "up", which is right.)
Counts: OK 19, Minor 1, Wrong 0

## birmingham-kingstanding-4: Birmingham (Kingstanding): Warren Road and College Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | Minor | Scenario as route 1 and right; same `instruction` gap ("drive out of the test centre, and at the end of the road turn left" omits the left from the way out on to Rodlington Avenue, 33 m before Birdbrook Road). |
| 2 | leave-test-centre / clear | Minor | The road user is the `white car` (actor leave-car), but the hesitation message and `explain` say "The grey car had gone by". |
| 3 | dyas-pull-up / approach | OK | Scene: no side road within 10 m; nearest bus stop (Dyas Rd / Atlantic Rd) 30 m on and on the far side; "at 30 mph" matches Dyas Road 30. |
| 4 | dyas-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 5 | dyas-move-off / check | OK | Cyclist coming past; mirror and blind spot, wait. |
| 6 | dyas-move-off / clear | OK | Fresh blind spot, go. |
| 7 | warren-road-turn / approach | OK | The car turns into Warren Road's inbound one-way (warren-road-8003011) at (404,-35); the two ways passed on the right before it (94831009, 8105732) are its one-way exits (no entry), so "the next road on the right" is right; MSM, position. |
| 8 | warren-road-turn / centre | OK | Grey car oncoming along Hawthorn Road: wait. (Code comment says "white car"; not shown to users.) |
| 9 | warren-road-turn / clear | OK | Look into Warren Road, go. |
| 10 | college-roundabout / approach | OK | Ring (primary-431128306/305/69415949, clockwise): from Warren Road (north entry) the first exit is College Road east (college-road-851): left signal right. |
| 11 | college-roundabout / line | OK | Black car from College Road west passes the Warren Road entry: give way. |
| 12 | college-roundabout / clear | OK | Fresh look right, go. |
| 13 | perry-common-lights / approach | OK | Car on College Road one-way (bearing 050); Hawthorn Road leaves NW (left) at signals-5; MSM, slow for red; 30 mph matches. |
| 14 | perry-common-lights / line | OK | Wait at red. |
| 15 | perry-common-lights / clear | OK | Look, go on green. |
| 16 | hawthorn-crossing / approach | Minor | Crossing (signals-6, (344.4,-94)) and pedestrian from the far kerb into the car's lane check out, but `where` "Hawthorn Road, the signal crossing at Warren Farm Road" names the wrong road: the crossing is 75 m past Warren Road (bus stop "Hawthorn Rd / Warren Rd" beside it); Warren Farm Road is 370 m away at the Kingstanding Road lights. Same in the header comment and ROUTES.md row 7. |
| 17 | hawthorn-crossing / line | OK | Wait at red, pedestrian crossing. |
| 18 | hawthorn-crossing / clear | OK | Check both ways, go. |
| 19 | kingstanding-lights / approach | OK | Ahead, no signal; mirror, slow for red; signal distractors serious (misleading). |
| 20 | kingstanding-lights / line | Minor | The stop p(98.2,-349.3) is Hawthorn Road's first stop line, before the Warren Farm Road one-way joins (22 m on) and 75 m short of Kingstanding Road; the westbound carriageway has its own crossing/stop at (47.8,-380). `state` "Stopped at the stop line" of "the Kingstanding Road lights" and the `clear` check "Look both ways along Kingstanding Road" fit the second stop line, not this one. |
| 21 | kingstanding-lights / clear | OK | Look both ways, go on green (see 20 for where it is asked). |

Route vs evidence: OK, `through` follows ROUTES.md (Rodlington Avenue, Birdbrook Road, Dyas Road, Hawthorn Road, Warren Road, College Road, Perry Common Road lights, Hawthorn Road, Dyas Road); 30 mph states match the scene.
Counts: OK 17, Minor 4, Wrong 0
