# barnsley

## barnsley-1: Barnsley: Pogmoor Road and Gawber Road
Branch `claude/build-rows-60-67`, file `src/decision/routes/barnsleyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | pogmoor-right / approach | OK | Direction and road names match the scene; white car from the right on Pogmoor Road, about 4.9 s away: wait. |
| 2 | pogmoor-right / clear | Wrong | The right answer is go, "the white car had gone by", but it is still 12 m away on the right, about 1 s from crossing the learner's way. Move the clear point to where it has passed. (src/decision/routes/barnsleyRoute1.ts:60) |
| 3 | pogmoor-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Pogmoor Road; mirror, slow and stop. |
| 4 | pogmoor-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | gawber-road-lights / approach | OK | Stop line on Pogmoor Road matches the scene; direction and road name right; red, stop. |
| 6 | gawber-road-lights / clear | OK | Green and clear: check, then go. |
| 7 | gawber-pull-up / approach | Wrong | Stops where a bus stands: the Gawber Road/Rowland Road bus stop pole (left) is 9.7 m ahead. HC 243: not at or near a bus stop. (src/decision/routes/barnsleyRoute1.ts:238) |
| 8 | gawber-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | gawber-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | gawber-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | intake-left / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 12 | intake-left / clear | OK | Looks into the side road again, then turns. |
| 13 | intake-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Intake Lane; mirror, slow and stop. |
| 14 | intake-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | pogmoor-left / approach | OK | Direction and road names match the scene; grey car from the right on Pogmoor Road, about 1.5 s away: wait. |
| 16 | pogmoor-left / clear | OK | Looks right and left again, then goes. |
Route vs evidence: Minor. 54% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 13, Minor 1, Wrong 2
