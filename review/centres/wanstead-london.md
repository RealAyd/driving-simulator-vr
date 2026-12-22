# wanstead-london

## wanstead-london-1: Wanstead: High Street and Hollybush Hill
Branch `claude/build-rows-54-59`, file `src/decision/routes/wansteadRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | yard-emerge / approach | OK | Direction and road names match the scene; white car from the right on Hermon Hill, about 1.8 s away: wait. |
| 2 | yard-emerge / clear | OK | Looks right and left again, then goes. |
| 3 | high-street-zebra / approach | OK | The zebra is on High Street as mapped; the pedestrian is on it; slow and stop. |
| 4 | high-street-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 5 | spratt-hall-right / approach | OK | Turn and road names right, no earlier road on the right; silver car oncoming on Cambridge Park, about 1.6 s away. |
| 6 | spratt-hall-right / clear | OK | Looks into the side road, then turns. |
| 7 | new-wanstead-pull-up / approach | OK | Mirrors, signal left; New Wanstead is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 8 | new-wanstead-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | new-wanstead-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | new-wanstead-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | green-man-lights / approach | OK | Stop line on Hollybush Hill matches the scene; direction and road name right; red, stop. |
| 12 | green-man-lights / clear | OK | Green and clear: check, then go. |
| 13 | hollybush-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Hollybush Hill; mirror, slow and stop. |
| 14 | hollybush-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | high-street-lights / approach | OK | Stop line on Hollybush Hill matches the scene; direction and road name right; red, stop. |
| 16 | high-street-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 75% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
