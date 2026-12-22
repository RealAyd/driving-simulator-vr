# dundee

## dundee-1: Dundee: Dunsinane Avenue and Harefield Road
Branch `claude/build-rows-100-107`, file `src/decision/routes/dundeeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Direction and road names match the scene; white car from the right on Kilspindie Road, about 1.5 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | kings-cross-right / approach | OK | Direction and road names match the scene; blue car from the right on King's Cross Road, about 1.6 s away: wait. |
| 4 | kings-cross-right / clear | OK | Looks right and left again, then goes. |
| 5 | harefield-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.5 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/dundeeRoute1.ts:182) |
| 6 | harefield-lights / clear | OK | Green and clear: check, then go. |
| 7 | harefield-crossing / approach | OK | Signal crossing on Harefield Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | harefield-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | dunsinane-roundabout / approach | OK | Direction matches the scene; red car from Dunsinane Avenue has priority, about 1.5 s away. Signal is right. |
| 10 | dunsinane-roundabout / clear | OK | Looks right again, then goes. |
| 11 | dunsinane-pull-up / approach | OK | Mirrors, signal left; Dunsinane Avenue is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 12 | dunsinane-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | dunsinane-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | dunsinane-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | carlunie-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Dunsinane Avenue, about 1.7 s away. |
| 16 | carlunie-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 95% on traced roads (measured again here); ROUTES.md says the same. Not in routeEvidence.json because the route is unlisted: add it on listing.
Counts: OK 14, Minor 2, Wrong 0
