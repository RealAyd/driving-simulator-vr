# airdrie

## airdrie-1: Airdrie: Aitchison Street and Alexander Street
Branch `claude/build-rows-84-91`, file `src/decision/routes/airdrieRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | alexander-lights / approach | OK | Stop line on Aitchison Street matches the scene; direction and road name right; red, stop. |
| 2 | alexander-lights / clear | OK | Green and clear: check, then go. |
| 3 | deedes-crossing / approach | OK | Signal crossing on Deedes Street as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | deedes-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | kippen-pull-up / approach | OK | Mirrors, signal left; Kippen Street is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 6 | kippen-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | kippen-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | kippen-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | deedes-right / approach | Minor | "At the end of the road, turn right" is heard before two right turns 15 m apart (at Glencraig Street, then Deedes Street); only the second is asked about. Say it after the first. (src/decision/routes/airdrieRoute1.ts:291) |
| 10 | deedes-right / clear | OK | Looks right and left again, then goes. |
| 11 | alexander-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Alexander Street; mirror, slow and stop. |
| 12 | alexander-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | bank-street-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.9 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/airdrieRoute1.ts:403) |
| 14 | bank-street-lights / clear | OK | Green and clear: check, then go. |
| 15 | high-street-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/airdrieRoute1.ts:462) |
| 16 | high-street-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 61% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 12, Minor 4, Wrong 0
