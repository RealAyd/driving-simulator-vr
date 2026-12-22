# lichfield

## lichfield-1: Lichfield: The Friary and St John Street
Branch `claude/build-rows-52-53`, file `src/decision/routes/lichfieldRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | walsall-right / approach | OK | Direction and road names match the scene; grey car from the right on Walsall Road, about 1.6 s away: wait. |
| 2 | walsall-right / clear | OK | Looks right and left again, then goes. |
| 3 | friary-crossing / approach | OK | Signal crossing on The Friary as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | friary-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | birmingham-pull-up / approach | OK | Mirrors, signal left; Birmingham Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 6 | birmingham-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | birmingham-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | birmingham-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | st-john-lights / approach | OK | Stop line on Birmingham Road matches the scene; direction and road name right; red, stop. |
| 10 | st-john-lights / clear | OK | Green and clear: check, then go. |
| 11 | swan-road-roundabout / approach | OK | Exit count and direction match the scene; white car from tertiary-640892174 has priority, about 1.1 s away. Signal is right. |
| 12 | swan-road-roundabout / clear | OK | Looks right again, then goes. |
| 13 | friary-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on The Friary; mirror, slow and stop. |
| 14 | friary-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | walsall-road-right / approach | OK | Turn and road names right, no earlier road on the right; white car oncoming on Western By-Pass, about 2.1 s away. |
| 16 | walsall-road-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 76% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
