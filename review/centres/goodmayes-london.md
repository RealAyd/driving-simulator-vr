# goodmayes-london

## goodmayes-london-1: Goodmayes (London): High Road and Felbrigge Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Way out (way 1149812223) meets Kildowan Road at (428,133); white car `kildowan-car` runs west in the near (south) lane from the right; look right, signal right, wait; dangerous for going is fair. |
| 2 | leave-test-centre / clear | OK | Fresh look right and left before going, hesitation once clear; messages right for a right turn. |
| 3 | goodmayes-lights / approach | OK | Pause at (481.9,-119.6) on Goodmayes Road before stop line (485.8,-142.3) of `signals-4` (junction with High Road, 30 mph); MSM order and red-light faults right. |
| 4 | goodmayes-lights / line | OK | Pedestrian on signal crossing `signal-9385035233` (486.3,-145.7) just past the stop line; red, wait; going is dangerous. |
| 5 | goodmayes-lights / clear | OK | Green once the pedestrian is across; check and go, hesitation marked. |
| 6 | high-road-crossing / approach | OK | High Road (two-way, 30 mph) westbound to `signals-3` stop line (186.1,-61.8); interior mirror then slow; no signal needed (ahead), none asked. |
| 7 | high-road-crossing / line | OK | Pedestrian from the south (car's left) kerb across `signal-11613587676` (177.8,-59.0); wait at red. |
| 8 | high-road-crossing / clear | OK | Check crossing and go on green. |
| 9 | seven-kings-lights / approach | Minor | Car on one-way gyratory (high-road-1247336629 etc.) meets two signal stops of `signals-1`: a crossing at (-376.7,117.4) and the stop at (-419.8,165.2) before Seven Kings Road, ~64 m apart; instruction "At the traffic lights, turn left, please." given at (-325.7,102.3) before both; DVSA would say "At the second set of traffic lights". Marking itself fine. |
| 10 | felbrigge-pull-up / approach | Wrong | Stop point (-272.7,256.7) is ~5 m past Haslemere Road's junction with Felbrigge Road (haslemere-road-17705485 ends at (-278,258), joining from the south, i.e. the car's right): the car pulls up opposite the mouth of a side road, within 10 m of it (HC rule 243). The route's own fault text ("Never stop within 10 metres of a junction") and `explain` ("well clear of the junctions on Felbrigge Road") contradict it; ROUTES.md's pull_up_junctions check only looked for side roads on the left. |
| 11 | felbrigge-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards as feedback only. |
| 12 | felbrigge-move-off / check | Minor | Marking right (mirror and blind spot, wait for cyclist; wrong-way signal serious), but it moves off from the same spot opposite Haslemere Road (see 10). |
| 13 | felbrigge-move-off / clear | OK | Blind spot (serious if missed) and right mirror before going; signal optional with no one around. |
| 14 | granton-emerge / line | OK | Felbrigge Road ends at Granton Road (300,184); stop (292,185.6); red car northbound in the near (west) lane from the right; look right, signal left, wait. |
| 15 | granton-emerge / clear | OK | Fresh looks, hesitation once clear. |
| 16 | test-centre-turn / approach | OK | "On Kildowan Road at 20 mph." matches scene (kildowan-road-17705031 maxspeed 20); MSM with position-right. |
| 17 | test-centre-turn / centre | Minor | Marking right (give way to oncoming black car, flash-lights minor), but pause `centre` at (410.5,133.7) is ~17 m short of the way in's mouth at (428,133); the car waits well before the point of turn rather than opposite it. |
| 18 | test-centre-turn / clear | OK | Look into the way in, then go; hesitation once the black car has passed. |

Route vs evidence: OK, `through` follows ROUTES.md (Kildowan, Goodmayes Road, High Road, Seven Kings Road, Felbrigge, Granton, Kildowan); stated speeds (Felbrigge 30 unmapped/default, Kildowan 20) match. No em or en dashes. (Comment only: goodmayesRoute1Paths.ts says KILDOWAN_CAR goes "North up Goodmayes Road", its path runs south, z increasing.)
Counts: OK 14, Minor 3, Wrong 1
