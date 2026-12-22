# rochdale-manchester

## rochdale-manchester-1: Rochdale (Manchester): Kingsway and Milnrow Road
Branch `claude/build-rows-37-43`, file `src/decision/routes/rochdaleManchesterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | kingsway-lights / approach | OK | Stop line on Moss Bridge Road matches the scene; direction and road name right; red, stop. |
| 2 | kingsway-lights / clear | OK | Green and clear: check, then go. |
| 3 | kingsway-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Kingsway; mirror, slow and stop. |
| 4 | kingsway-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | milnrow-lights / approach | OK | Stop line on Kingsway matches the scene; direction and road name right; red, stop. |
| 6 | milnrow-lights / clear | OK | Green and clear: check, then go. |
| 7 | milnrow-crossing / approach | OK | Signal crossing on Milnrow Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | milnrow-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | milnrow-pull-up / approach | OK | Mirrors, signal left; Milnrow Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | milnrow-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | milnrow-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | milnrow-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | channing-left / approach | OK | Direction and road names match the scene; blue car from the right on Channing Street, about 1.6 s away: wait. |
| 14 | channing-left / clear | OK | Looks right and left again, then goes. |
| 15 | vavasour-mini / approach | OK | Direction matches the scene; white car from Vavasour Street has priority, about 2 s away. Signal is right. |
| 16 | vavasour-mini / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 89% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
