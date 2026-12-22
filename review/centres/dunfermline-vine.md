# dunfermline-vine

## dunfermline-vine-1: Dunfermline (Vine): Garvock Hill and Halbeath Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/dunfermlineVineRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | scotland-mini / approach | OK | Direction matches the scene; white car from Garvock Hill has priority, about 3.6 s away. Signal is right. |
| 2 | scotland-mini / clear | OK | Looks right again, then goes. |
| 3 | old-kirk-mini / approach | OK | Direction matches the scene; blue car from Garvock Hill has priority, about 4.3 s away. Signal is right. |
| 4 | old-kirk-mini / clear | OK | Looks right again, then goes. |
| 5 | garvock-pull-up / approach | Minor | Stops 0.8 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm. (src/decision/routes/dunfermlineVineRoute1.ts:191) |
| 6 | garvock-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | garvock-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | garvock-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | appin-mini / approach | OK | Direction matches the scene; black car from Appin Crescent has priority, about 3 s away. Signal is right. |
| 10 | appin-mini / clear | OK | Looks right again, then goes. |
| 11 | halbeath-crossing / approach | OK | Signal crossing on Halbeath Road as mapped, red, pedestrian crossing; mirror, stop. |
| 12 | halbeath-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | halbeath-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 1 m behind the car's middle); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/dunfermlineVineRoute1.ts:420) |
| 14 | halbeath-lights / clear | OK | Green and clear: check, then go. |
| 15 | garvock-bank-right / approach | OK | Direction and road names match the scene; green car from the right on Garvock Bank, about 4.3 s away: wait. |
| 16 | garvock-bank-right / clear | OK | Looks right and left again, then goes. |
Route vs evidence: Minor. 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 13, Minor 3, Wrong 0
