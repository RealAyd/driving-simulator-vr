# luton

## luton-1: Luton: Castle Street and Dallow Road
Branch `claude/build-rows-54-59`, file `src/decision/routes/lutonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | stuart-place-emerge / approach | OK | Direction and road names match the scene; white car from the right on Adelaide Street, about 1.5 s away: wait. |
| 2 | stuart-place-emerge / clear | OK | Looks right and left again, then goes. |
| 3 | dumfries-emerge / approach | OK | Direction and road names match the scene; silver car from the right on Chapel Street, about 1.6 s away: wait. |
| 4 | dumfries-emerge / clear | OK | Looks right and left again, then goes. |
| 5 | castle-lights / approach | OK | Stop line on Castle Street matches the scene; direction and road name right; red, stop. |
| 6 | castle-lights / clear | OK | Green and clear: check, then go. |
| 7 | castle-roundabout / approach | OK | Exit count and direction match the scene; blue car from a505-688510646 has priority. Signal is right. |
| 8 | castle-roundabout / clear | OK | Looks right again, then goes. |
| 9 | dallow-crossing / approach | OK | Signal crossing on Dallow Road as mapped, red, pedestrian crossing; mirror, stop. |
| 10 | dallow-crossing / clear | OK | Green and the pedestrian across: go. |
| 11 | brantwood-pull-up / approach | Minor | Stops about 1 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm. (src/decision/routes/lutonRoute1.ts:383) |
| 12 | brantwood-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | brantwood-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | brantwood-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | adelaide-right / approach | OK | Turn and road names right, no earlier road on the right; black car oncoming on Cardiff Road, about 1.5 s away. |
| 16 | adelaide-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 82% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
