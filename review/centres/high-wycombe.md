# high-wycombe

## high-wycombe-1: High Wycombe: John Hall Way, Cressex Road and Marlow Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/highWycombeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | crest-road-lights / approach | Minor | The app asks "Which lane?" with left as the answer, but on this 4-lane road the car is driven in the right-hand of its two lanes. (src/decision/routes/highWycombeRoute1.ts:61) |
| 2 | crest-road-lights / clear | OK | Green and clear: check, then go. |
| 3 | holmers-farm-roundabout / approach | OK | Exit count and direction match the scene; white car from Cressex Link has priority, about 2 s away. Signal is right. |
| 4 | holmers-farm-roundabout / clear | OK | Looks right again, then goes. |
| 5 | cressex-lights / approach | OK | Stop line on Cressex Link matches the scene; direction and road name right; red, stop. |
| 6 | cressex-lights / clear | OK | Green and clear: check, then go. |
| 7 | cressex-zebra / approach | OK | The zebra is on Cressex Road as mapped; the pedestrian is on it; slow and stop. |
| 8 | cressex-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 9 | marlow-mini / approach | OK | Direction matches the scene; blue car from tertiary-1122867668 has priority, about 1.5 s away. Signal is right. |
| 10 | marlow-mini / clear | OK | Looks right again, then goes. |
| 11 | marlow-pull-up / approach | Wrong | Stops 1.8 m from the kerb (3 lanes of 3.2 m, car 2.1 m left of the middle) while the state says "Stopped at the kerb". EXAMINER-RULES section 7: over 90 cm is serious. Pull in to within 45 cm. (src/decision/routes/highWycombeRoute1.ts:366) |
| 12 | marlow-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | marlow-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | marlow-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | marlow-hill-lights / approach | OK | Stop line on Marlow Road matches the scene; direction and road name right; red, stop. |
| 16 | marlow-hill-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: Minor. 87% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 13, Minor 2, Wrong 1
