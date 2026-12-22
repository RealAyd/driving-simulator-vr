# yeovil

## yeovil-1: Yeovil: Western Avenue and Thorne Lane
Branch `claude/build-rows-108-115`, file `src/decision/routes/yeovilRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | preston-pull-up / approach | OK | Mirrors, signal left; Preston Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 2 | preston-pull-up / stopped | OK | Park, then cancel the signal. |
| 3 | preston-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 4 | preston-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 5 | preston-roundabout / approach | OK | Exit count and direction match the scene; white car from Preston Road Roundabout has priority, about 1.5 s away. Signal is right. |
| 6 | preston-roundabout / clear | OK | Looks right again, then goes. |
| 7 | thorne-roundabout / approach | Wrong | Not ahead: Thorne Lane is to the right (116 deg turn, 234 deg round), past Higher Eastern Hill. "Second exit" is right, but the answer is no signal and a right signal is marked serious. HC 186: signal right. (src/decision/routes/yeovilRoute1.ts:232) |
| 8 | thorne-roundabout / clear | OK | Looks right again, then goes. |
| 9 | larkhill-mini / approach | OK | Direction matches the scene; red car from Larkhill Road has priority, about 1.4 s away. Signal is right. |
| 10 | larkhill-mini / clear | OK | Looks right again, then goes. |
| 11 | larkhill-crossing / approach | OK | Signal crossing on Larkhill Road as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | larkhill-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | preston-road-lights / approach | OK | Stop line on Larkhill Road matches the scene; direction and road name right; red, stop. |
| 14 | preston-road-lights / clear | OK | Green and clear: check, then go. |
| 15 | abbots-meade-right / approach | Minor | The waiting point is 15 m short of Abbots Meade in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected. (src/decision/routes/yeovilRoute1.ts:482) |
| 16 | abbots-meade-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 64% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 13, Minor 2, Wrong 1
