# edinburgh-currie

## edinburgh-currie-1: Edinburgh (Currie): Lanark Road West and Curriehill Road
Branch `claude/build-rows-68-75`, file `src/decision/routes/edinburghCurrieRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | bryce-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bryce Road; mirror, slow and stop. |
| 2 | bryce-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | lanark-right / approach | OK | Direction and road names match the scene; white car from the right on Lanark Road West, about 1.6 s away: wait. |
| 4 | lanark-right / clear | OK | Looks right and left again, then goes. |
| 5 | lanark-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lanark Road West; mirror, slow and stop. |
| 6 | lanark-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | curriehill-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Curriehill Road; mirror, slow and stop. |
| 8 | curriehill-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | riccarton-avenue-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Riccarton Avenue; mirror, slow and stop. |
| 10 | riccarton-avenue-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | riccarton-mains-pull-up / approach | Minor | "Pull up on the left" is said as the car enters the roundabout, which it goes round by the third exit with nothing said. Say it after the exit. (src/decision/routes/edinburghCurrieRoute1.ts:310) |
| 12 | riccarton-mains-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | riccarton-mains-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | riccarton-mains-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | riccarton-mains-left / approach | OK | Direction and road names match the scene; grey car from the right on Lanark Road West, about 1.5 s away: wait. |
| 16 | riccarton-mains-left / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 86% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
