# Pinner (London)

## pinner-london-1: Pinner (London): Cuckoo Hill and Joel Street
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Interior + left mirror, then signal left; right signal serious (misleads). Left turn checked: arm heads 290, slip `tolcarne-drive-1191240553` joins Tolcarne Drive heading ~155. |
| 1 | leave-test-centre / line | Minor | Pause `stop` at (143.6,-437.5) is at the start of the 17 m slip link, about 13 m back from where it meets Tolcarne Drive at (131,-427) (scene: 15.9 m to Tolcarne's centreline); `state` says "At the give way line" / "at the edge of Tolcarne Drive". White car (path TOLCARNE_CAR, from the right round the bend) and dangerous for going are right. |
| 1 | leave-test-centre / clear | OK | Fresh look right and look left before going; hesitation minor once the white car is past. |
| 2 | cuckoo-right / approach | OK | Mirrors, signal right. Instruction "At the end of the road, turn right" fits: Chamberlain Way (30 mph) T-junction on Cuckoo Hill's bend at (402,-317). |
| 2 | cuckoo-right / line | OK | Red car comes north up `cuckoo-hill-8664204` (from the right, near lane) and passes on NW: give way right, go is dangerous. |
| 2 | cuckoo-right / clear | OK | Look right again and left (far lane) before going. |
| 2 | (between 1 and 2) | Minor | The car turns left from Tolcarne Drive on to Chamberlain Way at (217,-235) (Tolcarne heading ~157, Chamberlain ~66) with no instruction: cuckoo-right's `instructAt` (286.3,-267.7) is already past that junction on Chamberlain Way. |
| 3 | eastcote-pull-up / approach | OK | Mirrors, choose place, signal left. Stop at (277.3,339.3) on `high-road-eastcote-108817987`: no side road, bus stop or crossing within 40 m in the scene. |
| 3 | eastcote-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only. |
| 4 | eastcote-move-off / check | OK | Cyclist (from 77 m behind) coming past: mirror/blind spot then wait; go dangerous. |
| 4 | eastcote-move-off / clear | OK | Right mirror and blind spot again, then go; missed blind spot serious, as DL25 move-off safety. |
| 5 | joel-mini / approach | Wrong | Fault message "Signal right on the approach: you are taking the third exit." Scene `mini-60366004` has 3 arms (High Road Eastcote NE, Joel Street NW, High Road Eastcote S): from the NE entry, clockwise, Joel Street is the 2nd exit. Title "Mini-mini-roundabout, right turn" is also a typo (Minor). |
| 5 | joel-mini / line | OK | Black car comes from Joel Street (to the right of the NE entry) bound for the S exit, crossing the entry: give way to the right (HC 188), go dangerous. |
| 5 | joel-mini / clear | OK | Look right again then go. |
| 6 | joel-pedestrian / approach | OK | Joel Street (30 mph), pedestrian steps out from the west (near-side) footway at z 190, no junction within 20 m; mirror then slow/stop; horn serious, flash serious. |
| 6 | joel-pedestrian / held | OK | Go once across. |
| 7 | joel-zebra / approach | OK | Zebra `zebra-10822846672` at 21.5 m along `joel-street-558582884`; ped path at z -709.2 is on it; mirror then slow. |
| 7 | joel-zebra / zebra | Wrong | Stage is right (car stops ~5 m short of the line, ped on the crossing), but `instruction:'Follow the road ahead, please.'` for this challenge is wrong for the route: 21 m past the zebra the car turns right (heading ~6 to ~110) into `tolcarne-drive-8409073` at (-483,-730), where Joel Street goes on north as a one-way pair. That right turn across oncoming traffic gets no instruction anywhere (test-centre-left's is at (48.5,-476.9)). |
| 7 | joel-zebra / clear | OK | Look both ways along the crossing, then go. |
| 8 | test-centre-left / approach | OK | "Take the next road on the left": the arm is the first road on the left after (48.5,-476.9) (scene: no other junction on that stretch). |
| 8 | test-centre-left / mouth | OK | Pedestrian crossing the arm (HC 170, crossing a road you turn into has priority); go dangerous. |
| 8 | test-centre-left / clear | OK | Look into the arm and left mirror, then turn. |

Route vs evidence: Minor. All roads are the routepov roads (Tolcarne Drive, Chamberlain Way, Cuckoo Hill, High Road Eastcote, Joel Street; evidence share 0.99), but ROUTES.md's description is wrong in two places: the car goes north up Joel Street (z falls from 680 to -730), not "south down", and turns right on to Tolcarne Drive, not "left". No `state` states a speed limit (scene: Tolcarne 20, Chamberlain Way 30, Cuckoo Hill 20, Joel Street 30, High Road Eastcote unmapped).
Counts: OK 18, Minor 2, Wrong 2
