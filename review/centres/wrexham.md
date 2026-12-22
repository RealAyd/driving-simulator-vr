# wrexham

## wrexham-1: Wrexham: Croesnewydd Road, Bradley Road and Ruthin Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/wrexhamRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | croesnewydd-roundabout / approach | Minor | "Turn right" is doubtful: the exit is opposite the way in (178 deg round), with the road bending about 45 deg over the junction. "Second exit" is right; check whether no signal suits better (HC 186). (src/decision/routes/wrexhamRoute1.ts:62) |
| 2 | croesnewydd-roundabout / clear | OK | Looks right again, then goes. |
| 3 | croesnewydd-crossing / approach | Minor | Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn. The person also crosses 2 m on the car's side of the stop line. (src/decision/routes/wrexhamRoute1.ts:124) |
| 4 | croesnewydd-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | bradley-right / approach | OK | Direction and road names match the scene; blue car from the right on Bradley Road, about 4.1 s away: wait. |
| 6 | bradley-right / clear | OK | Looks right and left again, then goes. |
| 7 | centenary-lights / approach | OK | Stop line on Ruthin Road matches the scene; direction and road name right; red, stop. |
| 8 | centenary-lights / clear | OK | Green and clear: check, then go. |
| 9 | ruthin-pull-up / approach | OK | Mirrors, signal left; Ruthin Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | ruthin-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | ruthin-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | ruthin-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | croesnewydd-right / approach | OK | Turn and road names right, no earlier road on the right; black car oncoming on Ruthin Road, about 2.4 s away. |
| 14 | croesnewydd-right / clear | OK | Looks into the side road, then turns. |
| 15 | western-gateway-lights / approach | OK | Stop line on Croesnewydd Road matches the scene; direction and road name right; red, stop. |
| 16 | western-gateway-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: Minor. 88% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 13, Minor 3, Wrong 0
