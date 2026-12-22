# bradford-heaton

## bradford-heaton-1: Bradford (Heaton): Toller Lane and Heaton Road
Branch `claude/build-rows-68-75`, file `src/decision/routes/bradfordHeatonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | scotchman-left / approach | OK | Direction and road names match the scene; white car from the right on Scotchman Road, about 1.5 s away: wait. |
| 2 | scotchman-left / clear | OK | Looks right and left again, then goes. |
| 3 | toller-left / approach | OK | Direction and road names match the scene; grey car from the right on Toller Lane, about 1.5 s away: wait. |
| 4 | toller-left / clear | OK | Looks right and left again, then goes. |
| 5 | toller-lane-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Toller Lane; mirror, slow and stop. |
| 6 | toller-lane-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | lilycroft-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lilycroft Road; mirror, slow and stop. |
| 8 | lilycroft-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | lilycroft-pull-up / approach | OK | Mirrors, signal left; Lilycroft Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | lilycroft-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | lilycroft-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | lilycroft-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | heaton-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Heaton Road; mirror, slow and stop. |
| 14 | heaton-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | scotchman-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Scotchman Road; mirror, slow and stop. |
| 16 | scotchman-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 74% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
