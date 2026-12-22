# lincoln

## lincoln-1: Lincoln: Doddington Road and Kingsley Road
Branch `claude/build-seven-challenges`, file `src/decision/routes/lincolnRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | sadler-right / approach | OK | Direction and road names match the scene; white car from the right on Sadler Road, about 1.4 s away: wait. |
| 2 | sadler-right / clear | OK | Looks right and left again, then goes. |
| 3 | doddington-right / approach | OK | Direction and road names match the scene; grey car from the right on Doddington Road, about 1.8 s away: wait. |
| 4 | doddington-right / clear | OK | Looks right and left again, then goes. |
| 5 | whisby-lights / approach | OK | Stop line on Doddington Road matches the scene; direction and road name right; red, stop. |
| 6 | whisby-lights / clear | OK | Green and clear: check, then go. |
| 7 | whisby-crossing / approach | OK | Signal crossing on Whisby Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | whisby-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | whisby-pull-up / approach | OK | Mirrors, signal left; Whisby Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 10 | whisby-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | whisby-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | whisby-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | kingsley-roundabout / approach | OK | Exit count and direction match the scene; blue car from tertiary-225726855 has priority, about 1.5 s away. Signal is right. |
| 14 | kingsley-roundabout / clear | OK | Looks right again, then goes. |
| 15 | kingsley-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Kingsley Road; mirror, slow and stop. |
| 16 | kingsley-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 63% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
