# letchworth

## letchworth-1: Letchworth: Baldock Road and Pixmore Avenue
Branch `claude/build-rows-121-128`, file `src/decision/routes/letchworthRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | baldock-right / approach | OK | Direction and road names match the scene; white car from the right on Baldock Road, about 1.6 s away: wait. |
| 2 | baldock-right / clear | OK | Looks right and left again, then goes. |
| 3 | baldock-crossing / approach | OK | Signal crossing on Baldock Road as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | baldock-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | norton-way-lights / approach | OK | Stop line on Baldock Road matches the scene; direction and road name right; red, stop. |
| 6 | norton-way-lights / clear | OK | Green and clear: check, then go. |
| 7 | pixmore-way-roundabout / approach | OK | Exit count and direction match the scene; blue car from Pixmore Way has priority, about 1.5 s away. Signal is right. |
| 8 | pixmore-way-roundabout / clear | OK | Looks right again, then goes. |
| 9 | hillshott-mini / approach | Minor | "At the mini-roundabout" is said 18 m before an earlier mini-roundabout (Gernon Road), so it names the wrong one first. The same words fit both. (src/decision/routes/letchworthRoute1.ts:314) |
| 10 | hillshott-mini / clear | OK | Looks right again, then goes. |
| 11 | pixmore-right / approach | OK | Turn and road names right, no earlier road on the right; orange car oncoming on Works Road, about 1.5 s away. |
| 12 | pixmore-right / clear | OK | Looks into the side road, then turns. |
| 13 | pixmore-pull-up / approach | Wrong | Stops at the Phoenix Park bus stop (left; the pole is 0.6 m behind the car's middle), and 7 m past the mouth of Wissen Drive (left). HC 243: not at a bus stop, nor within 10 m of a junction. (src/decision/routes/letchworthRoute1.ts:440) |
| 14 | pixmore-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | pixmore-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | pixmore-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 68% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
