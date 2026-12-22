# darlington

## darlington-1: Darlington: Yarm Road and Geneva Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/darlingtonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | yarm-right / approach | OK | Direction and road names match the scene; white car from the right on Yarm Road, about 1.6 s away: wait. |
| 2 | yarm-right / clear | OK | Looks right and left again, then goes. |
| 3 | yarm-pull-up / approach | Minor | "Pull up on the left" is said while the car is still on the Salters Lane roundabout. Say it after the exit. (src/decision/routes/darlingtonRoute1.ts:125) |
| 4 | yarm-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | yarm-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | yarm-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | yarm-crossing / approach | OK | Signal crossing on Yarm Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | yarm-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | geneva-lights / approach | OK | Stop line on Yarm Road matches the scene; direction and road name right; red, stop. |
| 10 | geneva-lights / clear | OK | Green and clear: check, then go. |
| 11 | harris-mini / approach | OK | Direction matches the scene; blue car from Harris Street has priority, about 1.4 s away. Signal is right. |
| 12 | harris-mini / clear | OK | Looks right again, then goes. |
| 13 | harris-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Harris Street; mirror, slow and stop. |
| 14 | harris-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | mcmullen-roundabout / approach | OK | Exit count and direction match the scene; grey car from Yarm Road has priority, about 1.5 s away. Signal is right. |
| 16 | mcmullen-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 61% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
