# southport-liverpool

## southport-liverpool-1: Southport: Scarisbrick New Road and Portland Street
Branch `claude/build-rows-68-75`, file `src/decision/routes/southportLiverpoolRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | eastbank-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Eastbank Street; mirror, slow and stop. |
| 2 | eastbank-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | scarisbrick-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Scarisbrick New Road; mirror, slow and stop. |
| 4 | scarisbrick-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | portland-right / approach | OK | Direction and road names match the scene; white car from the right on Portland Street, about 3 s away: wait. |
| 6 | portland-right / clear | OK | Looks right and left again, then goes. |
| 7 | portland-pull-up / approach | OK | Mirrors, signal left; Portland Street is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | portland-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | portland-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | portland-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | portland-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Portland Street; mirror, slow and stop. |
| 12 | portland-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | part-right / approach | OK | Direction and road names match the scene; grey car from the right on Part Street, about 3 s away: wait. |
| 14 | part-right / clear | OK | Looks right and left again, then goes. |
| 15 | eastbank-left / approach | OK | Direction and road names match the scene; black car from the right on Eastbank Street, about 1.5 s away: wait. |
| 16 | eastbank-left / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 73% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
