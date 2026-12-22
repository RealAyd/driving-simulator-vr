# chippenham

## chippenham-1: Chippenham: Bristol Road and Woodlands Road
Branch `claude/build-rows-68-75`, file `src/decision/routes/chippenhamRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | bumpers-way-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bumpers Way; mirror, slow and stop. |
| 2 | bumpers-way-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | bristol-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bristol Road; mirror, slow and stop. |
| 4 | bristol-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | bristol-road-pull-up / approach | OK | Mirrors, signal left; Bristol Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | bristol-road-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | bristol-road-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | bristol-road-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | woodlands-left / approach | OK | Direction and road names match the scene; white car from the right on Woodlands Road, about 1.5 s away: wait. |
| 10 | woodlands-left / clear | OK | Looks right and left again, then goes. |
| 11 | bristol-road-left / approach | OK | Direction and road names match the scene; grey car from the right on Bristol Road, about 1.5 s away: wait. |
| 12 | bristol-road-left / clear | OK | Looks right and left again, then goes. |
| 13 | bristol-road-east-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bristol Road; mirror, slow and stop. |
| 14 | bristol-road-east-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | bristol-road-west-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bristol Road; mirror, slow and stop. |
| 16 | bristol-road-west-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 65% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
