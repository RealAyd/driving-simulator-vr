# york

## york-1: York: Jockey Lane and New Lane
Branch `claude/build-rows-76-83`, file `src/decision/routes/yorkRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | jockey-roundabout / approach | Wrong | Exit number wrong. The scene's roundabout has three arms: from Monks Cross Drive the ways out are Jockey Lane (left), then Jockey Lane (right). The right turn is the second exit, not "the third exit" (instruction, title, where). (src/decision/routes/yorkRoute1.ts:61) |
| 2 | jockey-roundabout / clear | OK | Looks right again, then goes. |
| 3 | jockey-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Jockey Lane; mirror, slow and stop. |
| 4 | jockey-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | new-lane-mini / approach | OK | Direction matches the scene; red car from New Lane has priority, about 1.4 s away. Signal is right. |
| 6 | new-lane-mini / clear | OK | Looks right again, then goes. |
| 7 | new-lane-pull-up / approach | OK | Mirrors, signal left; New Lane is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | new-lane-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | new-lane-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | new-lane-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | malton-lights / approach | OK | Stop line on New Lane matches the scene; direction and road name right; red, stop. |
| 12 | malton-lights / clear | OK | Green and clear: check, then go. |
| 13 | malton-roundabout / approach | OK | Exit count and direction match the scene; blue car from primary-4446127 has priority, about 2.2 s away. Signal is right. |
| 14 | malton-roundabout / clear | OK | Looks right again, then goes. |
| 15 | monks-cross-crossing / approach | Minor | Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn. (src/decision/routes/yorkRoute1.ts:467) |
| 16 | monks-cross-crossing / clear | OK | Green and the pedestrian across: go. |
Route vs evidence: OK. 92% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
