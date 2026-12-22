# telford

## telford-1: Telford: Hortonwood 30 and Queensway
Branch `claude/build-rows-108-115`, file `src/decision/routes/telfordRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | hortonwood-30-left / approach | OK | Direction and road names match the scene; blue car from the right on Hortonwood 30, about 1.4 s away: wait. |
| 2 | hortonwood-30-left / clear | OK | Looks right and left again, then goes. |
| 3 | crow-brook-roundabout / approach | OK | Exit count and direction match the scene; white car from Hortonwood 37 has priority, about 1.5 s away. Signal is right. |
| 4 | crow-brook-roundabout / clear | OK | Looks right again, then goes. |
| 5 | hortonwood-37-pull-up / approach | OK | Mirrors, signal left; Hortonwood 37 is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | hortonwood-37-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | hortonwood-37-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | hortonwood-37-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | trench-lock-lights / approach | OK | Stop line on New Trench Road matches the scene; direction and road name right; red, stop. |
| 10 | trench-lock-lights / clear | OK | Green and clear: check, then go. |
| 11 | trench-lock-crossing / approach | OK | Signal crossing on Trench Lock as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | trench-lock-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | hadley-park-roundabout / approach | OK | Exit count and direction match the scene; black car from Hadley Park Roundabout has priority, about 1.6 s away. Signal is right. |
| 14 | hadley-park-roundabout / clear | OK | Looks right again, then goes. |
| 15 | orchard-farm-roundabout / approach | OK | Exit count and direction match the scene; silver car from Hortonwood 1 has priority, about 1.5 s away. Signal is right. |
| 16 | orchard-farm-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 97% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
