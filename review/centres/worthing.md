# worthing

## worthing-1: Worthing: Shaftesbury Avenue and Goring Road
Branch `claude/build-rows-60-67`, file `src/decision/routes/worthingRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | strand-parade-roundabout / approach | OK | Exit count and direction match the scene; white car from Strand Parade Roundabout has priority, about 1.9 s away. Signal is right. |
| 2 | strand-parade-roundabout / clear | OK | Looks right again, then goes. |
| 3 | shaftesbury-pull-up / approach | OK | Mirrors, signal left; Shaftesbury Avenue is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 4 | shaftesbury-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | shaftesbury-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | shaftesbury-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | goring-road-lights / approach | OK | Stop line on Shaftesbury Avenue matches the scene; direction and road name right; red, stop. |
| 8 | goring-road-lights / clear | OK | Green and clear: check, then go. |
| 9 | george-v-roundabout / approach | OK | Exit count and direction match the scene; grey car from primary-1031837784 has priority. Signal is right. |
| 10 | george-v-roundabout / clear | OK | Looks right again, then goes. |
| 11 | trent-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Trent Road; mirror, slow and stop. |
| 12 | trent-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | shaftesbury-crossing / approach | OK | Signal crossing on Shaftesbury Avenue as mapped, red, pedestrian crossing; mirror, stop. |
| 14 | shaftesbury-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | strand-parade-return / approach | OK | Exit count and direction match the scene; blue car from Strand Parade Roundabout has priority, about 1.5 s away. Signal is right. |
| 16 | strand-parade-return / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 84% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
