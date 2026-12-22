# blackpool

## blackpool-1: Blackpool: Amy Johnson Way and Common Edge Road
Branch `claude/build-rows-100-107`, file `src/decision/routes/blackpoolRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | avroe-right / approach | OK | Direction and road names match the scene; blue car from the right on Amy Johnson Way, about 1.4 s away: wait. |
| 2 | avroe-right / clear | OK | Looks right and left again, then goes. |
| 3 | amy-johnson-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Amy Johnson Way, about 1.5 s away. |
| 4 | amy-johnson-right / clear | OK | Looks into the side road, then turns. |
| 5 | amy-johnson-pull-up / approach | OK | Mirrors, signal left; Amy Johnson Way is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 6 | amy-johnson-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | amy-johnson-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | amy-johnson-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | vickers-lights / approach | OK | Stop line on Vickers Way matches the scene; direction and road name right; red, stop. |
| 10 | vickers-lights / clear | OK | Green and clear: check, then go. |
| 11 | common-edge-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Common Edge Road; mirror, slow and stop. |
| 12 | common-edge-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | squires-gate-lights / approach | OK | Stop line on Common Edge Road matches the scene; direction and road name right; red, stop. |
| 14 | squires-gate-lights / clear | OK | Green and clear: check, then go. |
| 15 | amy-johnson-roundabout / approach | OK | Exit count and direction match the scene; black car from unclassified-1314614855 has priority, about 1.5 s away. Signal is right. |
| 16 | amy-johnson-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 82% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
