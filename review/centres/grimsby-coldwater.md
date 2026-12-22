# grimsby-coldwater

## grimsby-coldwater-1: Grimsby Coldwater: Moody Lane and Gilbey Road
Branch `claude/build-rows-108-115`, file `src/decision/routes/grimsbyColdwaterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | estate-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Estate Road No 1; mirror, slow and stop. |
| 2 | estate-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | woad-right / approach | OK | Direction and road names match the scene; blue car from the right on Woad Lane, about 2.3 s away: wait. |
| 4 | woad-right / clear | OK | Looks right and left again, then goes. |
| 5 | moody-right / approach | OK | Direction and road names match the scene; black car from the right on Moody Lane, about 2.3 s away: wait. |
| 6 | moody-right / clear | OK | Looks right and left again, then goes. |
| 7 | moody-pull-up / approach | OK | Mirrors, signal left; Moody Lane is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 8 | moody-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | moody-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | moody-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | moody-roundabout / approach | OK | Exit count and direction match the scene; white car from Gilbey Road has priority, about 1.5 s away. Signal is right. |
| 12 | moody-roundabout / clear | OK | Looks right again, then goes. |
| 13 | pyewipe-roundabout / approach | OK | Exit count and direction match the scene; silver car from a180-148013068 has priority, about 1.5 s away. Signal is right. |
| 14 | pyewipe-roundabout / clear | OK | Looks right again, then goes. |
| 15 | centre-right / approach | Minor | The waiting point is 15 m short of the test centre's way in in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/grimsbyColdwaterRoute1.ts:469) |
| 16 | centre-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 67% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
