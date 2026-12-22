# st-albans

## st-albans-1: St Albans: St Peter's Street and London Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/stAlbansRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | hatfield-mini / approach | OK | Direction matches the scene; white car from Hatfield Road has priority, about 1.6 s away. Signal is right. |
| 2 | hatfield-mini / clear | OK | Looks right again, then goes. |
| 3 | st-peters-crossing / approach | OK | Signal crossing on St Peter's Street as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | st-peters-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | london-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on London Road; mirror, slow and stop. |
| 6 | london-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | lattimore-lights / approach | OK | Stop line on London Road matches the scene; direction and road name right; red, stop. |
| 8 | lattimore-lights / clear | OK | Green and clear: check, then go. |
| 9 | alma-pull-up / approach | OK | Mirrors, signal left; Alma Road is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 10 | alma-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | alma-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | alma-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | victoria-lights / approach | OK | Stop line on Victoria Street matches the scene; direction and road name right; red, stop. |
| 14 | victoria-lights / clear | OK | Green and clear: check, then go. |
| 15 | bricket-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on Victoria Street, about 1.6 s away. |
| 16 | bricket-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 76% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
