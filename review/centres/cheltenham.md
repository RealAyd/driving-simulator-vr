# cheltenham

## cheltenham-1: Cheltenham: Prestbury Road and Hewlett Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/cheltenhamRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | pittville-mini / approach | OK | Direction matches the scene; white car from Pittville Circus Road has priority, about 1.4 s away. Signal is right. |
| 2 | pittville-mini / clear | OK | Looks right again, then goes. |
| 3 | prestbury-crossing / approach | OK | Signal crossing on Prestbury Road as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | prestbury-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | cromwell-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on Prestbury Road, about 1.6 s away. |
| 6 | cromwell-right / clear | OK | Looks into the side road, then turns. |
| 7 | severn-pull-up / approach | OK | Mirrors, signal left; Severn Road is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 8 | severn-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | severn-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | severn-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | hewlett-right / approach | OK | Direction and road names match the scene; grey car from the right on Hewlett Road: wait. |
| 12 | hewlett-right / clear | Wrong | The right answer is go, "the grey car had gone by", but it is still 14 m away on the right: its path stops 11 m short of the junction, so it never passes and vanishes in view. Run its path on along Hewlett Road past the learner. (src/decision/routes/cheltenhamRoute1.ts:357) |
| 13 | hewlett-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Hewlett Road; mirror, slow and stop. |
| 14 | hewlett-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | all-saints-left / approach | Wrong | Two things. "At the end of the road, turn left" is said 13 m before the end of Victoria Place, where the car turns right; the left is at the next junction. And the black car turns off into All Saints Villas Road opposite, so it never comes along "the lane you were joining". (src/decision/routes/cheltenhamRoute1.ts:469) |
| 16 | all-saints-left / clear | OK | Looks right and left again, then goes. |
Route vs evidence: Minor. 52% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 13, Minor 1, Wrong 2
