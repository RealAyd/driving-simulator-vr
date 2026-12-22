# taunton

## taunton-1: Taunton: Venture Way and Priorswood Road
Branch `claude/build-rows-76-83`, file `src/decision/routes/tauntonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | crown-close-left / approach | OK | Direction and road names match the scene; white car from the right on Venture Way, about 1.8 s away: wait. |
| 2 | crown-close-left / clear | OK | Looks right and left again, then goes. |
| 3 | venture-way-right / approach | OK | Direction and road names match the scene; blue car from the right on Venture Way, about 1.4 s away: wait. |
| 4 | venture-way-right / clear | OK | Looks right and left again, then goes. |
| 5 | priorswood-left / approach | OK | Direction and road names match the scene; black car from the right on Priorswood Road, about 1.8 s away: wait. |
| 6 | priorswood-left / clear | OK | Looks right and left again, then goes. |
| 7 | priorswood-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Priorswood Road; mirror, slow and stop. |
| 8 | priorswood-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | nerrols-roundabout / approach | Minor | Exit and signal right. The app asks "Which lane?" (right), but the car stands astride the line between the two lanes. (src/decision/routes/tauntonRoute1.ts:299) |
| 10 | nerrols-roundabout / clear | OK | Looks right again, then goes. |
| 11 | venture-way-right-turn / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Venture Way, about 2.1 s away. |
| 12 | venture-way-right-turn / clear | OK | Looks into the side road, then turns. |
| 13 | crown-close-pull-up / approach | OK | Mirrors, signal left; Crown Close is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 14 | crown-close-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | crown-close-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | crown-close-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 87% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
