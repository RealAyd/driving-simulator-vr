# kirkcaldy

## kirkcaldy-1: Kirkcaldy: Randolph Road and Rosslyn Street
Branch `claude/build-rows-121-128`, file `src/decision/routes/kirkcaldyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; white car from the right on Randolph Place, about 4.8 s away: wait. |
| 2 | leave-test-centre / clear | Wrong | The right answer is go, "the white car had gone by", but the white car is still 12 m away on the right and about 0.9 s from crossing the learner's way. Move the clear point to where it has passed. (src/decision/routes/kirkcaldyRoute1.ts:62) |
| 3 | gallatown-roundabout / approach | OK | Exit count and direction match the scene; blue car from Gallatown Roundabout has priority, about 1.8 s away. Signal is right. |
| 4 | gallatown-roundabout / clear | OK | Looks right again, then goes. |
| 5 | oswald-right / approach | OK | Turn and road names right, no earlier road on the right; black car oncoming on Rosslyn Street, about 1.5 s away. |
| 6 | oswald-right / clear | OK | Looks into the side road, then turns. |
| 7 | miller-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Miller Street; mirror, slow and stop. |
| 8 | miller-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | rosslyn-crossing / approach | OK | Signal crossing on Rosslyn Street as mapped, red, pedestrian crossing; mirror, stop. |
| 10 | rosslyn-crossing / clear | OK | Green and the pedestrian across: go. |
| 11 | randolph-pull-up / approach | Wrong | Stops 12.4 m from the middle of the Randolph Place junction ahead (right), 7 m from the front of the car to its mouth: inside HC 243's 10 m, and the road starts bending 30 deg just past it. Not "on the straight, clear of the junctions". (src/decision/routes/kirkcaldyRoute1.ts:363) |
| 12 | randolph-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | randolph-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | randolph-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | test-centre-right / approach | OK | Turn and road names right, no earlier road on the right; orange car oncoming on Randolph Place, about 1.5 s away. |
| 16 | test-centre-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 50% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 13, Minor 1, Wrong 2
