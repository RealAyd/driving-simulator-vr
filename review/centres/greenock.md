# greenock

## greenock-1: Greenock: Union Street and Dalrymple Street
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | patrick-street-left / approach | Minor | `state:'On Union Street at 20 mph.'`: the pause (-135.4,-58.6) is on ardgowan-square-4417727 (the scene names Robertson Street to Patrick Street "Ardgowan Square"; Union Street is 4428701 west of it and 4441134 east of Patrick Street). No maxspeed in the scene for either name, so 20 mph is unsourced. Mirrors, signal left is right. |
| 2 | patrick-street-left / give | OK | Pause 1.5 m left of the centreline. The walker is on the car's-side footway (6.1 m off) across the mouth of Patrick Street (shared node -113,-36). HC H2/170; turning in is dangerous. |
| 3 | patrick-street-left / clear | OK | Check the left / left mirror, then turn. |
| 4 | brougham-lights / approach | OK | signals-2 (33.08,-179) has a Patrick Street stop line (dir 1). From north-east-bound Patrick Street, Brougham Street (to -188,-390) is to the left (ahead is Patrick Street, right is Grey Place). Mirrors, signal left. |
| 5 | brougham-lights / line | OK | Wait at red; going on red is dangerous. |
| 6 | brougham-lights / clear | OK | Look before turning on green. |
| 7 | union-street-left / approach | OK | Robertson Street (two-way) meets the crossroads node (-200,-126). Travelling south-west, left is south-east. Mirrors, signal left. |
| 8 | union-street-left / line | Minor | UNION_CAR comes south-east from the right in the lane joined (1.3 m left of the centreline); give way is correct. But `explain` has a double verb: "the orange car was coming along Union Street from the right was close". The stretch joined, south-east of the node, is ardgowan-square-4417727 in the scene, not Union Street. |
| 9 | union-street-left / clear | OK | Right, left, right then go. |
| 10 | jamaica-street-left / approach | Minor | "Take the next road on the left" at (-29.4,51.8) is right: Kelly Street (-58,21) is behind, and Jamaica Street (one-way away from Union Street, driven the right way) is the next on the left. But "On Union Street at 20 mph": union-street-4441134 has no maxspeed in the scene, so 20 mph is unsourced. |
| 11 | jamaica-street-left / give | Minor | Waiting for the walker (car's-side footway, 5.9 m off) is correct. But the give pause (-7.2,74.3) is 0.19 m from the Union Street centreline (approach 0.38 m), so the car waits to turn left from the middle of the road. |
| 12 | jamaica-street-left / clear | OK | Check the left / left mirror, then turn. |
| 13 | dalrymple-street-right / approach | OK | West Blackhall Street 924414093 is one-way (176,-5) to (138,-99), driven the right way (20 mph). Right on to Dalrymple Street (30 mph) is right. Mirrors, signal right. |
| 14 | dalrymple-street-right / line | Minor | DALRYMPLE_CAR goes west from the right in the near lane, on to Grey Place; give way is correct. `explain` has the double verb "the red car was coming along Dalrymple Street from the right was close". (Also: signals-6, a signal crossing with stop lines on Dalrymple Street and Grey Place, sits 2.5 m from this junction and is not mentioned.) |
| 15 | dalrymple-street-right / clear | OK | Right, left, right then go; the look-left reason (far lane) fits a right turn. |
| 16 | west-stewart-pull-up / approach | Wrong | The kerb stop (106.8,23.0) is 4.6 m from node (108.8,27.2), which jamaica-street-4417745 and west-stewart-street-4418814 share: a crossroads. That is inside the 10 m that HC rule 243 forbids, yet the right answer is `stop-past-junction` ("clear of the side roads") and the `shifts` comment says "no side roads along it here". The approach pause (117.6,45.6) is 20 m before the crossroads, so the car crosses Jamaica Street and stops in its mouth. "at 20 mph" is also unsourced (no maxspeed). |
| 17 | west-stewart-pull-up / stopped | OK | Handbrake, neutral, cancel the signal. |
| 18 | west-stewart-move-off / check | OK | Cyclist coming past on the right; wait after the mirror and blind spot. (Same spot as 16.) |
| 19 | west-stewart-move-off / clear | Minor | `fresh-blind-spot` is level `serious` with the road clear; a driving fault (minor) is the usual DL25 mark when nobody is affected. |
| 20 | union-street-right / approach | OK | "Turn left into Robertson Street, then at the end of the road, turn right": left from north-west-bound Houston Street into south-west-bound Robertson Street, then right (north-west) on to union-street-4428701 back to the test centre. Mirrors, signal right. |
| 21 | union-street-right / line | Minor | The grey car (UNION_CAR) comes south-east from the right in the near lane; give way is correct. `explain` has the double verb "the grey car was coming along Union Street from the right was close". |
| 22 | union-street-right / clear | OK | Right, left, right then go. |
Route vs evidence: Minor. Union Street, Patrick Street and Brougham Street are as in ROUTES.md, but only 37% is on sourced roads (bar 50%, declared shortfall). The checker's "Union Street 297 m" includes about 120 m the scene names Ardgowan Square.
Counts: OK 14, Minor 7, Wrong 1
