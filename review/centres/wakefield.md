# wakefield

## wakefield-1: Wakefield: Dewsbury Road and Flanshaw Lane
Branch `claude/build-rows-68-75`, file `src/decision/routes/wakefieldRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | albert-right / approach | OK | Direction and road names match the scene; white car from the right on Albert Drive, about 2.9 s away: wait. |
| 2 | albert-right / clear | OK | Looks right and left again, then goes. |
| 3 | goldsmith-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Goldsmith Avenue; mirror, slow and stop. |
| 4 | goldsmith-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | dewsbury-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Dewsbury Road; mirror, slow and stop. |
| 6 | dewsbury-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | dewsbury-pull-up / approach | Minor | "On the straight" is not right: Dewsbury Road is on a long gentle bend here (29 deg over 40 m). HC 243: avoid stopping on a bend. (src/decision/routes/wakefieldRoute1.ts:214) |
| 8 | dewsbury-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | dewsbury-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | dewsbury-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | flanshaw-lane-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Flanshaw Lane; mirror, slow and stop. |
| 12 | flanshaw-lane-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | flanshaw-way-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Flanshaw Way; mirror, slow and stop. |
| 14 | flanshaw-way-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | wilfred-right / approach | Minor | The waiting point is 14 m short of The Wilfred in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/wakefieldRoute1.ts:418) |
| 16 | wilfred-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 70% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 3, Wrong 0
