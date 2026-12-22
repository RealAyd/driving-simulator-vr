# shrewsbury

## shrewsbury-1: Shrewsbury: Battlefield Way and Knights Way
Branch `claude/build-rows-108-115`, file `src/decision/routes/shrewsburyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | stafford-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Stafford Drive; mirror, slow and stop. |
| 2 | stafford-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | battlefield-roundabout / approach | Wrong | Not ahead: the third exit is to the right (100 deg turn, 222 deg round); Vanguard Way, the second, is the one ahead. "Third exit" is right, but the answer is no signal and a right signal is marked serious. HC 186: signal right. (src/decision/routes/shrewsburyRoute1.ts:108) |
| 4 | battlefield-roundabout / clear | OK | Looks right again, then goes. |
| 5 | harlescott-right / approach | OK | Direction and road names match the scene; blue car from the right on Harlescott Lane, about 2.3 s away: wait. |
| 6 | harlescott-right / clear | OK | Looks right and left again, then goes. |
| 7 | harlescott-pull-up / approach | OK | Mirrors, signal left; Harlescott Lane is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | harlescott-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | harlescott-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | harlescott-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | ellesmere-roundabout / approach | OK | Exit count and direction match the scene; black car from Ellesmere Road Roundabout has priority, about 1.5 s away. Signal is right. |
| 12 | ellesmere-roundabout / clear | OK | Looks right again, then goes. |
| 13 | archers-roundabout / approach | OK | Exit count and direction match the scene; silver car from Archers Way has priority, about 1.5 s away. Signal is right. |
| 14 | archers-roundabout / clear | OK | Looks right again, then goes. |
| 15 | knights-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Knights Way; mirror, slow and stop. |
| 16 | knights-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 69% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
