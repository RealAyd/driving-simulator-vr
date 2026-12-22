# chester

## chester-1: Chester: Chester Gates and Dunkirk Way
Branch `claude/build-rows-60-67`, file `src/decision/routes/chesterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | chester-gates-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Chester Gates; mirror, slow and stop. |
| 2 | chester-gates-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | dunkirk-way-lights-left / approach | OK | Stop line on Chester Gates matches the scene; direction and road name right; red, stop. |
| 4 | dunkirk-way-lights-left / clear | OK | Green and clear: check, then go. |
| 5 | powey-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Dunkirk Way, about 1.5 s away. |
| 6 | powey-right / clear | OK | Looks into the side road, then turns. |
| 7 | powey-pull-up / approach | OK | Mirrors, signal left; Powey Lane is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 8 | powey-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | powey-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | powey-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | dunkirk-way-left / approach | OK | Direction and road names match the scene; white car from the right on Dunkirk Way, about 1.5 s away: wait. |
| 12 | dunkirk-way-left / clear | OK | Looks right and left again, then goes. |
| 13 | dunkirk-roundabout / approach | OK | Exit count and direction match the scene; white car from Dunkirk Roundabout has priority, about 1.5 s away. Signal is right. |
| 14 | dunkirk-roundabout / clear | OK | Looks right again, then goes. |
| 15 | chester-gates-lights-right / approach | OK | Stop line on Dunkirk Way matches the scene; direction and road name right; red, stop. |
| 16 | chester-gates-lights-right / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 75% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
