# stoke-on-trent-newcastle-under-lyme

## stoke-on-trent-newcastle-under-lyme-1: Stoke-on-Trent (Newcastle-Under-Lyme): Clayton Road and Clayton Lane
Branch `claude/build-rows-76-83`, file `src/decision/routes/stokeOnTrentNewcastleUnderLymeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | lyme-drive-right / approach | OK | Direction and road names match the scene; blue car from the right on Clayton Lane, about 1.4 s away: wait. |
| 2 | lyme-drive-right / clear | OK | Looks right and left again, then goes. |
| 3 | lilleshall-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Stafford Avenue, about 1.5 s away. |
| 4 | lilleshall-right / clear | OK | Looks into the side road, then turns. |
| 5 | buckmaster-left / approach | OK | Direction and road names match the scene; black car from the right on Clayton Road, about 1.5 s away: wait. |
| 6 | buckmaster-left / clear | OK | Looks right and left again, then goes. |
| 7 | clayton-roundabout / approach | OK | Exit count and direction match the scene; white car from a519-230880804 has priority, about 2.2 s away. Signal is right. |
| 8 | clayton-roundabout / clear | OK | Looks right again, then goes. |
| 9 | seabridge-lights / approach | OK | Stop line on Clayton Road matches the scene; direction and road name right; red, stop. |
| 10 | seabridge-lights / clear | OK | Green and clear: check, then go. |
| 11 | clayton-lane-zebra / approach | OK | The zebra is on Clayton Lane as mapped; the pedestrian is on it; slow and stop. |
| 12 | clayton-lane-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 13 | clayton-lane-pull-up / approach | Minor | "On the straight" is not right: the road starts to bend (17 deg) at the stop, and the car is 0.6 m from the kerb. (src/decision/routes/stokeOnTrentNewcastleUnderLymeRoute1.ts:440) |
| 14 | clayton-lane-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | clayton-lane-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | clayton-lane-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 73% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
