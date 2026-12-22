# blyth

## blyth-1: Blyth: Plessey Road and Broadway Circle
Branch `claude/build-rows-92-99`, file `src/decision/routes/blythRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | plessey-zebra / approach | OK | The zebra is on Plessey Road as mapped; the pedestrian is on it; slow and stop. |
| 2 | plessey-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 3 | plessey-pull-up / approach | OK | Mirrors, signal left; Plessey Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 4 | plessey-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | plessey-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | plessey-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | rotary-roundabout / approach | OK | Exit count and direction match the scene; white car from Plessey Road has priority, about 4.5 s away. Signal is right. |
| 8 | rotary-roundabout / clear | OK | Looks right again, then goes. |
| 9 | broadway-circle / approach | OK | Exit count and direction match the scene; blue car from Broadway Circle has priority, about 1.5 s away. Signal is right. |
| 10 | broadway-circle / clear | OK | Looks right again, then goes. |
| 11 | louise-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Princess Louise Road; mirror, slow and stop. |
| 12 | louise-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | union-left / approach | Wrong | The black car is not a conflict: its path turns off Union Street into Princess Louise Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Union Street. (src/decision/routes/blythRoute1.ts:403) |
| 14 | union-left / clear | OK | Looks right and left again, then goes. |
| 15 | bridge-lights / approach | OK | Stop line on Union Street matches the scene; direction and road name right; red, stop. |
| 16 | bridge-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 61% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
