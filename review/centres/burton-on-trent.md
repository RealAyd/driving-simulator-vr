# Burton on Trent: review of burton-on-trent-2 and burton-on-trent-3

Scenes checked: public/scenes/burton-on-trent-route-2.json.gz, burton-on-trent-route-3.json.gz (x east, z south;
bearings below are compass, north = -z).

## burton-on-trent-2: Burton on Trent: Clays Lane and Branston
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Scene loop unclassified-24486809 runs clockwise; from the centre's arm (51°) the exits are garden centre service (129°), Maple Way (220°), Wellington Park (331°): third exit right, signal right, past 12 o'clock correct. |
| 2 | leave-test-centre / line | OK | PARK_CYCLIST enters from Wellington Park (331°) and passes the centre's arm from the right; at the `when` point (394.5,-272.5) it is ~14 m from the line (408.3,-274.7) on the circle: give way right, dangerous for going fair. |
| 3 | leave-test-centre / clear | OK | Clear point (417.1,-251.2) is out on the garden centre service road (exit at 405,-257); "signal left after Maple Way" matches the exit order. |
| 4 | park-left / approach | OK | Wellington Park heads NW (315°) to the lights at (257,-404); wellington-road-728094970 leaves at 251°: a left. YARD_CAR comes from service-728094971 (the arm opposite) straight into Wellington Park's other lane: no conflict with a left turn, so waiting as the hesitation fault is right. |
| 5 | eighth-mini / approach | Minor | Left = first exit is right (entry eighth-avenue-24385097 heading south, loop clockwise, first exit east on eighth-avenue-24385094). But the scene has this junction as a ~17 m three-way one-way loop (763204256 / 24385095 / 763204211), not a mini-roundabout node (the scene's only mini-roundabout, mini-693051034, is at (-26.6,-351.3) further along Eighth Avenue); "mini-roundabout" in `instruction`, `title`, `state` unconfirmed: may be a small roundabout with an island. |
| 6 | eighth-mini / line | Minor | Holding back is the right answer, but `cut-in` (go) is `dangerous` with "puts you alongside them in the turn": the car is at a standing start ~13 m behind a cyclist doing 5 m/s already on the roundabout; serious (or minor) fits better; the claim of drawing alongside is overstated. |
| 7 | eighth-mini / clear | OK | Clear `when` (-98.2,-322.6) is ~40 m along Eighth Avenue; fresh look right before go right. |
| 8 | clays-pull-up / approach | OK | Stop (-21.9,91.3) is on Clays Lane ~35 m past Cotswold Road (mouth at -2,62) and well short of Bridgford Avenue (-112,186), ~35 m from the Cotswold Road bus stop; `where` correct. Clays Lane has no maxspeed in the scene; `state` "at 30 mph" is plausible but unconfirmed. |
| 9 | clays-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only. Source comment above `actors` says "the grey car goes out round it" (it is the blue car `pass-car`): code comment only. |
| 10 | clays-move-off / check | OK | PASS_CAR at (-13.1,75.6) is ~18 m behind at 9 m/s and passes ~3 m out to the right of the stop point: wait; dangerous for going fair; left signal serious fair. |
| 11 | clays-move-off / clear | OK | Clear `when` (-39.7,115.4) is ahead of the car; blind spot required (serious, the house level for every route). |
| 12 | main-street-right / approach | OK | Clays Lane heads SW (~211°) to its end at (-222,434); Main Street west (to -353,462, ~258°) is the right; Main Street 30 mph in the scene. |
| 13 | main-street-right / line | OK | MAIN_CAR comes from the east (left) heading west at (-200.9,431.7), ~20 m from the line, in the westbound lane being joined: give way; dangerous for going fair. |
| 14 | main-street-right / clear | OK | Car past to (-247.4,441.0), west along Main Street; look both ways again. |
| 15 | first-avenue-lights / approach | OK | Northbound carriageway wellington-road-628639497 (40 mph, one lane) at signals-0; First Avenue to the west (left), Ninth Avenue to the east (right): the signal messages name the right roads; no signal ahead. |
| 16 | first-avenue-lights / line | OK | Stop (-433,14.7) at the line (along 288.3), signal crossing on the northbound carriageway at along 290.0; pedestrian walks west from the central reserve (-425.7) to the left kerb (-437.3): in front of the car. |
| 17 | first-avenue-lights / clear | OK | Pedestrian at the far kerb; check crossing, go; hesitation minor. |
| 18 | park-right / approach | OK | Wellington Road heads ENE (64°), Wellington Park leaves at 135°: a right; 40 mph matches the scene; positioning left out by the owner's rule (ownerRules.ts noPositioning). |
| 19 | park-right / centre | OK | Crossing signal-514049762 on Wellington Park at along 179.2 (~11 m in); the pedestrian at the `when` point (267.4,-394.5) is at the centreline stepping into the car's (outbound) lane: give way to people crossing the road you turn into (HC rule 170, H2). |
| 20 | park-right / clear | OK | Pedestrian at (274.9,-399.9), past the car's lane; look again, go. |

Route vs evidence: OK, `through` follows ROUTES.md (centre, Wellington Park, Wellington Road south-west, Eighth Avenue, Clays Lane, Main Street, A5121/Wellington Road north, back by the crossroads); 66% on confirmed/likely roads, 4 of 8 at known junctions; 40 mph on Wellington Road and 30 on Main Street match the scene.
Counts: OK 18, Minor 2, Wrong 0

## burton-on-trent-3: Burton on Trent: Anglesey Road and Branston Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Same roundabout as route 2 (this scene shifted): from the centre's arm the exits are garden centre, Maple Way, Wellington Park: third exit, signal right. |
| 2 | leave-test-centre / line | OK | No actor, `safe:'go'`; look right required before go; creep and hesitation minor. |
| 3 | shobnall-roundabout / approach | OK | Loop (trunk-741288524/523/533/518, 8142161) runs clockwise; from the Wellington Road entry (1008776117, ~243° from the centre) the exits are Shobnall Road west (4795908, 1st), Wellington Street (506390092, 2nd), Shobnall Road east (506390054, 3rd), Wellington Road (28480915, 4th): third exit to Shobnall Road east correct. |
| 4 | shobnall-roundabout / line | OK | Clear, go after looking right; line (-1.7,-925.9) is on the Wellington Road entry; endAt (50.7,-924.6) on Shobnall Road east. |
| 5 | all-saints-left / approach | OK | Car heading south on Anglesey Road (743659490) from instructAt (along 138.5) to All Saints Road (along 61, leaves east at 77°): no other road on the left between, so "next road on the left" is right. Anglesey Road has no maxspeed in the scene; "at 30 mph" plausible. |
| 6 | all-saints-left / give | OK | Walker on the left-hand footway walks north across the mouth ((-9.0,18.0) is 0.4 m from All Saints Road's centreline): give way to people crossing the road you turn into (HC rule 170, H2); dangerous for turning across fair. |
| 7 | all-saints-left / clear | OK | Clear point (-10.5,10.1) is past the mouth on the north corner footway; check left mirror / road, go. |
| 8 | branston-road-right / approach | OK | All Saints Road ends at (472,294) heading SE; Branston Road (30 mph in the scene) to the SW is the right. |
| 9 | branston-road-right / line | Minor | Geometry right (BRANSTON_CAR from the SW, i.e. from the right, in the near lane, ~28 m away at the `when` point). Wording: `pulled-out` message "from the right, close, close." and `explain` "the blue car was coming along Branston Road from the right was close, close." are garbled. |
| 10 | branston-road-right / clear | OK | Blue car past at (490,268.7), NE; look right, left, right; "far lane, traffic from the left" correct for a right emerge. |
| 11 | anglesey-road-turn / approach | OK | Junction (333,556): Branston Road from the NE, Burton Road ahead (210°), Anglesey Road to the right (298°); no road on the right between instructAt (along 64) and it. |
| 12 | anglesey-road-turn / centre | OK | ONCOMING_CAR comes from Burton Road straight on to Branston Road, ~39 m away at 9 m/s at the `when` point: wait, priority to oncoming (HC rule 180); flash-lights minor. |
| 13 | anglesey-road-turn / clear | OK | Oncoming car past at (344.7,528.1); look into Anglesey Road, go. |
| 14 | anglesey-pull-up / approach | OK | Stop (117.3,338.3) is on the left of Anglesey Road at along 307 (~300 m from Branston Road, as ROUTES.md says); South Uxbridge Street (along 281.5) is 26 m behind and on the right, South Oak Street 90 m ahead: not at or opposite a junction; no bus stop within 40 m. |
| 15 | anglesey-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only. |
| 16 | anglesey-move-off / check | Minor | Waiting is right and dangerous for going is fair, but the cyclist at the `when` point (131.3,352.8) is ~20 m behind the car, not "coming up Anglesey Road beside you, in your blind spot" (`pulled-into-cyclist` message): it is in the mirror at that moment. |
| 17 | anglesey-move-off / clear | OK | Cyclist past at (97.4,310.9), ahead; blind spot (serious, the house level) and right mirror before going. |
| 18 | crossroads-left / approach | OK | Coming SW on wellington-road-506390085 into signals-0; Wellington Park leaves at ~135°: a left; red light, signal left. |
| 19 | crossroads-left / line | OK | Stop (-771.3,80.5) is ~6 m short of the stop line (along 37.0 on 506390085): wait at red; dangerous for going fair. |
| 20 | crossroads-left / clear | OK | Green, look into Wellington Park (crossing signal-514049762 there), go. |
| 21 | file comments | Minor | Code comments only, not shown to users: `shifts` says "Pulled in to the kerb on Bedonwell Road" (the first three shifts are the Wellington Park roundabout's, the last is the Anglesey Road pull-in) and CYCLIST's doc says "North along Bedonwell Road" (it is Anglesey Road, heading north-west): Bedonwell Road is Belvedere's. |

Route vs evidence: OK, `through` follows ROUTES.md (Wellington Park, Wellington Road NE, Shobnall Road roundabout third exit, Shobnall Road east, Anglesey Road, All Saints Road, Branston Road, Anglesey Road, back by Wellington Road, left into Wellington Park); 54% on confirmed/likely roads, 3 at known junctions; 30 mph on Branston Road / Burton Road and 40 on Wellington Road match the scene.
Counts: OK 18, Minor 3, Wrong 0
