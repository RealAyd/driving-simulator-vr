# stoke-on-trent-cobridge

## stoke-on-trent-cobridge-1: Stoke-On-Trent (Cobridge): Elder Road, Waterloo Road and Nile Street
Branch `claude/build-rows-92-99`, file `src/decision/routes/stokeOnTrentCobridgeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | elder-pull-up / approach | Wrong | Stops 11.4 m past the middle of Elm Street (right), 6 m from its mouth to the back of the car: inside HC 243's 10 m. (src/decision/routes/stokeOnTrentCobridgeRoute1.ts:59) |
| 2 | elder-pull-up / stopped | OK | Park, then cancel the signal. |
| 3 | elder-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 4 | elder-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 5 | waterloo-lights / approach | OK | Stop line on Elder Road matches the scene; direction and road name right; red, stop. |
| 6 | waterloo-lights / clear | OK | Green and clear: check, then go. |
| 7 | waterloo-crossing / approach | OK | Signal crossing on Waterloo Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | waterloo-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | waterloo-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Waterloo Road; mirror, slow and stop. |
| 10 | waterloo-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | waterloo-second-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Waterloo Road; mirror, slow and stop. |
| 12 | waterloo-second-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | nile-right / approach | OK | Direction and road names match the scene; white car from the right on Nile Street, about 3.3 s away: wait. |
| 14 | nile-right / clear | OK | Looks right and left again, then goes. |
| 15 | elder-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on North Road, about 2 s away. |
| 16 | elder-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 91% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
