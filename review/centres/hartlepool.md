# hartlepool

## hartlepool-1: Hartlepool: Burn Road and Stockton Road
Branch `claude/build-rows-108-115`, file `src/decision/routes/hartlepoolRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | mainsforth-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Mainsforth Terrace; mirror, slow and stop. |
| 2 | mainsforth-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | burn-road-roundabout / approach | OK | Exit count and direction match the scene; white car from a689-1446119277 has priority, about 1.5 s away. Signal is right. |
| 4 | burn-road-roundabout / clear | OK | Looks right again, then goes. |
| 5 | york-road-roundabout / approach | OK | Exit count and direction match the scene; black car from b1277-4742060 has priority. Signal is right. |
| 6 | york-road-roundabout / clear | OK | Looks right again, then goes. |
| 7 | oxford-road-lights / approach | OK | Stop line on Stockton Road matches the scene; direction and road name right; red, stop. |
| 8 | oxford-road-lights / clear | OK | Green and clear: check, then go. |
| 9 | southburn-right / approach | Wrong | The blue car is not a conflict: its path turns off Stockton Road into Southburn Terrace, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Stockton Road. (src/decision/routes/hartlepoolRoute1.ts:296) |
| 10 | southburn-right / clear | OK | Looks right and left again, then goes. |
| 11 | burn-road-lights / approach | Wrong | There is no junction here: these lights are a pedestrian crossing (crossing 25 m past the stop line, no side road). "Traffic lights, ahead" and the fault "with traffic crossing in front" are false. Make it a pedestrian crossing, or move it to junction lights. (src/decision/routes/hartlepoolRoute1.ts:360) |
| 12 | burn-road-lights / clear | OK | Green and clear: check, then go. |
| 13 | burn-pull-up / approach | OK | Mirrors, signal left; Burn Road is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 14 | burn-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | burn-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | burn-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 76% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 1, Wrong 2
