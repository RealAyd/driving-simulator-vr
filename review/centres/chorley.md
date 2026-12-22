# chorley

## chorley-1: Chorley: Eaves Lane and Harpers Lane
Branch `claude/build-seven-challenges`, file `src/decision/routes/chorleyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | eaves-right / approach | OK | Direction and road names match the scene; white car from the right on Eaves Lane, about 1.6 s away: wait. |
| 2 | eaves-right / clear | OK | Looks right and left again, then goes. |
| 3 | harpers-roundabout / approach | OK | Exit count and direction match the scene; grey car from Botany Brow has priority, about 1.5 s away. Signal is right. |
| 4 | harpers-roundabout / clear | OK | Looks right again, then goes. |
| 5 | harpers-zebra / approach | OK | The zebra is on Harpers Lane as mapped; the pedestrian is on it; slow and stop. |
| 6 | harpers-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 7 | clifford-crossing / approach | OK | Signal crossing on Clifford Street as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | clifford-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | lyons-roundabout / approach | Minor | Exit right. The app asks "Which lane?" (left), but the car stands astride the line between the two lanes of Shepherds Way. (src/decision/routes/chorleyRoute1.ts:317) |
| 10 | lyons-roundabout / clear | OK | Looks right again, then goes. |
| 11 | lyons-pull-up / approach | Wrong | Stops 8.2 m past the middle of Gordon Street (left), 3 m from its mouth to the back of the car: inside HC 243's 10 m, though the answer says "clear of the junctions". (src/decision/routes/chorleyRoute1.ts:379) |
| 12 | lyons-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | lyons-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | lyons-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | rossall-right / approach | Minor | The waiting point is 19 m short of Rossall Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/chorleyRoute1.ts:487) |
| 16 | rossall-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 53% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 12, Minor 3, Wrong 1
