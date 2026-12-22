# leighton-buzzard-stanbridge-road

## leighton-buzzard-stanbridge-road-1: Leighton Buzzard: Leighton Road and Stanbridge Road
Branch `claude/build-rows-68-75`, file `src/decision/routes/leightonBuzzardStanbridgeRoadRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leighton-right / approach | OK | Direction and road names match the scene; white car from the right on Leighton Road, about 2 s away: wait. |
| 2 | leighton-right / clear | OK | Looks right and left again, then goes. |
| 3 | leighton-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Leighton Road; mirror, slow and stop. |
| 4 | leighton-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | stanbridge-west-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Stanbridge Road; mirror, slow and stop. |
| 6 | stanbridge-west-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | lywood-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lywood Road; mirror, slow and stop. |
| 8 | lywood-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | lywood-right / approach | OK | Direction and road names match the scene; grey car from the right on Lywood Road, about 1.8 s away: wait. |
| 10 | lywood-right / clear | OK | Looks right and left again, then goes. |
| 11 | stanbridge-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Stanbridge Road; mirror, slow and stop. |
| 12 | stanbridge-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | leighton-road-pull-up / approach | Minor | Stops 8.5 m past the Cherrycourt Way bus stop pole (left): clear of where a bus stands but near it (HC 243). Better 10 m or more further on. (src/decision/routes/leightonBuzzardStanbridgeRoadRoute1.ts:374) |
| 14 | leighton-road-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | leighton-road-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | leighton-road-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 67% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
