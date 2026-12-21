# Glasgow (Baillieston) (glasgow-baillieston)
Routes: glasgow-baillieston-1 glasgow-baillieston-2
COUNTS: OK=12 Minor=4 Wrong=0

Checked against the final routes as played (DECISION_ROUTES, after withTurnButtons, withBeforeAfter and withOwnerRules; every accepted order assessed clean), and against the scenes' road geometry (public/scenes/glasgow-baillieston-route-1/-2.json.gz). No em dashes in either route file.

## glasgow-baillieston-1
Route-level: Follows the evidence roads (Springhill Parkway, Edinburgh Road A8 eastbound, Easterhouse Road), plus Springcroft Road (map only, said in ROUTES.md). The speed limits stated match the scene: Edinburgh Road 40 (a one-way 3-lane carriageway), Easterhouse Road 30, Springhill Parkway 30. The Springhill Parkway roundabout has 4 arms and runs clockwise (W→N→E→S), so from the east entry the second exit is ahead.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Parkway Court meets Springhill Parkway from the north, so the turn is right. The white car is eastbound in the near lane, from the right, 26 m off (about 3 s) at the pause: Give way is right. Look left is required on going. |
| 2 | parkway-roundabout | OK | Second exit, ahead, is counted on the real 4-arm layout. The green car comes round from Springhill Drive North, past the entry, to Springhill Drive South. No signal on the approach; a left signal after Springhill Drive South (HC 186). |
| 3 | edinburgh-emerge | Minor | The left turn, the give way to the blue car from the right on the eastbound carriageway (about 3 s at the pause) and the pause at the acute junction's line are right. But the fault text says the blue car was "at 40 mph" (route1.ts:257) while it is scripted at 11 m/s, about 25 mph (route1.ts:76). |
| 4 | easterhouse-lights | OK | The car is in the left lane of the 3-lane eastbound A8, left into Easterhouse Road. The light is red while moving and at the line, then green (runner redNow). Mirrors before the signal and before slowing; left check on green. |
| 5 | easterhouse-crossing | Minor | The pedestrian crosses from the east kerb over both lanes and the decision is right (Stop, then interior mirror and go). But the merge keeps the approach's `horn` rule (feedback, route1.ts:378) and drops the line's `horn` PED_HORN (serious, :391), so a horn at someone on the crossing is only feedback (beforeAfter.ts keeps the first stage's rule when the ids match). |
| 6 | springcroft-pull-up | OK | The stop is about 50 m past Springcroft Avenue, the only side road on the left, which is at the instruction point, so dropping the junction choice is consistent (not in PULL_UP_JUNCTIONS). Mirrors, signal left, Park, cancel. |
| 7 | springcroft-move-off | OK | The cyclist is about 18 m behind (about 2.8 s) at the pause, so wait. It is about 30 m ahead at the clear stage. Full all-round routine; a left signal is serious. |
| 8 | test-centre-right | OK | Westbound, right into Parkway Court. The silver car is oncoming eastbound, about 3 s from the turn: wait, then look into Parkway Court and go. |

## glasgow-baillieston-2
Route-level: Follows Springhill Parkway, Easterhouse Road over the Jimmy Young Bridge and Westerhouse Road (evidence), then Bogbain, Wardie, Baldinnie and Aberdalgie Roads (map only, said in ROUTES.md). All are 30 in the scene; "Westerhouse Road at 30 mph" is right. The Springhill Parkway lights are a T with one-way single-lane carriageways on the Parkway arm, so the turns left (eastbound to north) and right (southbound to west) are correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Left on to Springhill Parkway. The silver car from the east is in the westbound lane, the far lane (z 479.1, south of the centreline about 477.7), and does not cross the lane being joined. Going is right; waiting is hesitation, as the owner's variety rule allows. |
| 2 | springhill-lights | OK | Single-lane eastbound approach, left on to Easterhouse Road north. Red with a cyclist ahead at the line: stop behind it. On green, the cyclist is 23 m up the road at the pause: left check, go. |
| 3 | westerhouse-pull-up | OK | Cairnbrook Road, the only side road on the left, is at the instruction point. The stop is 70 m on, so dropping the junction choice is consistent. The authored "Errogie Street" text (route2.ts:216) is removed by the owner rules and never shown (Errogie Street is on the right, further west). |
| 4 | westerhouse-move-off | OK | The blue car is about 18 m behind (2 s) at the pause, so wait. It is past at the clear stage. Full all-round routine. |
| 5 | bogbain-left | OK | Bogbain Road runs south from the node (on the left going west). The red car at the end of the eastbound carriageway is turning right across the car's way and gives way to it (HC 180). Going is right; flashing headlights is a minor fault. |
| 6 | baldinnie-right | OK | Baldinnie (NE) meets Aberdalgie (NW to SE): a right turn of about 90°. The white car, SE-bound on the NE side, comes from the left in the lane being joined, 16 m off: give way, then go. |
| 7 | easterhouse-right | Minor | Southbound off the bridge, right into the westbound Parkway carriageway. The oncoming northbound car is about 3.6 s away: wait in the junction, then go, which is right. Wording only: the merged state calls the junction "the Easterhouse Road lights" (route2.ts:42), but its `where` calls it "the Springhill Parkway lights" (:408) while the car is on Easterhouse Road. |
| 8 | parkway-court-right | Minor | Westbound, the person crossing the mouth of Parkway Court (at about z 469, inside the mouth), give way (HC 170): right. But the merge keeps the approach's `horn` (HORN, feedback, route2.ts:499) and drops the centre stage's `horn` PED_HORN (serious, :514), so a horn at the pedestrian is feedback only. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- glasgow-baillieston-1 / edinburgh-emerge: the fault message says the blue car was "at 40 mph" (src/decision/routes/glasgowBailliestonRoute1.ts:257), but it is scripted at 11 m/s, about 25 mph (:76). Drop "at 40 mph" or match the speed.
- glasgow-baillieston-1 / easterhouse-crossing: the rule id `horn` is used in both the approach (HORN, feedback, :378) and the line (PED_HORN, serious, :391). withBeforeAfter keeps the first, so a horn at the pedestrian on the crossing is only feedback. Rename one id.
- glasgow-baillieston-2 / parkway-court-right: the same `horn` id clash (HORN :499 against PED_HORN :514): a horn at the person crossing Parkway Court is only feedback.
- glasgow-baillieston-2 / easterhouse-right: the merged state's "at the Easterhouse Road lights" (:42) differs from the `where`, "the Springhill Parkway lights" (:408). Use one name.
