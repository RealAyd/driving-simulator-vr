# rotherham

## rotherham-1: Rotherham: Mangham Road and Greasbrough Street
Branch `claude/build-rows-108-115`, file `src/decision/routes/rotherhamRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | car-hill-roundabout-left / approach | OK | Exit count and direction match the scene; white car from Car Hill has priority. Signal is right. |
| 2 | car-hill-roundabout-left / clear | OK | Looks right again, then goes. |
| 3 | greasbrough-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Greasbrough Road; mirror, slow and stop. |
| 4 | greasbrough-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | hope-right / approach | Minor | The waiting point is 15 m short of Hope Street in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/rotherhamRoute1.ts:174) |
| 6 | hope-right / clear | OK | Looks into the side road, then turns. |
| 7 | tenter-left / approach | OK | Direction and road names match the scene; blue car from the right on Tenter Street, about 1.4 s away: wait. |
| 8 | tenter-left / clear | OK | Looks right and left again, then goes. |
| 9 | greasbrough-pull-up / approach | OK | Mirrors, signal left; Greasbrough Street is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | greasbrough-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | greasbrough-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | greasbrough-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | car-hill-roundabout-right / approach | OK | Exit count and direction match the scene; black car from Greasbrough Road has priority, about 1.5 s away. Signal is right. |
| 14 | car-hill-roundabout-right / clear | OK | Looks right again, then goes. |
| 15 | mangham-way-right / approach | Minor | The waiting point is 15 m short of Mangham Way in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/rotherhamRoute1.ts:467) |
| 16 | mangham-way-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 82% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 3, Wrong 0
