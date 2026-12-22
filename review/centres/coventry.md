# coventry

## coventry-1: Coventry: Bayton Road and Coventry Road
Branch `claude/build-rows-44-51`, file `src/decision/routes/coventryRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | bayton-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bayton Road; mirror, slow and stop. |
| 2 | bayton-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | coventry-road-lights / approach | OK | Stop line on Bayton Road matches the scene; direction and road name right; red, stop. |
| 4 | coventry-road-lights / clear | OK | Green and clear: check, then go. |
| 5 | coventry-road-pull-up / approach | OK | Mirrors, signal left; Coventry Road Exhall is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 6 | coventry-road-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | coventry-road-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | coventry-road-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | coventry-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Coventry Road Exhall; mirror, slow and stop. |
| 10 | coventry-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | colliery-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Black Bank, about 1.5 s away. |
| 12 | colliery-right / clear | OK | Looks into the side road, then turns. |
| 13 | bayton-north-right / approach | Wrong | The blue car is not coming: when the scene stops it is 52 m away on the left, driving away up Bayton Road, already past. The learner is told to wait for it "coming from the right, close" and going is dangerous. Set its point on the right, before the junction. (src/decision/routes/coventryRoute1.ts:385) |
| 14 | bayton-north-right / clear | OK | Looks right and left again, then goes. |
| 15 | stephenson-roundabout / approach | OK | Exit count and direction match the scene; white car from tertiary-871887850 has priority, about 1.5 s away. Signal is right. |
| 16 | stephenson-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 81% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
