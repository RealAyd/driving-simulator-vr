# Tolworth (London): review of routes 3 and 4 (new since the live release)

Note for both routes: every `approach` state that is merged by `withBeforeAfter` (BEFORE) is replaced by the merged
pause's state, so the "at 30 mph" texts on those approaches are never shown; they are wrong against the scene anyway
(Hollyfield Road, King Charles' Road, Ewell Road, Douglas Road and the roads of route 4 below are 20 mph by OSM maxspeed
in the scene, and live routes 1 and 2 say 20). Only unmerged approaches (the pull-ups) show them; those are marked below.

## tolworth-london-3: Tolworth (London): King Charles' Road and Berrylands Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / instruction | OK | Same sentence as live route 2, same way out (Sage Yard, Douglas Road, left on to Ewell Road). |
| 1 | leave-test-centre / approach (merged with line) | OK | Mirrors, signal left; Douglas Road north, Ewell Road west is left; LEAVE_CAR from the east (right); give way; pulling out dangerous. |
| 1 | leave-test-centre / clear | OK | Look right and left (Broomfield Road opposite named, it is there in the scene), hesitation minor. |
| 2 | king-charles-emerge / approach (merged with line) | Minor | Actor `kc-car` is `name:'red car'`, colour #b91c1c (and ROUTES.md says a red car), but every message says "blue car": `pulled-out` title "Pulled out in front of the blue car", `creep` title, line `explain`, clear `fresh-look-right` and `hesitation` messages and `explain`. Decision itself right: Hollyfield Road east, left is north; KC_CAR comes up King Charles' Road from the south (right). |
| 2 | king-charles-emerge / clear | Minor | Same colour mismatch ("the blue car had gone by"). |
| 3 | king-charles-pull-up / approach | Wrong | Checked scene: the stop `endAt`/`stopped` (33.4,-625) is 4.8 m from the mouth of Britannia Road, which joins King Charles' Road on the car's left at (33.3,-629.8), and 11 m past zebra-291012486 on king-charles-road-23885211 (along 318.7, node (38.9,-615.0), 8 zig-zag marks): stopping there breaks HC rules 243 (within 10 m of a junction) and 191/243 (on zig-zags), yet `stop-past-junction` is the accepted "safe place" and the `place` message says "on the straight, clear of the junction". Also its `state` "On King Charles' Road at 30 mph." (scene: 20 mph). Needs moving north past Britannia Road (e.g. ~350 to 390 m along, before the next side road). |
| 3 | king-charles-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 4 | king-charles-move-off / check | OK | Cyclist from behind passes; wait; moving off dangerous (placement inherits the problem above). |
| 4 | king-charles-move-off / clear | OK | Fresh blind spot required, hesitation minor. |
| 5 | berrylands-emerge / approach (merged with line) | OK | Berrylands Road west, left on to Ewell Road south; BERRY_CAR comes down Ewell Road from the north (right); give way; pulling out dangerous. |
| 5 | berrylands-emerge / clear | OK | Look right and left, hesitation minor. |
| 6 | ewell-crossing / approach (merged with line) | OK | Signal crossing signals-9 (-319.4,-670.5) on Ewell Road south of the turn; red; pedestrian from the far (west) kerb into the southbound car's lane; mirror before slowing, speed-up dangerous. |
| 6 | ewell-crossing / clear | OK | Lights turn green once the pedestrian is clear (runner `redNow`); check both ways, then go. |
| 7 | ditton-lights / approach (merged with line) | OK | Approaching signals-5 on red; mirrors, signal left, slow down; left towards Tolworth (about 77 degrees left). |
| 7 | ditton-lights / clear | OK | Green after the stop; look, go; hesitation minor. |
| 8 | douglas-turn / approach (merged with centre) | OK | MSPSL, then wait for DOUG_CAR coming the other way along Ewell Road (east to west past the car); turning across dangerous; flash-lights minor. |
| 8 | douglas-turn / clear | OK | Look into Douglas Road, then go. |
Route vs evidence: OK, `through` follows ROUTES.md route 3 (Douglas Road, Ewell Road, Hollyfield Road, King Charles' Road, Berrylands Road, Ewell Road); evidence share 0.97. Speed text: see the note above (only the pull-up's 30 mph is shown).
Counts: OK 14, Minor 2, Wrong 1
