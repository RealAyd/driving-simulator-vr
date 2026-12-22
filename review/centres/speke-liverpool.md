# speke-liverpool

## speke-liverpool-1: Speke (Liverpool): Banks Road and Window Lane
Branch `claude/build-rows-76-83`, file `src/decision/routes/spekeLiverpoolRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | skyhawk-left / approach | OK | Direction and road names match the scene; white car from the right on Banks Road, about 1.8 s away: wait. |
| 2 | skyhawk-left / clear | OK | Looks right and left again, then goes. |
| 3 | banks-pull-up / approach | Wrong | Stops on a bend (the road turns about 34 deg within 20 m either side), just past the Blackburne Street corner. HC 243: not on a bend. The answer says "on the straight". (src/decision/routes/spekeLiverpoolRoute1.ts:123) |
| 4 | banks-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | banks-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | banks-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | york-right / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 8 | york-right / clear | OK | Looks into the side road again, then turns. |
| 9 | york-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on York Street; mirror, slow and stop. |
| 10 | york-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | window-right / approach | OK | Direction and road names match the scene; blue car from the right on Banks Road, about 1.9 s away: wait. |
| 12 | window-right / clear | OK | Looks right and left again, then goes. |
| 13 | banks-mini / approach | OK | Direction matches the scene; grey car from Banks Lane has priority, about 1.5 s away. Signal is right. |
| 14 | banks-mini / clear | OK | Looks right again, then goes. |
| 15 | skyhawk-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Banks Road, about 2 s away. |
| 16 | skyhawk-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 59% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 14, Minor 1, Wrong 1
