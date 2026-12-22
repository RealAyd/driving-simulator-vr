# abergavenny

## abergavenny-1: Abergavenny: Monmouth Road and Hereford Road
Branch `claude/build-rows-129-136`, file `src/decision/routes/abergavennyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | monmouth-right / approach | OK | Direction and road names match the scene; white car from the right on Monmouth Road, about 1.4 s away: wait. |
| 2 | monmouth-right / clear | OK | Looks right and left again, then goes. |
| 3 | cross-street-crossing / approach | OK | Signal crossing on Cross Street as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | cross-street-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | park-road-lights / approach | OK | Stop line on Hereford Road matches the scene; direction and road name right; red, stop. |
| 6 | park-road-lights / clear | OK | Green and clear: check, then go. |
| 7 | lion-street-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lion Street; mirror, slow and stop. |
| 8 | lion-street-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | holywell-mini / approach | OK | Direction matches the scene; black car from Holywell Road has priority, about 1.4 s away. Signal is right. |
| 10 | holywell-mini / clear | OK | Looks right again, then goes. |
| 11 | monmouth-left / approach | OK | Direction and road names match the scene; red car from the right on Monmouth Road, about 1.6 s away: wait. |
| 12 | monmouth-left / clear | OK | Looks right and left again, then goes. |
| 13 | monmouth-pull-up / approach | OK | Mirrors, signal left; Monmouth Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 14 | monmouth-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | monmouth-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | monmouth-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: Minor. 54% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 15, Minor 1, Wrong 0
