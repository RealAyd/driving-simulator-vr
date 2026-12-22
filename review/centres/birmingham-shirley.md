# birmingham-shirley

## birmingham-shirley-1: Birmingham (Shirley): Stratford Road and Marshall Lake Road
Branch `claude/build-rows-37-43`, file `src/decision/routes/birminghamShirleyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; red car from the right on Stratford Road, about 1.4 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | stratford-crossing / approach | OK | Signal crossing on Stratford Road as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | stratford-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | stratford-roundabout / approach | OK | Exit count and direction match the scene; blue car from Stratford Road has priority, about 1.5 s away. Signal is right. |
| 6 | stratford-roundabout / clear | OK | Looks right again, then goes. |
| 7 | foxcote-roundabout / approach | OK | Exit count and direction match the scene; white car from Foxcote Drive has priority, about 1.4 s away. Signal is right. |
| 8 | foxcote-roundabout / clear | OK | Looks right again, then goes. |
| 9 | longmore-lights / approach | OK | Stop line on Marshall Lake Road matches the scene; direction and road name right; red, stop. |
| 10 | longmore-lights / clear | OK | Green and clear: check, then go. |
| 11 | union-roundabout / approach | OK | Exit count and direction match the scene; black car from Longmore Road has priority, about 2.6 s away. Signal is right. |
| 12 | union-roundabout / clear | OK | Looks right again, then goes. |
| 13 | union-pull-up / approach | OK | Mirrors, signal left; Union Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 14 | union-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | union-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | union-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: Minor. 91% by the checker and routeEvidence.json; ROUTES.md line 56 says 90%.
Counts: OK 15, Minor 1, Wrong 0
