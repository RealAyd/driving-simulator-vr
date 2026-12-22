# hamilton

## hamilton-1: Hamilton: Union Street and Wellhall Road
Branch `claude/build-seven-challenges`, file `src/decision/routes/hamiltonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | graham-mini / approach | Minor | "Second exit" and no signal are right, but "you were going ahead" and "ahead on to Graham Street" are not: the exit bears left about 65 deg. (src/decision/routes/hamiltonRoute1.ts:60) |
| 2 | graham-mini / clear | OK | Looks right again, then goes. |
| 3 | auchincampbell-right / approach | OK | Direction and road names match the scene; grey car from the right on Auchincampbell Road, about 1.6 s away: wait. |
| 4 | auchincampbell-right / clear | OK | Looks right and left again, then goes. |
| 5 | union-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Union Street; mirror, slow and stop. |
| 6 | union-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | wellhall-lights / approach | Minor | Direction and answer are right, but the stop puts the car on the signal crossing (the car's middle is on it); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing. (src/decision/routes/hamiltonRoute1.ts:236) |
| 8 | wellhall-lights / clear | OK | Green and clear: check, then go. |
| 9 | chantinghall-mini / approach | OK | Direction matches the scene; blue car from Ardenclutha Avenue has priority, about 1.5 s away. Signal is right. |
| 10 | chantinghall-mini / clear | OK | Looks right again, then goes. |
| 11 | chantinghall-pull-up / approach | Wrong | Stops 6 m short of the middle of Cameron Crescent (left), about 1 m from its mouth to the front of the car: inside HC 243's 10 m and across the view out of it. (src/decision/routes/hamiltonRoute1.ts:357) |
| 12 | chantinghall-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | chantinghall-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | chantinghall-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | glebe-lights / approach | OK | Stop line on Bent Road matches the scene; direction and road name right; red, stop. |
| 16 | glebe-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 57% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 12, Minor 3, Wrong 1
