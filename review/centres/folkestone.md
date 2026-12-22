# folkestone

## folkestone-1: Folkestone: Castle Hill Avenue, Cheriton Road and Shorncliffe Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/folkestoneRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | bouverie-left / approach | OK | Direction and road names match the scene; white car from the right on Bouverie Road West, about 1.5 s away: wait. |
| 2 | bouverie-left / clear | OK | Looks right and left again, then goes. |
| 3 | castle-hill-south-roundabout / approach | OK | Exit count and direction match the scene; blue car from Castle Hill Avenue has priority, about 1.5 s away. Signal is right. |
| 4 | castle-hill-south-roundabout / clear | OK | Looks right again, then goes. |
| 5 | castle-hill-north-roundabout / approach | OK | Exit count and direction match the scene; black car from Shorncliffe Road has priority, about 1.9 s away. Signal is right. |
| 6 | castle-hill-north-roundabout / clear | OK | Looks right again, then goes. |
| 7 | cheriton-crossing / approach | OK | Signal crossing on Cheriton Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | cheriton-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | beachborough-lights / approach | OK | Stop line on Cheriton Road matches the scene; direction and road name right; red, stop. |
| 10 | beachborough-lights / clear | OK | Green and clear: check, then go. |
| 11 | shorncliffe-pull-up / approach | OK | Mirrors, signal left; Shorncliffe Road is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 12 | shorncliffe-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | shorncliffe-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | shorncliffe-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | earls-right / approach | OK | Turn and road names right, no earlier road on the right; green car oncoming on Shorncliffe Road, about 2.5 s away. |
| 16 | earls-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 15, Minor 1, Wrong 0
