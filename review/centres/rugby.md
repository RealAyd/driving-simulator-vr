# rugby

## rugby-1: Rugby: Addison Road and Bilton Road
Branch `claude/build-rows-68-75`, file `src/decision/routes/rugbyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | somers-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Somers Road; mirror, slow and stop. |
| 2 | somers-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | addison-right / approach | OK | Direction and road names match the scene; white car from the right on Addison Road, about 3.1 s away: wait. |
| 4 | addison-right / clear | OK | Looks right and left again, then goes. |
| 5 | addison-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Addison Road; mirror, slow and stop. |
| 6 | addison-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | addison-pull-up / approach | Wrong | Stops at the Gilbert Avenue bus stop (left; the pole is 2.1 m ahead of the car's middle). HC 243: not at a bus stop. (src/decision/routes/rugbyRoute1.ts:216) |
| 8 | addison-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | addison-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | addison-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | bilton-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bilton Road; mirror, slow and stop. |
| 12 | bilton-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | lawford-left / approach | OK | Direction and road names match the scene; grey car from the right on Lawford Road, about 1.5 s away: wait. |
| 14 | lawford-left / clear | OK | Looks right and left again, then goes. |
| 15 | somers-right / approach | Minor | The waiting point is 15 m short of Somers Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/rugbyRoute1.ts:436) |
| 16 | somers-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 87% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
