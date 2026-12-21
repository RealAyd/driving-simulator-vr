# Derby (Alvaston) (derby-alvaston)
Routes: derby-alvaston-1, derby-alvaston-2, derby-alvaston-3
COUNTS: OK=19 Minor=5 Wrong=0

Checked against the scenes `derby-alvaston-route-1/2/3` (road centrelines, ring segments, stop lines, crossings) and the
owner rules applied to every route (`src/decision/ownerRules.ts`: red-light stops, all-round move-off checks, the
pull-up "past / at the junction" choice removed for these three, as none is in `PULL_UP_JUNCTIONS`). No em dashes in
any learner-facing text. Raynesway Park roundabout topology (scene ring, clockwise): Belmore Way enters at the west node,
Raynesway north leaves at that node, Raynesway south leaves at the east node (where the Alvaston Bypass enters), Belmore
Way out leaves at the south node. So from Belmore Way: Raynesway north 1st, Raynesway south 2nd; from the bypass:
Raynesway south 1st, Belmore Way 2nd. Raynesway Island (clockwise): from Raynesway, Shardlow Road 1st, London Road 2nd
(the Shardlow Road arm between them is an entry only).

## derby-alvaston-1
Route-level: Follows its evidence roads (Belmore Way, Raynesway, Shardlow Road, Boulton Lane, Crayford Road, Holbrook Road) via the `through` points. Stated speeds match the scene (Belmore Way, Raynesway Park ring, Shardlow Road and Nunsfield Drive 30; Boulton Lane and Holbrook Road unmapped, no speed stated).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads ENE out of the service road onto Belmore Way (NW-SE); right is SE; orange car comes NW in the near lane from the right, 27 m (about 3 s) from the mouth; signal right, look right, give way is correct. |
| 2 | raynesway-roundabout | OK | Second exit is Raynesway south (Raynesway north is exit 1 at the same node as the entry), positionally before 12 o'clock, so no signal on approach (HC 186) is right; black car comes S to N on the west side of the ring across the entry; stop 9.4 m from the ring node. |
| 3 | nunsfield-turn | OK | Heading SE on Shardlow Road; Nunsfield Drive is the first road on the right after instructAt (Elvaston Lane opposite, a crossroads, correctly named in the look-left fault); grey car oncoming. The wait is 11.5 m short of the node (moved back 3.7 m for clearance, HOW_WE_BUILT_IT section 5); worth a look on the picture. |
| 4 | nunsfield-emerge | OK | T-junction at (18.2,159.2); car heading WNW, left is SSW down Boulton Lane; blue car comes SSW from the right in the near lane; stop 9 m from the node. |
| 5 | brackens-mini | OK | From the NE arm, Crayford Road (SE) is the first exit / left, Brackens Lane (NW) on the right; green car Brackens Lane to Crayford Road passes north of the disc across the entry. |
| 6 | holbrook-pull-up | OK | (-152,763.6) on Holbrook Road: Tonbridge Drive (left) 55 m behind, Rainham Gardens (right) 33 m ahead; no parked cars. |
| 7 | holbrook-move-off | OK | Cyclist comes NE from behind on the car's right and passes; wait, then go after the all-round checks. |
| 8 | shardlow-crossing | OK | Stop line (168.4,-27.1) on the NW-bound carriageway, crossing 2.8 m on; pedestrian from the central island (car's right) to the left footway (4 m off the centreline at the clear moment); clear stage lights turn green once they reach it (runner.ts `redNow`). |

## derby-alvaston-2
Route-level: Follows its evidence roads (Raynesway, London Road, Coleman Street, Harvey Road, Shardlow Road). Harvey Road 40 and Raynesway 30 match the scene. Radford Street and Coleman Street have no mapped limit, yet the text states 30 mph on Radford Street at the pull-up (derbyAlvastonRoute2.ts:215) and 20 mph on the same way at the mini-roundabout (:323) and on Coleman Street (:389).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same mouth as route 1; white van comes SE from the dead end (left) into the far lane the car joins; look both ways, signal right, give way is right. |
| 2 | raynesway-island | OK | From Raynesway (entering at the east node, heading S), London Road is the 2nd exit at about 3 o'clock: right signal, right-hand lane, red then green; stop 5.5 m short of the stop line. |
| 3 | radford-pull-up | Minor | Stop (-224.3,16.6) is clear of Kiwi Drive (40 m ahead, right) as worded, but Thorndike Avenue joins on the LEFT 17.6 m ahead of the car's middle (node -233.2,31.8), so the front is about 12 m from its kerb line; the text never names it (derbyAlvastonRoute2.ts:206). Check the picture shows a clear 10 m (HC 243). |
| 4 | radford-move-off | OK | Grey car comes from behind on the right and passes; wait, then go. |
| 5 | radford-mini | Minor | Geometry right: from Radford Street (NNE arm) Benson Street (WNW) is the right turn; blue car Benson Street to Booth Street crosses north of the disc. But the state says 20 mph (derbyAlvastonRoute2.ts:323) on the same way the pull-up calls 30 mph (:215), scene unmapped; and the stop is 14.6 m from the mini's centre, about 5 m back from the give way line the state names. |
| 6 | coleman-lights | OK | Coleman Street meets only the eastbound Harvey Road carriageway; left on to it, stop 5.2 m before the stop line at (-593.5,532.2); "40 mph road" matches the scene. (20 mph stated for Coleman Street is unmapped, see route-level.) |
| 7 | harvey-crossing | Minor | Crossing and pedestrian direction right (from the left kerb, car heading ENE). But the clear moment (`when` (34.6,365.1), derbyAlvastonRoute2.ts:457) has the pedestrian still in the far lane, 2.3 m from the centreline of a 7.2 m road, walking on, while waiting is marked as undue hesitation (:499-500). HC 196 / 199: pedestrians still on a signal crossing are given way to; put the clear point on the footway as blue-peter-crossing does. |
| 8 | blue-peter-crossing | OK | Eastbound 3-lane Harvey Road (40); pedestrian from the central island (car's right) to the left footway (5.9 m off, past the 5.4 m half-width); "first exit" wording fits the real junction (the map's separate left slip to Shardlow Road). |

## derby-alvaston-3
Route-level: Follows its evidence roads (Belmore Way, Raynesway, Shardlow Road, the Alvaston Bypass) with only the Snelsmoor-Thulston link unnamed, as ROUTES.md says. Stated speeds match the scene (Raynesway and Shardlow Road 30 where stated, the bypass's last stretch into the roundabout 30). Docs only: ROUTES.md puts the pull-up "45 m past Petersham Drive" (ROUTES.md:273); the stop is 129 m past it (the instruction point is 47 m past). HOW_WE_BUILT_IT.md:179 still says the pull-up is on Elvaston Lane.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Cyclist close to the kerb comes NW from the right in the near lane; at the pause about 30 m (5 s at 6 m/s) from the mouth, at the edge of EXAMINER-RULES section 4's "too small" figure, so waiting is right. |
| 2 | raynesway-island | OK | From Raynesway, Shardlow Road is the 1st exit: signal left, left-hand lane, red then green; lane-right distractor message right. |
| 3 | shardlow-crossing | OK | Crossing node (-550,62.5) with stop lines 10 m either side (map data; Field Lane joins on the right at the stop line); pedestrian from the left kerb to the far kerb (path ends 2.8 m off a 3.2 m half-width). |
| 4 | shardlow-pull-up | Minor | Stop is legal (Petersham Drive, left, 129 m behind; Newborough Road joins on the RIGHT 16.8 m ahead of the car's middle, about 11 m from the front to its kerb line). But the approach state "just past Petersham Drive" (derbyAlvastonRoute3.ts:281) is said 95 m past it; Newborough Road is the nearer junction and goes unmentioned. |
| 5 | shardlow-move-off | OK | Silver car from behind (31 m back at the pause) passes on the right; wait, then go. |
| 6 | snelsmoor-roundabout | OK | Ring clockwise; from the Shardlow Road (NW) entry the link to Thulston Island is the 1st exit; black car from Snelsmoor Lane's entry passes in front of the entry and leaves by the same link; stop 6.2 m from the ring centreline. |
| 7 | thulston-roundabout | Minor | 1st exit from the link is the Alvaston Bypass north (correct); green car comes round from the B5010 across the entry. But the stop (789.5,972) (derbyAlvastonRoute3.ts:44, :459) is 15.6 m from the ring centreline (ring half-width 3.6 m), so the car's front is about 10 m short of the give way line the state names. (The green car's path also ends where it began, a U-turn round the island; harmless, out of view.) |
| 8 | raynesway-park-lights | OK | From the bypass (east node), Raynesway south is the 1st exit and Belmore Way the 2nd, positionally before 12 o'clock, so "no signal on the way in, then left" is right; stop 4.9 m before the stop line; pedestrian from the left kerb to past the far edge. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.
## MINOR (one line each)
- derby-alvaston-2 / radford-pull-up: Thorndike Avenue joins on the left about 12 m beyond the car's front; text names only Kiwi Drive (40 m, right). Check the 10 m clearance on the picture (derbyAlvastonRoute2.ts:206, :216).
- derby-alvaston-2 / radford-mini: "20 mph" (derbyAlvastonRoute2.ts:323) contradicts "30 mph" on the same Radford Street way (:215); scene has no limit. Stop about 5 m back from the give way line.
- derby-alvaston-2 / harvey-crossing: clear moment shows the pedestrian still in the far lane (derbyAlvastonRoute2.ts:457) while waiting is marked undue hesitation (:499-500); move the clear point onto the footway.
- derby-alvaston-3 / shardlow-pull-up: "just past Petersham Drive" (derbyAlvastonRoute3.ts:281) is 95 m past it; Newborough Road on the right, 17 m ahead, is the nearer junction.
- derby-alvaston-3 / thulston-roundabout: stop about 10 m short of the give way line (derbyAlvastonRoute3.ts:44, :459) while the state says "At the give way line".
- Route-level (docs only): ROUTES.md:273 "45 m past Petersham Drive" (stop is 129 m past); HOW_WE_BUILT_IT.md:179 still has the pull-up on Elvaston Lane; route 2's Coleman Street "20 mph" (derbyAlvastonRoute2.ts:389) is unmapped.
