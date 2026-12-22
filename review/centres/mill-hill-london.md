# mill-hill-london

## mill-hill-london-1: Mill Hill (London): The Broadway and Bunn's Lane
Branch `claude/build-rows-44-51`, file `src/decision/routes/millHillLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | bunns-pull-up / approach | OK | Mirrors, signal left; Bunn's Lane is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 2 | bunns-pull-up / stopped | OK | Park, then cancel the signal. |
| 3 | bunns-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 4 | bunns-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 5 | broadway-crossing / approach | Minor | Answer right, but the car stops with its front 1.8 m over the stop line and its nose on the crossing. (src/decision/routes/millHillLondonRoute1.ts:167) |
| 6 | broadway-crossing / clear | OK | Green and the pedestrian across: go. |
| 7 | broadway-north-crossing / approach | Minor | Answer right, but the car stops with its front 0.9 m over the stop line, and the instruction comes only 7 m before the scene stops. (src/decision/routes/millHillLondonRoute1.ts:233) |
| 8 | broadway-north-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | parkside-right / approach | OK | Direction and road names match the scene; blue car from the right on Parkside, about 1.4 s away: wait. |
| 10 | parkside-right / clear | OK | Looks right and left again, then goes. |
| 11 | copthall-right / approach | OK | Direction and road names match the scene; red car from the right on Bunn's Lane: wait. |
| 12 | copthall-right / clear | Wrong | The right answer is go, "the red car had gone by", but it is still 17 m away on the right: its path ends there, so it never passes and vanishes in view. Run its path on along Bunn's Lane past the learner. (src/decision/routes/millHillLondonRoute1.ts:363) |
| 13 | bunns-east-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bunn's Lane; mirror, slow and stop. |
| 14 | bunns-east-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | bunns-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bunn's Lane; mirror, slow and stop. |
| 16 | bunns-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 80% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 12, Minor 3, Wrong 1
