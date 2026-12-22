# stirling

## stirling-1: Stirling: Newhouse, Burghmuir Road and Wellgreen Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/stirlingRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | clifford-mini / approach | OK | Direction matches the scene; white car from Newhouse has priority, about 3.8 s away. Signal is right. |
| 2 | clifford-mini / clear | OK | Looks right again, then goes. |
| 3 | randolph-crossing / approach | OK | Signal crossing on Newhouse as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | randolph-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | main-street-pull-up / approach | OK | Mirrors, signal left; Main Street is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | main-street-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | main-street-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | main-street-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | st-ninians-roundabout / approach | OK | Exit count and direction match the scene; blue car from Glasgow Road has priority, about 1.5 s away. Signal is right. |
| 10 | st-ninians-roundabout / clear | OK | Looks right again, then goes. |
| 11 | burghmuir-crossing / approach | OK | Signal crossing on Burghmuir Road as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | burghmuir-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | craigs-roundabout / approach | OK | Exit count and direction match the scene; black car from Craigs Roundabout has priority, about 1.8 s away. Signal is right. |
| 14 | craigs-roundabout / clear | OK | Looks right again, then goes. |
| 15 | st-ninians-lights / approach | OK | Stop line on Wellgreen Road matches the scene; direction and road name right; red, stop. |
| 16 | st-ninians-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: Minor. 88% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 15, Minor 1, Wrong 0
