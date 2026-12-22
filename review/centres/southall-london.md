# southall-london

## southall-london-1: Southall (London): Allenby Road and Ruislip Road
Branch `claude/build-rows-92-99`, file `src/decision/routes/southallLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | allenby-pull-up / approach | Wrong | Stops 10.1 m short of the middle of Braund Avenue (right), 5 m from the front of the car to its mouth: inside HC 243's 10 m. (src/decision/routes/southallLondonRoute1.ts:60) |
| 2 | allenby-pull-up / stopped | OK | Park, then cancel the signal. |
| 3 | allenby-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 4 | allenby-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 5 | allenby-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Allenby Road; mirror, slow and stop. |
| 6 | allenby-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | ruislip-crossing / approach | OK | Signal crossing on Ruislip Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | ruislip-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | ruislip-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Ruislip Road; mirror, slow and stop. |
| 10 | ruislip-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | mansell-right / approach | OK | Turn and road names right, no earlier road on the right; white car oncoming on The Broadway, about 1.9 s away. |
| 12 | mansell-right / clear | OK | Looks into the side road, then turns. |
| 13 | fermoy-right / approach | OK | Direction and road names match the scene; blue car from the right on Fermoy Road, about 4.5 s away: wait. |
| 14 | fermoy-right / clear | OK | Looks right and left again, then goes. |
| 15 | mornington-mini / approach | OK | Direction matches the scene; black car from Allenby Road has priority, about 1.9 s away. Signal is right. |
| 16 | mornington-mini / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 67% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
