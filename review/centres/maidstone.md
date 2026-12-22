# maidstone

## maidstone-1: Maidstone: Loose Road and Armstrong Road
Branch `claude/build-seven-challenges`, file `src/decision/routes/maidstoneRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | armstrong-right / approach | OK | Direction and road names match the scene; white car from the right on Armstrong Road, about 1.4 s away: wait. |
| 2 | armstrong-right / clear | OK | Looks right and left again, then goes. |
| 3 | loose-lights-left / approach | OK | Stop line on Armstrong Road matches the scene; direction and road name right; red, stop. |
| 4 | loose-lights-left / clear | OK | Green and clear: check, then go. |
| 5 | loose-pull-up / approach | Wrong | Stops 4 m from the kerb, in the right-hand of its two lanes on 4-lane Loose Road, while the state says "Stopped at the kerb". Also 8.1 m past the middle of Beech Hurst Close (right), inside HC 243's 10 m. (src/decision/routes/maidstoneRoute1.ts:181) |
| 6 | loose-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | loose-move-off / check | Minor | Same spot as the pull-up: "Stopped at the kerb" while standing in the second lane. Fixing the pull-up fixes this. (src/decision/routes/maidstoneRoute1.ts:237) |
| 8 | loose-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | sheals-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Sheals Crescent; mirror, slow and stop. |
| 10 | sheals-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | tovil-pedestrian / approach | Minor | "Follow the road ahead" is said at the very point the scene stops, and Old Tovil Road ends 79 m on, where the car turns right into Loose Road with nothing said. (src/decision/routes/maidstoneRoute1.ts:337) |
| 12 | tovil-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | armstrong-lights-right / approach | OK | Stop line on Loose Road matches the scene; direction and road name right; red, stop. |
| 14 | armstrong-lights-right / clear | OK | Green and clear: check, then go. |
| 15 | armstrong-zebra / approach | OK | The zebra is on Armstrong Road as mapped; the pedestrian is on it; slow and stop. |
| 16 | armstrong-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
Route vs evidence: OK. 65% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 12, Minor 3, Wrong 1
