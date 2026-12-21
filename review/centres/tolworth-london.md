# Tolworth (London) (tolworth-london)
Routes: tolworth-london-1 tolworth-london-2 tolworth-london-3 tolworth-london-4
COUNTS: OK=19 Minor=1 Wrong=12

Method: route files read in full; every pause, instruction point and hazard path checked against the scene's road
geometry (public/scenes/tolworth-route-N.json.gz: centrelines, one-way flags, OSM maxspeed, signals, crossings), with
the runtime owner rules (src/decision/ownerRules.ts) in mind. Scene coordinates: x east, z south (more negative z is
further north). No em dashes found in any tolworth route file.

## tolworth-london-1
Route-level: follows its evidence roads (Ewell Road, Raeburn Avenue, Alexandra Drive, Hollyfield Road, Douglas Road; routeEvidence 0.97, 5 known). Speed states (20 mph Ewell Road, Raeburn Avenue near Alexandra Drive, Douglas Road) match the scene. Ends in Sage Yard.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out of Douglas Road on to Ewell Road; orange car from the east in the near (westbound) lane; Broomfield Road really opposite (scene broomfield-road-5405597 at -238,206). |
| 2 | ewell-toucan | OK | Signal crossing signals-1 (-3,316) on Ewell Road between King Charles' Road and Red Lion Road; pedestrian from the left; 20 mph matches the scene. |
| 3 | raeburn-mini | OK | Mini-roundabout arms: Ewell Road W (car), Raeburn Avenue N (first left), Warren Drive North E, Ewell Road S (one-way in); black car from S going ahead into Raeburn Avenue has priority. |
| 4 | raeburn-pull-up | OK | Stop (584.9,157) 68 m short of the Elgar Avenue crossroads, no side road near. |
| 5 | raeburn-move-off | OK | Cyclist from behind, wait then go; owner rule supplies the full all-round check. |
| 6 | alexandra-turn | Wrong | "Take the next road on the left" is said at (525.3,-349.6), 7 m before Edith Gardens (scene edith-gardens-52380979 joins Raeburn Avenue at 525.05,-356.89, going west, on the left); Alexandra Drive is the second road on the left (tolworthRoute1.ts:395-396). |
| 7 | hollyfield-emerge | OK | Left on to Ewell Road, blue car down Ewell Road from Surbiton (from the right) into the lane joined; lights beyond held green. |
| 8 | centre-right | OK | No road on the right between the instruction point and Douglas Road; Sage Yard is on the right (west) of southbound Douglas Road; grey car oncoming up Douglas Road has priority. |

