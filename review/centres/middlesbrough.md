# middlesbrough

## middlesbrough-1: Middlesbrough: South Bank Road and Sotherby Road
Branch `claude/build-rows-44-51`, file `src/decision/routes/middlesbroughRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | sotherby-left / approach | OK | Direction and road names match the scene; black car from the right on Sotherby Road, about 1.4 s away: wait. |
| 2 | sotherby-left / clear | OK | Looks right and left again, then goes. |
| 3 | telford-pedestrian / approach | Minor | "Follow the road ahead" is the last thing said before Telford Road ends, where the car turns left into South Bank Road. Answer right. (src/decision/routes/middlesbroughRoute1.ts:119) |
| 4 | telford-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | south-bank-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on South Bank Road; mirror, slow and stop. |
| 6 | south-bank-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | cargo-fleet-lights / approach | OK | Stop line on South Bank Road matches the scene; direction and road name right; red, stop. |
| 8 | cargo-fleet-lights / clear | OK | Green and clear: check, then go. |
| 9 | cargo-fleet-pull-up / approach | OK | Mirrors, signal left; Cargo Fleet Lane is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 10 | cargo-fleet-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | cargo-fleet-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | cargo-fleet-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | sotherby-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Sotherby Road; mirror, slow and stop. |
| 14 | sotherby-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | sotherby-east-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Sotherby Road; mirror, slow and stop. |
| 16 | sotherby-east-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 89% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 2, Wrong 0
