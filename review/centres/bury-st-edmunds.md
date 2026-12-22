# bury-st-edmunds

## bury-st-edmunds-1: Bury St Edmunds: Tayfen Road and Parkway
Branch `claude/build-rows-54-59`, file `src/decision/routes/buryStEdmundsRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | tayfen-mini / approach | OK | Direction matches the scene; white car from Tayfen Road has priority, about 1.4 s away. Signal is right. |
| 2 | tayfen-mini / clear | OK | Looks right again, then goes. |
| 3 | station-hill-right / approach | OK | Direction and road names match the scene; grey car from the right on Out Northgate, about 1.8 s away: wait. |
| 4 | station-hill-right / clear | OK | Looks right and left again, then goes. |
| 5 | tayfen-roundabout / approach | Wrong | Exit number and signal wrong. In the scene Ipswich Street (two-way) is the first way out; Tayfen Road west is the second and straight on (5 deg). Say "second exit", interior mirror, no signal on the approach (HC 186); a left signal says Ipswich Street. ROUTES.md line 45 counts three arms: there are four. (src/decision/routes/buryStEdmundsRoute1.ts:190) |
| 6 | tayfen-roundabout / clear | OK | Looks right again, then goes. |
| 7 | parkway-pull-up / approach | Minor | Stops 0.7 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm. (src/decision/routes/buryStEdmundsRoute1.ts:252) |
| 8 | parkway-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | parkway-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | parkway-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | kings-roundabout / approach | OK | Exit count and direction match the scene; black car from primary-923199991 has priority, about 1.4 s away. Signal is right. |
| 12 | kings-roundabout / clear | OK | Looks right again, then goes. |
| 13 | risbygate-roundabout / approach | OK | Exit count and direction match the scene; green car from primary-920972231 has priority, about 1.6 s away. Signal is right. |
| 14 | risbygate-roundabout / clear | OK | Looks right again, then goes. |
| 15 | parkway-crossing / approach | OK | Signal crossing on Parkway North as mapped, red, pedestrian crossing; mirror, stop. |
| 16 | parkway-crossing / clear | OK | Green and the pedestrian across: go. |
Route vs evidence: OK. 86% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
