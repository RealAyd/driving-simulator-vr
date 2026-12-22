# newton-abbot

## newton-abbot-1: Newton Abbot: Torquay Road and Queen Street
Branch `claude/build-rows-100-107`, file `src/decision/routes/newtonAbbotRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | torquay-lights / approach | OK | Stop line on Brunel Road matches the scene; direction and road name right; red, stop. |
| 2 | torquay-lights / clear | OK | Green and clear: check, then go. |
| 3 | station-zebra / approach | OK | The zebra is on Station Road as mapped; the pedestrian is on it; slow and stop. |
| 4 | station-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 5 | chapel-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on The Avenue, about 1.5 s away. |
| 6 | chapel-right / clear | OK | Looks into the side road, then turns. |
| 7 | quay-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Quay Road; mirror, slow and stop. |
| 8 | quay-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | forde-right / approach | OK | Direction and road names match the scene; blue car from the right on Forde Road, about 1.6 s away: wait. |
| 10 | forde-right / clear | OK | Looks right and left again, then goes. |
| 11 | brunel-mini / approach | OK | Direction matches the scene; white car from Brunel Road has priority, about 1.4 s away. Signal is right. |
| 12 | brunel-mini / clear | OK | Looks right again, then goes. |
| 13 | brunel-pull-up / approach | OK | Mirrors, signal left; Brunel Road is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 14 | brunel-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | brunel-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | brunel-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: OK. 52% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 15, Minor 1, Wrong 0
