# weston-super-mare

## weston-super-mare-1: Weston-super-Mare: Drove Road and Locking Road
Branch `claude/build-rows-108-115`, file `src/decision/routes/westonSuperMareRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | sunnyside-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Sunnyside Road North; mirror, slow and stop. |
| 2 | sunnyside-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | drove-pull-up / approach | OK | Mirrors, signal left; Drove Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 4 | drove-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | drove-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | drove-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | hildesheim-crossing / approach | Minor | "Follow the road ahead" is the last thing said before the roundabout 10 m past the crossing, where the car takes the third exit. The crossing decision is right. (src/decision/routes/westonSuperMareRoute1.ts:216) |
| 8 | hildesheim-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | locking-road-lights / approach | OK | Stop line on Locking Road matches the scene; direction and road name right; red, stop. |
| 10 | locking-road-lights / clear | OK | Green and clear: check, then go. |
| 11 | drove-roundabout / approach | OK | Exit count and direction match the scene; white car from a370-38133460 has priority, about 1.5 s away. Signal is right. |
| 12 | drove-roundabout / clear | OK | Looks right again, then goes. |
| 13 | addicott-right / approach | Minor | The waiting point is 15 m short of Addicott Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/westonSuperMareRoute1.ts:404) |
| 14 | addicott-right / clear | OK | Looks into the side road, then turns. |
| 15 | sunnyside-right / approach | Wrong | The blue car is not a conflict: its path turns off Sunnyside Road North into Addicott Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Sunnyside Road North. (src/decision/routes/westonSuperMareRoute1.ts:464) |
| 16 | sunnyside-right / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 77% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 12, Minor 3, Wrong 1
