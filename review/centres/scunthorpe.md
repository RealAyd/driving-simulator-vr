# scunthorpe

## scunthorpe-1: Scunthorpe: Normanby Road and Frodingham Road
Branch `claude/build-rows-100-107`, file `src/decision/routes/scunthorpeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | centre-exit / approach | OK | Direction and road names match the scene; blue car from the right on Warren Road, about 1.4 s away: wait. |
| 2 | centre-exit / clear | OK | Looks right and left again, then goes. |
| 3 | sheffield-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Normanby Road, about 1.6 s away. |
| 4 | sheffield-right / clear | OK | Looks into the side road, then turns. |
| 5 | mulgrave-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Mulgrave Street South; mirror, slow and stop. |
| 6 | mulgrave-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | parkinson-left / approach | OK | Direction and road names match the scene; black car from the right on Frodingham Road, about 1.5 s away: wait. |
| 8 | parkinson-left / clear | OK | Looks right and left again, then goes. |
| 9 | frodingham-pull-up / approach | OK | Mirrors, signal left; Frodingham Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 10 | frodingham-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | frodingham-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | frodingham-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | frodingham-crossing / approach | OK | Signal crossing on Frodingham Road as mapped, red, pedestrian crossing; mirror, stop. |
| 14 | frodingham-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | warren-mini / approach | OK | Direction matches the scene; white car from Normanby Road has priority, about 1.6 s away. Signal is right. |
| 16 | warren-mini / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 57% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 15, Minor 1, Wrong 0
