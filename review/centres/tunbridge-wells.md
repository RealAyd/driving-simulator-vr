# tunbridge-wells

## tunbridge-wells-1: Tunbridge Wells: Upper Grosvenor Road and Goods Station Road
Branch `claude/build-rows-129-136`, file `src/decision/routes/tunbridgeWellsRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | upper-grosvenor-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Upper Grosvenor Road; mirror, slow and stop. |
| 2 | upper-grosvenor-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | grosvenor-bridge-lights / approach | OK | Stop line on Upper Grosvenor Road matches the scene; direction and road name right; red, stop. |
| 4 | grosvenor-bridge-lights / clear | OK | Green and clear: check, then go. |
| 5 | quarry-zebra / approach | OK | The zebra is on Quarry Road as mapped; the pedestrian is on it; slow and stop. |
| 6 | quarry-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 7 | norman-pull-up / approach | Wrong | Stops 6.7 m past the middle of Beech Street (left), 1.5 m from its mouth to the back of the car: inside HC 243's 10 m. Also 1.8 m from the kerb. The right answer says "clear of the junctions". Needs a place at least 10 m clear, at the kerb. (src/decision/routes/tunbridgeWellsRoute1.ts:819) |
| 8 | norman-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | norman-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | norman-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | meadow-lights / approach | OK | Stop line on Goods Station Road matches the scene; direction and road name right; red, stop. |
| 12 | meadow-lights / clear | OK | Green and clear: check, then go. |
| 13 | grosvenor-mini / approach | OK | Direction matches the scene; black car from St John's Road has priority, about 1.6 s away. Signal is right. |
| 14 | grosvenor-mini / clear | OK | Looks right again, then goes. |
| 15 | park-right / approach | OK | Direction and road names match the scene; white car from the right on Upper Grosvenor Road, about 1.4 s away: wait. |
| 16 | park-right / clear | OK | Looks right and left again, then goes. |
Route vs evidence: Minor. 53% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 14, Minor 1, Wrong 1
