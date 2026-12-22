# hornchurch-london

## hornchurch-london-1: Hornchurch: Station Lane and High Street
Branch `claude/build-rows-100-107`, file `src/decision/routes/hornchurchLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | station-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Station Lane; mirror, slow and stop. |
| 2 | station-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | billet-crossing / approach | OK | Signal crossing on High Street as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | billet-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | abbs-cross-lights / approach | OK | Stop line on High Street matches the scene; direction and road name right; red, stop. |
| 6 | abbs-cross-lights / clear | OK | Green and clear: check, then go. |
| 7 | gardens-pull-up / approach | OK | Mirrors, signal left; Abbs Cross Gardens is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 8 | gardens-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | gardens-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | gardens-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | high-street-right / approach | OK | Direction and road names match the scene; blue car from the right on High Street, about 1.6 s away: wait. |
| 12 | high-street-right / clear | OK | Looks right and left again, then goes. |
| 13 | north-street-lights / approach | OK | Stop line on High Street matches the scene; direction and road name right; red, stop. |
| 14 | north-street-lights / clear | OK | Green and clear: check, then go. |
| 15 | arm-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Station Lane; mirror, slow and stop. |
| 16 | arm-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 67% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
