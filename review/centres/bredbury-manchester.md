# bredbury-manchester

## bredbury-manchester-1: Bredbury (Manchester): Ashton Road and Stockport Road West
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged) | OK | Stop (-350.7,-437.3) on the site road 12 m short of Lingard Lane (-348.76,-425.23); car heads south, left = east; lingard-car comes east in the north (near) lane, checked by side of road; mirrors, signal left, look right, give way; pull out = dangerous. |
| 2 | leave-test-centre / clear | OK | Car at (-301.3,-434.5), past to the left; look right and left, go. |
| 3 | lingard-lights / approach (merged) | OK | Stop line (-127.9,-457.4) = scene signals-6 Lingard Lane stop; pause 5.5 m short; T-junction, Ashton Road south is right (heading 82 to ~180); mirrors, signal right, wait at red; go = dangerous. |
| 4 | lingard-lights / clear | OK | Red then green at the line with no `when` (runner redNow); look both ways along Ashton Road, go. |
| 5 | interchange-roundabout / approach (merged) | OK | Ring bredbury-interchange-3994228 runs clockwise (checked point order); entry ashton-road-38330489 joins at ring idx 1, first exit ashton-road-38330490 at idx 5 with no exit between, so first exit = Ashton Road south; ring-car enters from bredbury-interchange-22795674 (the M60 link, 50 mph) and passes the entry; signal left, give way right. |
| 6 | interchange-roundabout / clear | OK | Ring-car at (-164.4,-104.6), gone out of the same exit ahead; look right, go. |
| 7 | lower-bents-ahead / approach (merged) | OK | Stop line (305.6,271.3) = signals-4 Stockport Road West stop, pause 4.6 m short; Lower Bents Lane leaves on the right (heading 141 vs car 74), so the `signal-right` distractor wording is right; Stockport Road East continues ahead. |
| 8 | lower-bents-ahead / clear | OK | Green after stopping; look both ways, go. |
| 9 | sre-pull-up / approach | OK | Stop (725.3,109.4) on Stockport Road East (30 mph, two-way), Sidebotham Street 33 m on, no bus stop within 35 m; mirrors, choose spot, signal left. |
| 10 | sre-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 11 | sre-move-off / check | OK | Cyclist comes east along Stockport Road East behind the car; mirrors, signal, wait; go = dangerous. |
| 12 | sre-move-off / clear | Minor | `fresh-blind-spot` missing is `serious` with the road clear (a driving fault would be usual); `no-signal` (scope challenge) marks a minor for no signal when nobody is about to benefit (HC 159: signal if necessary). |
| 13 | ashton-lights / approach (merged) | OK | Car waits at (-154.2,413.2), 9 m past the westbound stop line (-145.8,409.2) of signals-3, in the junction; Ashton Road north (ashton-road-22747881 then 114095658) is right; srw-car comes east on the opposite carriageway 38541711 through (-164,409), the path the turn crosses; wait = right (HC 180). |
| 14 | ashton-lights / clear | OK | srw-car at (-132,391.9), past; look into Ashton Road, go. |
| 15 | test-centre-right / approach (merged) | OK | Car westbound in the south lane (checked) at (-335.6,-425.6), 13 m short of the way in at (-348.76,-425.23) on the north side (right); oncoming-car eastbound in the north lane 25 m off; wait. |
| 16 | test-centre-right / clear | OK | Oncoming car at (-301.3,-434.5), past; look into the way in, go. |

Route vs evidence: OK, Lingard Lane, Ashton Road, the Bredbury Interchange, Stockport Road West and East are confirmed roads in ROUTES.md and the four known junctions are the ones challenged; no `state` states a limit (scene: Lingard Lane untagged, Ashton Road 30/40, Stockport Road 30).
Counts: OK 15, Minor 1, Wrong 0

## bredbury-manchester-2: Bredbury (Manchester): Brinnington
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged) | OK | Stop (379,-270.3) 12 m short of Lingard Lane (380.88,-258.25); car heads south, right = west; lingard-car comes east in the near (north) lane, the one crossed; signal right, look right, give way; pull out = dangerous. |
| 2 | leave-test-centre / clear | OK | Car at (415.7,-265.6), gone by; look right and left (joining the far lane), go. |
| 3 | essex-mini / approach (merged) | Minor | Decision right: stop (107.3,-211.7) on the east arm of mini-371971199 (95.69,-207.2); essex-car from Essex Road (south, the car's left) is already on it; give way, no signal. But ESSEX_CAR turns right by passing 1 m east of the centre, (95.5,-199.8) to (97.2,-210.2), over the 2.6 m disc with it on its left: the wrong way round (HC 188), shown to the learner. |
| 4 | essex-mini / clear | OK | Essex car gone east along Lingard Lane; look right and left, go. |
| 5 | brinnington-lights / approach (merged) | Wrong | Stop line (-153.7,-58.9) = signals-3 Brinnington Road stop, pause 5.7 m short: fine. But the `signal-left` distractor message "a left signal says you are turning into Northumberland Road" puts Northumberland Road on the left: in the scene it leaves the T-junction at (-161.76,-38.62) heading 291 while the car heads 202, i.e. on the right, and no road leaves on the left. Teaches the wrong side; `signal-right` would be the matching distractor. |
| 6 | brinnington-lights / clear | OK | Green after stopping; look both ways, go. |
| 7 | brinnington-crossing / approach (merged) | OK | lights (-254.6,157) = signals-7 stop on brinnington-road-165336438, pause 4.3 m short; pedestrian steps on from the car's left (east) side; mirror, slow, stop; go = dangerous. `where` says "south of the Northumberland Road lights": true, though signals-8 at (-191,30) is the nearer crossing south of them. |
| 8 | brinnington-crossing / clear | OK | Pedestrian at (-259.4,157.7), at the far kerb; check both ways, go. |
| 9 | brindale-pull-up / approach | OK | Stop (-209.5,456.6) on Brindale Road, no side road or bus stop within 30 m (Mayorlowe Avenue ~95 m back); mirrors, spot, signal left. |
| 10 | brindale-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 11 | brindale-move-off / check | OK | Cyclist along Brindale Road from behind; mirrors, signal, wait; go = dangerous. |
| 12 | brindale-move-off / clear | Minor | Same as route 1: `fresh-blind-spot` missing is `serious` with the road clear; `no-signal` marks a minor with nobody to benefit (HC 159). |
| 13 | essex-return / approach (merged) | OK | Stop (97.5,-194.5) on Essex Road's nearside, 13 m south of the mini; right = Lingard Lane east; lingard-west-car comes from the right (east) going ahead west round the south of the disc (correct way); signal right, give way. |
| 14 | essex-return / clear | OK | White car at (70.6,-208.3), gone west; look right, go. |
| 15 | centre-left / approach (merged) | Minor | Left into the service road (north side, on the left heading east) is right and home-pedestrian crosses its mouth ~8 m in, so waiting is right (HC H2). But the stop (358.9,-256.5) is 22 m short of the mouth (380.88,-258.25) while `state` says "At the corner of the test centre's road." |
| 16 | centre-left / clear | OK | Pedestrian at (367,-264), across; look in, go. |

Route vs evidence: OK, Lingard Lane, Essex Road, Brinnington Road and Brindale Road are the roads FSK Driving and intensivelessons.co.uk name (ROUTES.md); the route passes the Brinnington Road mini-roundabout (first exit) with no challenge, as ROUTES.md says; no `state` states a limit (Brinnington Road 30 in the scene, Lingard Lane, Essex Road and Brindale Road untagged).
Counts: OK 12, Minor 3, Wrong 1
