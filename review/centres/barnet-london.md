# barnet-london

## barnet-london-1: Barnet (London): Station Road and Meadway
Branch `claude/build-rows-37-43`, file `src/decision/routes/barnetLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | station-road-lights / approach | OK | Stop line on Great North Road matches the scene; direction and road name right; red, stop. |
| 2 | station-road-lights / clear | OK | Green and clear: check, then go. |
| 3 | station-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Station Road; mirror, slow and stop. |
| 4 | station-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | potters-lane-right / approach | OK | Direction and road names match the scene; blue car from the right on Potters Lane, about 1.6 s away: wait. |
| 6 | potters-lane-right / clear | OK | Looks right and left again, then goes. |
| 7 | meadway-pull-up / approach | OK | Mirrors, signal left; Meadway is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | meadway-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | meadway-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | meadway-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | meadway-lights / approach | OK | Stop line on Meadway matches the scene; direction and road name right; red, stop. |
| 12 | meadway-lights / clear | OK | Green and clear: check, then go. |
| 13 | underhill-crossing / approach | OK | Signal crossing on Barnet Hill as mapped, red, pedestrian crossing; mirror, stop. |
| 14 | underhill-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | raydean-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Pricklers Hill, about 1.6 s away. |
| 16 | raydean-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 99% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
