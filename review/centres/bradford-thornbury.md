# bradford-thornbury

## bradford-thornbury-1: Bradford (Thornbury): Dick Lane and Leeds Road
Branch `claude/build-rows-76-83`, file `src/decision/routes/bradfordThornburyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | mid-point-lights / approach | OK | Stop line on Mid Point matches the scene; direction and road name right; red, stop. |
| 2 | mid-point-lights / clear | OK | Green and clear: check, then go. |
| 3 | dick-lane-zebra / approach | OK | The zebra is on Dick Lane as mapped; the pedestrian is on it; slow and stop. |
| 4 | dick-lane-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 5 | nottingham-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Dick Lane, about 1.7 s away. |
| 6 | nottingham-right / clear | OK | Looks into the side road, then turns. |
| 7 | leeds-road-right / approach | OK | Direction and road names match the scene; blue car from the right on Leeds Road, about 1.6 s away: wait. |
| 8 | leeds-road-right / clear | OK | Looks right and left again, then goes. |
| 9 | rushton-right / approach | OK | Turn and road names right, no earlier road on the right; cyclist oncoming on Leeds Road, about 1.5 s away. |
| 10 | rushton-right / clear | OK | Looks into the side road, then turns. |
| 11 | dick-lane-left / approach | OK | Direction and road names match the scene; black car from the right on Dick Lane, about 1.6 s away: wait. |
| 12 | dick-lane-left / clear | OK | Looks right and left again, then goes. |
| 13 | dick-lane-pull-up / approach | OK | Mirrors, signal left; Dick Lane is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 14 | dick-lane-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | dick-lane-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | dick-lane-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 63% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
