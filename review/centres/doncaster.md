# doncaster

## doncaster-1: Doncaster: Thorne Road and Barnby Dun Road
Branch `claude/build-rows-60-67`, file `src/decision/routes/doncasterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leger-right / approach | OK | Direction and road names match the scene; white car from the right on Leger Way, about 5.2 s away: wait. |
| 2 | leger-right / clear | Wrong | The right answer is go, "the white car had gone by", but it is still 15 m away on the right, about 1.3 s from crossing the learner's way. Move the clear point to where it has passed. (src/decision/routes/doncasterRoute1.ts:63) |
| 3 | wheatley-hall-roundabout / approach | OK | Exit count and direction match the scene; grey car from trunk-26172108 has priority, about 1.5 s away. Signal is right. |
| 4 | wheatley-hall-roundabout / clear | OK | Looks right again, then goes. |
| 5 | clay-lane-roundabout / approach | OK | Exit count and direction match the scene; blue car from Clay Lane Roundabout has priority, about 1.5 s away. Signal is right. |
| 6 | clay-lane-roundabout / clear | OK | Looks right again, then goes. |
| 7 | barnby-dun-pull-up / approach | OK | Mirrors, signal left; Barnby Dun Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 8 | barnby-dun-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | barnby-dun-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | barnby-dun-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | thorne-road-mini / approach | OK | Direction matches the scene; red car from Thorne Road has priority, about 1.4 s away. Signal is right. |
| 12 | thorne-road-mini / clear | OK | Looks right again, then goes. |
| 13 | thorne-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Thorne Road; mirror, slow and stop. |
| 14 | thorne-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | leger-way-roundabout / approach | OK | Direction matches the scene; silver car from trunk-32799051 has priority, about 1.5 s away. Signal is right. |
| 16 | leger-way-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 96% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
