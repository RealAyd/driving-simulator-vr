# nelson

## nelson-1: Nelson: Netherfield Road and Manchester Road
Branch `claude/build-seven-challenges`, file `src/decision/routes/nelsonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | netherfield-left / approach | OK | Direction and road names match the scene; white car from the right on Netherfield Road, about 1.6 s away: wait. |
| 2 | netherfield-left / clear | OK | Looks right and left again, then goes. |
| 3 | lomeshaye-mini / approach | OK | Direction matches the scene; grey car from Lomeshaye Road has priority, about 1.5 s away. Signal is right. |
| 4 | lomeshaye-mini / clear | OK | Looks right again, then goes. |
| 5 | manchester-lights / approach | OK | Stop line on Lomeshaye Road matches the scene; direction and road name right; red, stop. |
| 6 | manchester-lights / clear | OK | Green and clear: check, then go. |
| 7 | hargreaves-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Hargreaves Street; mirror, slow and stop. |
| 8 | hargreaves-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | lomeshaye-lights / approach | OK | Stop line on Lomeshaye Road matches the scene; direction and road name right; red, stop. |
| 10 | lomeshaye-lights / clear | OK | Green and clear: check, then go. |
| 11 | railway-right / approach | Minor | The waiting point is 19 m short of Railway Street in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/nelsonRoute1.ts:352) |
| 12 | railway-right / clear | OK | Looks into the side road, then turns. |
| 13 | brunswick-pull-up / approach | Wrong | Stops at the Audley Court bus stop (left): the pole is 5.9 m behind the car's middle. HC 243: not at or near a bus stop. (src/decision/routes/nelsonRoute1.ts:414) |
| 14 | brunswick-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | brunswick-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | brunswick-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 54% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 13, Minor 2, Wrong 1
