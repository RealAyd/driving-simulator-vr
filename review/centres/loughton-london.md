# loughton-london

## loughton-london-1: Loughton: Church Hill and Border's Lane
Branch `claude/build-rows-100-107`, file `src/decision/routes/loughtonLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | church-hill-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Church Hill; mirror, slow and stop. |
| 2 | church-hill-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | rectory-mini / approach | OK | Direction matches the scene; green car from Rectory Lane has priority, about 1.6 s away. Signal is right. |
| 4 | rectory-mini / clear | OK | Looks right again, then goes. |
| 5 | rectory-pull-up / approach | OK | Mirrors, signal left; Rectory Lane is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | rectory-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | rectory-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | rectory-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | chigwell-lights / approach | OK | Stop line on Chigwell Lane matches the scene; direction and road name right; red, stop. |
| 10 | chigwell-lights / clear | OK | Green and clear: check, then go. |
| 11 | borders-crossing / approach | OK | Signal crossing on Border's Lane as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | borders-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | traps-mini / approach | Wrong | Not ahead: from Border's Lane the road ahead is Alderton Hill (first exit); Traps Hill is to the right (61 deg turn, 216 deg round). "Follow the road ahead", no signal and "there is no road to the right here" are wrong. Say turn right, or second exit; signal right (HC 186). (src/decision/routes/loughtonLondonRoute1.ts:425) |
| 14 | traps-mini / clear | OK | Looks right again, then goes. |
| 15 | high-road-right / approach | OK | Direction and road names match the scene; blue car from the right on High Road, about 1.4 s away: wait. |
| 16 | high-road-right / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 81% on traced roads (measured again here); ROUTES.md says the same. Not in routeEvidence.json because the route is unlisted: add it on listing.
Counts: OK 14, Minor 1, Wrong 1
