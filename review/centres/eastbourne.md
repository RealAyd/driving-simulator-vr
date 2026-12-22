# eastbourne

## eastbourne-1: Eastbourne: Royal Parade and Seaside
Branch `claude/build-seven-challenges`, file `src/decision/routes/eastbourneRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | sovereign-roundabout / approach | OK | Exit count and direction match the scene; white car from Sovereign Roundabout has priority, about 1.5 s away. Signal is right. |
| 2 | sovereign-roundabout / clear | OK | Looks right again, then goes. |
| 3 | royal-parade-zebra / approach | OK | The zebra is on Royal Parade as mapped; the pedestrian is on it; slow and stop. |
| 4 | royal-parade-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 5 | royal-parade-pull-up / approach | Wrong | Stops at the mouth of Channel View Road, opposite it (the junction is 3.4 m behind the car's middle, on the right). HC 243: not opposite or within 10 m of a junction. (src/decision/routes/eastbourneRoute1.ts:186) |
| 6 | royal-parade-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | royal-parade-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | royal-parade-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | seaside-lights / approach | OK | Stop line on Beamsley Road matches the scene; direction and road name right; red, stop. |
| 10 | seaside-lights / clear | OK | Green and clear: check, then go. |
| 11 | seaside-crossing / approach | OK | Signal crossing on Seaside as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | seaside-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | seaside-roundabout / approach | OK | Exit count and direction match the scene; grey car from Seaside Roundabout has priority, about 1.5 s away. Signal is right. |
| 14 | seaside-roundabout / clear | OK | Looks right again, then goes. |
| 15 | lottbridge-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lottbridge Drove; mirror, slow and stop. |
| 16 | lottbridge-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 81% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
