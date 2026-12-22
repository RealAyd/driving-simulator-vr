# edinburgh-musselburgh

## edinburgh-musselburgh-1: Edinburgh (Musselburgh): Newhailes Road and Newcraighall
Branch `claude/build-rows-60-67`, file `src/decision/routes/edinburghMusselburghRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; white car from the right on Newhailes Road, about 1.5 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | clayknowes-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.7 m behind the car's middle); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/edinburghMusselburghRoute1.ts:126) |
| 4 | clayknowes-lights / clear | OK | Green and clear: check, then go. |
| 5 | newhailes-pull-up / approach | OK | Mirrors, signal left; Newhailes Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | newhailes-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | newhailes-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | newhailes-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | bauld-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Whitehill Street, about 1.5 s away. |
| 10 | bauld-right / clear | OK | Looks into the side road, then turns. |
| 11 | whitehill-left / approach | OK | Direction and road names match the scene; blue car from the right on Whitehill Street, about 1.5 s away: wait. |
| 12 | whitehill-left / clear | OK | Looks right and left again, then goes. |
| 13 | newhailes-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Newhailes Road; mirror, slow and stop. |
| 14 | newhailes-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | olive-bank-roundabout / approach | OK | Exit count and direction match the scene; silver car from Newhailes Road has priority, about 1.5 s away. Signal is right. |
| 16 | olive-bank-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 80% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
