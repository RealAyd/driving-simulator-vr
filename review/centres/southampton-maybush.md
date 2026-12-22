# southampton-maybush

## southampton-maybush-1: Southampton (Maybush): Upper Brownhill Road and Lord's Hill
Branch `claude/build-rows-44-51`, file `src/decision/routes/southamptonMaybushRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | green-lane-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Green Lane; mirror, slow and stop. |
| 2 | green-lane-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | upper-brownhill-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Romsey Road, about 1.5 s away. |
| 4 | upper-brownhill-right / clear | OK | Looks into the side road, then turns. |
| 5 | upper-brownhill-pull-up / approach | Wrong | Stops 6.1 m short of the middle of Gemini Close (left), 1 m from its mouth to the front of the car: inside HC 243's 10 m and across the view out of it. (src/decision/routes/southamptonMaybushRoute1.ts:172) |
| 6 | upper-brownhill-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | upper-brownhill-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | upper-brownhill-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | lords-hill-centre-roundabout / approach | Wrong | The instruction names the wrong roundabout: "take the first exit" is said as the car reaches the Andromeda Road roundabout, where it takes the second exit; the first exit asked about is at the next one, 80 m on. Move the instruction past the first roundabout. (src/decision/routes/southamptonMaybushRoute1.ts:279) |
| 10 | lords-hill-centre-roundabout / clear | OK | Looks right again, then goes. |
| 11 | lords-hill-roundabout / approach | OK | Exit count and direction match the scene; black car from Lord's Hill Roundabout has priority, about 1.9 s away. Signal is right. |
| 12 | lords-hill-roundabout / clear | OK | Looks right again, then goes. |
| 13 | romsey-crossing / approach | Wrong | "Wait at the line", but the car stops 4.4 m over the stop line with its nose on the crossing where the pedestrian is walking. EXAMINER-RULES section 2: over the stop line is a fault. Move the stop back about 7 m. (src/decision/routes/southamptonMaybushRoute1.ts:405) |
| 14 | romsey-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | green-lane-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on Romsey Road, about 1.5 s away. |
| 16 | green-lane-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 78% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 12, Minor 1, Wrong 3
