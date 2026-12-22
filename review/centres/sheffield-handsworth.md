# sheffield-handsworth

## sheffield-handsworth-1: Sheffield (Handsworth): Beaver Hill Road and Retford Road
Branch `claude/build-rows-37-43`, file `src/decision/routes/sheffieldHandsworthRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; red car from the right on Retford Road, about 1.6 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | beaver-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Beaver Hill Road; mirror, slow and stop. |
| 4 | beaver-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | beaver-pull-up / approach | OK | Mirrors, signal left; Beaver Hill Road is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 6 | beaver-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | beaver-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | beaver-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | market-street-left / approach | OK | Direction and road names match the scene; blue car from the right on Market Street, about 1.6 s away: wait. |
| 10 | market-street-left / clear | OK | Looks right and left again, then goes. |
| 11 | furnace-lane-lights / approach | OK | Stop line on Furnace Lane matches the scene; direction and road name right; red, stop. |
| 12 | furnace-lane-lights / clear | OK | Green and clear: check, then go. |
| 13 | retford-crossing / approach | OK | Signal crossing on Retford Road as mapped, red, pedestrian crossing; mirror, stop. |
| 14 | retford-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | orgreave-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Retford Road, about 1.6 s away. |
| 16 | orgreave-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 69% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
