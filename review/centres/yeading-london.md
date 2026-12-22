# yeading-london

## yeading-london-1: Yeading (London): Willow Tree Lane and Yeading Lane
Branch `claude/build-rows-100-107`, file `src/decision/routes/yeadingLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | parkway-roundabout / approach | OK | Exit count and direction match the scene; white car from Willow Tree Lane has priority, about 1.8 s away. Signal is right. |
| 2 | parkway-roundabout / clear | OK | Looks right again, then goes. |
| 3 | willow-tree-pull-up / approach | OK | Mirrors, signal left; Willow Tree Lane is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 4 | willow-tree-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | willow-tree-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | willow-tree-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | yeading-fork-right / approach | OK | Direction and road names match the scene; blue car from the right on Yeading Lane, about 1.1 s away: wait. |
| 8 | yeading-fork-right / clear | OK | Looks right and left again, then goes. |
| 9 | yeading-lights / approach | OK | Stop line on Yeading Lane matches the scene; direction and road name right; red, stop. |
| 10 | yeading-lights / clear | OK | Green and clear: check, then go. |
| 11 | willow-tree-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Willow Tree Lane; mirror, slow and stop. |
| 12 | willow-tree-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | parkway-roundabout-back / approach | OK | Exit count and direction match the scene; black car from Willow Tree Lane has priority, about 1.8 s away. Signal is right. |
| 14 | parkway-roundabout-back / clear | OK | Looks right again, then goes. |
| 15 | cygnet-mini / approach | OK | Direction matches the scene; pedestrian from Driving Test Centre has priority. Signal is right. |
| 16 | cygnet-mini / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 68% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
