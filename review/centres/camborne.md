# camborne

## camborne-1: Camborne: Wilson Way and Agar Road
Branch `claude/build-rows-100-107`, file `src/decision/routes/camborneRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | carn-brea-left / approach | OK | Direction and road names match the scene; white car from the right on primary-92445750, about 1.6 s away: wait. |
| 2 | carn-brea-left / clear | OK | Looks right and left again, then goes. |
| 3 | agar-right / approach | OK | Direction and road names match the scene; blue car from the right on Agar Road, about 1.4 s away: wait. |
| 4 | agar-right / clear | OK | Looks right and left again, then goes. |
| 5 | agar-crossing / approach | OK | Signal crossing on Agar Road as mapped, red, pedestrian crossing; mirror, stop. |
| 6 | agar-crossing / clear | OK | Green and the pedestrian across: go. |
| 7 | druids-lights / approach | OK | Stop line on Agar Road matches the scene; direction and road name right; red, stop. |
| 8 | druids-lights / clear | OK | Green and clear: check, then go. |
| 9 | dudnance-roundabout / approach | OK | Exit count and direction match the scene; grey car from Wilson Way has priority, about 1.5 s away. Signal is right. |
| 10 | dudnance-roundabout / clear | OK | Looks right again, then goes. |
| 11 | dudnance-pull-up / approach | OK | Mirrors, signal left; Dudnance Lane is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 12 | dudnance-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | dudnance-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | dudnance-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | station-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Dudnance Lane, about 1.5 s away. |
| 16 | station-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 70% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
