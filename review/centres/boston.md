# boston

## boston-1: Boston: Spalding Road, West Street and London Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/bostonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | spalding-left / approach | OK | Direction and road names match the scene; white car from the right on Spalding Road, about 1.8 s away: wait. |
| 2 | spalding-left / clear | OK | Looks right and left again, then goes. |
| 3 | liquorpond-roundabout / approach | OK | Exit count and direction match the scene; blue car from Liquorpond Street Roundabout has priority, about 1.5 s away. Signal is right. |
| 4 | liquorpond-roundabout / clear | OK | Looks right again, then goes. |
| 5 | queen-street-lights / approach | OK | Stop line on Liquorpond Street matches the scene; direction and road name right; red, stop. |
| 6 | queen-street-lights / clear | OK | Green and clear: check, then go. |
| 7 | market-zebra / approach | Minor | State says "the crossing just ahead", but the zebra is round a right-hand bend of about 75 deg, 40 m off to the right when the scene stops. Answer right. (src/decision/routes/bostonRoute1.ts:250) |
| 8 | market-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 9 | london-pull-up / approach | OK | Mirrors, signal left; London Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | london-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | london-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | london-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | london-road-roundabout / approach | OK | Exit count and direction match the scene; black car from Spalding Road has priority, about 2 s away. Signal is right. |
| 14 | london-road-roundabout / clear | OK | Looks right again, then goes. |
| 15 | spalding-crossing / approach | OK | Signal crossing on Spalding Road as mapped, red, pedestrian crossing; mirror, stop. |
| 16 | spalding-crossing / clear | OK | Green and the pedestrian across: go. |
Route vs evidence: Minor. 91% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 14, Minor 2, Wrong 0