## tolworth-london-2
Route-level: follows its evidence roads (routeEvidence 0.97, 5 known); speed states (20 mph) match the scene; roundabout exits counted correctly (Kingsdowne entry at the east point, first exit clockwise is Upper Brighton Road south). Ends in Sage Yard.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Left on to Ewell Road; orange car from the east in the lane joined; Broomfield Road opposite. |
| 2 | kingsdowne-roundabout | OK | Ring (691092058/059) clockwise; from Kingsdowne Road the first exit is Upper Brighton Road south (then Langley Avenue, Upper Brighton Road north, Langley Road); black car comes round from the right. |
| 3 | brighton-crossing | OK | Signal crossing signals-1 (-251,-111) on Upper Brighton Road; pedestrian from the left (east) of the southbound car; 20 mph matches. |
| 4 | thornhill-pull-up | OK | Stop 40 m past Malvern Road (on the left), clear of it; no side road at the stop. |
| 5 | thornhill-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 6 | red-lion-mini | OK | Three-arm mini: from Thornhill Road the left is Red Lion Road NE; green car from Red Lion Road SW (the right) going ahead has priority. |
| 7 | red-lion-zebra | OK | Zebra-1517525640 at School Lane's end; pedestrian steps on from the car's (west) side. |
| 8 | ewell-zebra | Minor | Zebra correct (pedestrian from the car's side), but the instruction "Follow the road ahead, please." (tolworthRoute2.ts:534) is the last direction before the car turns left into Douglas Road 16 m past the zebra (Douglas Road mouth at 290,-223; zebra at 306,-215): an examiner would give the left turn here. |

## tolworth-london-3
Route-level: evidence roads followed (routeEvidence 0.97, 4 known). Every "at 30 mph" state line is on a road the scene maps as 20 mph (OSM maxspeed), unlike routes 1 and 2. The drive ends at (30,60) on Douglas Road, about 45 m south of the Sage Yard mouth (38,15), not in the test centre (through, tolworthRoute3.ts:60). ROUTES.md still opens "Two ... practice routes".
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | As route 2's (shared way out, allowed). |
| 2 | king-charles-emerge | Wrong | State "Approaching the end of Hollyfield Road at 30 mph" (tolworthRoute3.ts:157) on a 20 mph road (hollyfield-road-5405596, OSM maxspeed 20). Also Minor: the actor is "red car" #b91c1c (line 65, the learner's colour, ROUTE_FORMAT rule 10) while every message calls it "the blue car" (lines 183-205). Junction geometry and priority otherwise right. |
| 3 | king-charles-pull-up | Wrong | Stop (33.4,-625) is 5 m short of Britannia Road's mouth on the left (britannia-road-20922638 joins King Charles' Road at 33.3,-629.8): stopping within 10 m of a junction (Highway Code rule 243), while the explain says "clear of the junction" (tolworthRoute3.ts:223). Also "at 30 mph" on a 20 mph road (line 222). |
| 4 | king-charles-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 5 | berrylands-emerge | OK | Left on to Ewell Road; blue car down Ewell Road from the north (the right) into the lane joined. |
| 6 | ewell-crossing | Wrong | State "Approaching the crossing at 30 mph" (line 396) on 20 mph Ewell Road (ewell-road-833813160). Also Minor: `where` "south of Browns Road" (line 386) is wrong: Browns Road meets Ewell Road at z -460, 210 m SOUTH of the crossing (signals-9 at -319,-670); the crossing is at Oak Hill Crescent. Pedestrian from the far kerb into the car's lane is right. |
| 7 | ditton-lights | Wrong | "At the traffic lights, turn left, please." with a required left signal (lines 454-455, minor fault for no signal) for what is the main road ahead: approach on ewell-road-1253799915 bears 128 deg, the exit to Tolworth (ewell-road-833451042) bears 119 deg; the only other exits are Ditton Road and Kingsdowne Road, both to the right. Routes 1 to 3 themselves treat Ewell Road through these lights as ahead. Should be "follow the road ahead", no signal. Also "at 30 mph" on a 20 mph road (line 463). |
| 8 | douglas-turn | Wrong | State "On Ewell Road at 30 mph." (line 528) on 20 mph Ewell Road (ewell-road-833813149; route 1 says 20 on the same stretch). Otherwise right: no road on the right before Douglas Road, white car oncoming has priority. |

