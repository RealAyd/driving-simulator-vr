# greenford-horsenden-lane

## greenford-horsenden-lane-1: Greenford (Horsenden Lane): Whitton Avenue East and Greenford Road
Branch `claude/build-rows-76-83`, file `src/decision/routes/greenfordHorsendenLaneRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; white car from the right on Horsenden Lane North, about 1.5 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | melville-right / approach | OK | Direction and road names match the scene; blue car from the right on Whitton Avenue East, about 1.5 s away: wait. |
| 4 | melville-right / clear | OK | Looks right and left again, then goes. |
| 5 | whitton-mini / approach | OK | Direction matches the scene; red car from Rosewood Avenue has priority, about 2.1 s away. Signal is right. |
| 6 | whitton-mini / clear | OK | Looks right again, then goes. |
| 7 | whitton-crossing / approach | Minor | Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn. (src/decision/routes/greenfordHorsendenLaneRoute1.ts:253) |
| 8 | whitton-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | greenford-zebra / approach | OK | The zebra is on Greenford Road as mapped; the pedestrian is on it; slow and stop. |
| 10 | greenford-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 11 | horsenden-pull-up / approach | Minor | Stops 0.7 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm. (src/decision/routes/greenfordHorsendenLaneRoute1.ts:382) |
| 12 | horsenden-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | horsenden-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | horsenden-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | test-centre-right / approach | OK | Turn and road names right, no earlier road on the right; silver car oncoming on Horsenden Lane North, about 1.6 s away. |
| 16 | test-centre-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 80% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 3, Wrong 0
