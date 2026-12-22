# gateshead

## gateshead-1: Gateshead: Wellington Road and Dunston Bank
Branch `claude/build-rows-60-67`, file `src/decision/routes/gatesheadRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | wellington-left / approach | OK | Direction and road names match the scene; white car from the right on Wellington Road, about 1.5 s away: wait. |
| 2 | wellington-left / clear | OK | Looks right and left again, then goes. |
| 3 | wellington-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Wellington Road; mirror, slow and stop. |
| 4 | wellington-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | dunston-pull-up / approach | OK | Mirrors, signal left; Dunston Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | dunston-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | dunston-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | dunston-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | dunston-bank-lights / approach | OK | Stop line on Park Terrace matches the scene; direction and road name right; red, stop. |
| 10 | dunston-bank-lights / clear | OK | Green and clear: check, then go. |
| 11 | knightside-mini / approach | Minor | "Turn right" is doubtful: the exit is opposite the way in (182 deg round, 23 deg off straight at the junction, then the road curves right). Check whether "second exit" with no signal suits better (HC 186). (src/decision/routes/gatesheadRoute1.ts:342) |
| 12 | knightside-mini / clear | OK | Looks right again, then goes. |
| 13 | ellison-zebra / approach | OK | The zebra is on Ellison Road as mapped; the pedestrian is on it; slow and stop. |
| 14 | ellison-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 15 | waterside-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Wellington Road, about 1.5 s away. |
| 16 | waterside-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 59% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 14, Minor 2, Wrong 0
