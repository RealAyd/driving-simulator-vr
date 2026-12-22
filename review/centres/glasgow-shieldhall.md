# glasgow-shieldhall

## glasgow-shieldhall-1: Glasgow (Shieldhall): Renfrew Road and Shieldhall Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/glasgowShieldhallRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | renfrew-right / approach | Wrong | The white car is not a conflict: its path turns off Renfrew Road into Bogmoor Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Renfrew Road. (src/decision/routes/glasgowShieldhallRoute1.ts:62) |
| 2 | renfrew-right / clear | OK | Looks right and left again, then goes. |
| 3 | renfrew-pull-up / approach | OK | Mirrors, signal left; Renfrew Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 4 | renfrew-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | renfrew-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | renfrew-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | langlands-lights / approach | OK | Stop line on tertiary-455298083 matches the scene; direction and road name right; red, stop. |
| 8 | langlands-lights / clear | OK | Green and clear: check, then go. |
| 9 | langlands-zebra / approach | OK | The zebra is on Langlands Drive as mapped; the pedestrian is on it; slow and stop. |
| 10 | langlands-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 11 | shieldhall-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.9 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/glasgowShieldhallRoute1.ts:355) |
| 12 | shieldhall-lights / clear | OK | Green and clear: check, then go. |
| 13 | kings-inch-roundabout / approach | OK | Exit count and direction match the scene; grey car from primary-2087 has priority, about 1.5 s away. Signal is right. |
| 14 | kings-inch-roundabout / clear | OK | Looks right again, then goes. |
| 15 | bogmoor-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on Renfrew Road, about 1.4 s away. |
| 16 | bogmoor-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 60% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
