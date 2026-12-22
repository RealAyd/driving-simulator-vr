# heckmondwike

## heckmondwike-1: Heckmondwike: High Street and Westgate
Branch `claude/build-rows-121-128`, file `src/decision/routes/heckmondwikeRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | cawley-right / approach | OK | Turn and road names right, no earlier road on the right; white car oncoming on High Street, about 1.5 s away. |
| 2 | cawley-right / clear | OK | Looks into the side road, then turns. |
| 3 | birkhead-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Birkhead Street; mirror, slow and stop. |
| 4 | birkhead-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | church-lane-left / approach | OK | Direction and road names match the scene; blue car from the right on High Street, about 1.6 s away: wait. |
| 6 | church-lane-left / clear | OK | Looks right and left again, then goes. |
| 7 | westgate-crossing / approach | OK | Signal crossing on Westgate as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | westgate-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | wormald-pull-up / approach | OK | Mirrors, signal left; Wormald Street is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 10 | wormald-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | wormald-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | wormald-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | union-mini / approach | OK | Direction matches the scene; black car from service-120170242-0 has priority, about 1.6 s away. Signal is right. |
| 14 | union-mini / clear | OK | Looks right again, then goes. |
| 15 | market-place-lights / approach | OK | Stop line on Market Place matches the scene; direction and road name right; red, stop. |
| 16 | market-place-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 52% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 15, Minor 1, Wrong 0