## tolworth-london-4
Route-level: evidence share 0.54 and 3 known junctions (meets the 50% / 2-of-8 bar). "At 30 mph" state lines on 20 mph roads as in route 3. Ends at (30,60) on Douglas Road, 45 m south of the Sage Yard mouth, not in the test centre (tolworthRoute4.ts:55). Princes Avenue (way 20922617) is one-way in the scene; the hazard car is driven against it (HOW_WE_BUILT_IT.md says the planner "looped" it, consistent with that).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out of Sage Yard on to Douglas Road; orange car up Douglas Road from the south in the near lane. |
| 2 | thornhill-emerge | Wrong | State "Approaching the end of Douglas Road at 30 mph" (tolworthRoute4.ts:137) on 20 mph Douglas Road. Also Minor: hazard "red car" #b91c1c (line 60) is the learner's colour (ROUTE_FORMAT rule 10). Lanes and priority right. |
| 3 | red-lion-emerge | Wrong | State "Approaching the end of Fullers Avenue at 30 mph" (line 202) on 20 mph Fullers Avenue (fullers-avenue-19821714). Left on to Red Lion Road NE, blue car from the SW is right. |
| 4 | ravenswood-pull-up | Wrong | Stop (287.5,937.3) is 4 m short of Selbourne Avenue's junction (selbourne-avenue-20922622 joins Ravenswood Avenue at 289.3,941.1, on the right): stopping opposite / within 10 m of a junction (Highway Code rule 243), while the explain says "clear of the junction" (line 268). |
| 5 | ravenswood-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 6 | princes-emerge | Wrong | Princes Avenue here is one-way, 1 lane (princes-avenue-20922617, flow 556,648 to 700,805, i.e. south-east); PRINCES_CAR (tolworthRoute4Paths.ts:13) runs 672.7,788.4 to 616,746, against the one-way, and the messages teach "you cross the near lane ... join the far lane, its traffic comes ... from the left" (lines 400-424), which does not exist on a one-way road. Also Minor: actor is "white car" (line 64) but every message says "the red car". |
| 7 | broadway-crossing | Wrong | State "Approaching the crossing at 30 mph" (line 441) on 20 mph Tolworth Broadway. Crossing, lights and pedestrian otherwise right. |
| 8 | ewell-lights | Wrong | State "Approaching the Ewell Road lights at 30 mph" (line 508) on 20 mph Ewell Road. Otherwise right: ahead, no signal; Princes Avenue on the left, Elgar Avenue on the right, as the signal faults say. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- tolworth-london-1 / alexandra-turn: "Take the next road on the left" said 7 m before Edith Gardens (on the left), so Alexandra Drive is the second road on the left, src/decision/routes/tolworthRoute1.ts:395-396
- tolworth-london-3 / king-charles-emerge: "at 30 mph" on 20 mph Hollyfield Road, tolworthRoute3.ts:157 (plus red actor called "blue car", lines 65, 183-205)
- tolworth-london-3 / king-charles-pull-up: pull-up 5 m short of Britannia Road's mouth on the left (HC 243), tolworthRoute3.ts:223; "30 mph" on a 20 road, line 222
- tolworth-london-3 / ewell-crossing: "at 30 mph" on 20 mph Ewell Road, tolworthRoute3.ts:396 (plus "south of Browns Road" is wrong, line 386)
- tolworth-london-3 / ditton-lights: "turn left" with a required left signal where Ewell Road to Tolworth is straight ahead (9 deg) and the only other exits are to the right, tolworthRoute3.ts:454-455; "30 mph" on a 20 road, line 463
- tolworth-london-3 / douglas-turn: "at 30 mph" on 20 mph Ewell Road, tolworthRoute3.ts:528
- tolworth-london-4 / thornhill-emerge: "at 30 mph" on 20 mph Douglas Road, tolworthRoute4.ts:137
- tolworth-london-4 / red-lion-emerge: "at 30 mph" on 20 mph Fullers Avenue, tolworthRoute4.ts:202
- tolworth-london-4 / ravenswood-pull-up: pull-up 4 m short of the Selbourne Avenue junction (HC 243), tolworthRoute4.ts:268
- tolworth-london-4 / princes-emerge: hazard car drives against one-way Princes Avenue (way 20922617), and the near/far-lane teaching does not fit a one-way road, tolworthRoute4Paths.ts:13, tolworthRoute4.ts:400-424
- tolworth-london-4 / broadway-crossing: "at 30 mph" on 20 mph Tolworth Broadway, tolworthRoute4.ts:441
- tolworth-london-4 / ewell-lights: "at 30 mph" on 20 mph Ewell Road, tolworthRoute4.ts:508
## MINOR (one line each)
- tolworth-london-2 / ewell-zebra: last instruction "Follow the road ahead" though the car turns left into Douglas Road 16 m past the zebra, tolworthRoute2.ts:534
- tolworth-london-3 / king-charles-emerge: kc-car is red #b91c1c (learner's colour, rule 10) but the messages say "blue car", tolworthRoute3.ts:65, 183-205
- tolworth-london-3 / ewell-crossing: `where` "south of Browns Road" is wrong (Browns Road is 210 m south; the crossing is at Oak Hill Crescent), tolworthRoute3.ts:386
- tolworth-london-4 / thornhill-emerge: thorn-car is red #b91c1c, the learner's colour (rule 10), tolworthRoute4.ts:60
- tolworth-london-4 / princes-emerge: actor named "white car" but every message says "the red car", tolworthRoute4.ts:64, 403-424
- tolworth-london-3 and -4 (route-level): the drive ends on Douglas Road 45 m south of Sage Yard, not in the test centre (through ends at 30,60), tolworthRoute3.ts:60, tolworthRoute4.ts:55
- content/packs/tolworth-london/ROUTES.md:3 still says "Two ... practice routes" though there are four
