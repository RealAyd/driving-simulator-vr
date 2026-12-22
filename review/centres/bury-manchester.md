# bury-manchester

## bury-manchester-1: Bury (Manchester): Bell Lane and Wash Lane
Branch `claude/build-rows-54-59`, file `src/decision/routes/buryManchesterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | smith-emerge / approach | OK | Direction and road names match the scene; white car from the right on Brook Street, about 1.9 s away: wait. |
| 2 | smith-emerge / clear | OK | Looks right and left again, then goes. |
| 3 | bell-lane-lights / approach | OK | Stop line on Brook Street matches the scene; direction and road name right; red, stop. |
| 4 | bell-lane-lights / clear | OK | Green and clear: check, then go. |
| 5 | parsonage-mini / approach | OK | Direction matches the scene; blue car from Parsonage Street has priority, about 1.5 s away. Signal is right. |
| 6 | parsonage-mini / clear | OK | Looks right again, then goes. |
| 7 | willow-right / approach | OK | Turn and road names right, no earlier road on the right; silver car oncoming on Rochdale Old Road, about 1.6 s away. |
| 8 | willow-right / clear | OK | Looks into the side road, then turns. |
| 9 | willow-pull-up / approach | OK | Mirrors, signal left; Willow Street is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 10 | willow-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | willow-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | willow-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | wash-lane-crossing / approach | OK | Signal crossing on Wash Lane as mapped, red, pedestrian crossing; mirror, stop. |
| 14 | wash-lane-crossing / clear | OK | Green and the pedestrian across: go. |
| 15 | kenyon-emerge / approach | OK | Direction and road names match the scene; grey car from the right on Brook Street, about 1.5 s away: wait. |
| 16 | kenyon-emerge / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 78% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
