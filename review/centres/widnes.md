# widnes

## widnes-1: Widnes: Ditchfield Road and Hale Road
Branch `claude/build-rows-108-115`, file `src/decision/routes/widnesRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | ditchfield-right / approach | OK | Direction and road names match the scene; blue car from the right on Ditchfield Road, about 2.3 s away: wait. |
| 2 | ditchfield-right / clear | OK | Looks right and left again, then goes. |
| 3 | hale-road-lights / approach | OK | Stop line on Ditchfield Road matches the scene; direction and road name right; red, stop. |
| 4 | hale-road-lights / clear | OK | Green and clear: check, then go. |
| 5 | marshgate-mini / approach | Wrong | The white car is not a conflict: it comes from Marshgate and leaves by Hale Road behind the learner, before the learner's way in, so it never crosses in front (nearest about 3 m). Going is marked dangerous. It should go round past the learner. (src/decision/routes/widnesRoute1.ts:183) |
| 6 | marshgate-mini / clear | OK | Looks right again, then goes. |
| 7 | st-michaels-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Saint Michael's Road; mirror, slow and stop. |
| 8 | st-michaels-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | ditchfield-road-lights / approach | OK | Stop line on Saint Michael's Road matches the scene; direction and road name right; red, stop. |
| 10 | ditchfield-road-lights / clear | OK | Green and clear: check, then go. |
| 11 | ditchfield-pull-up / approach | OK | Mirrors, signal left; Ditchfield Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 12 | ditchfield-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | ditchfield-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | ditchfield-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | centre-right / approach | Minor | The waiting point is 15 m short of the test centre's way in in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/widnesRoute1.ts:463) |
| 16 | centre-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 81% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
