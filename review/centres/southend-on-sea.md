# southend-on-sea

## southend-on-sea-1: Southend-on-Sea: East Street and Priory Crescent
Branch `claude/build-rows-129-136`, file `src/decision/routes/southendOnSeaRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | east-street-right / approach | OK | Direction and road names match the scene; white car from the right on East Street, about 2 s away: wait. |
| 2 | east-street-right / clear | OK | Looks right and left again, then goes. |
| 3 | sutton-roundabout / approach | OK | Exit count and direction match the scene; grey car from Sutton Road has priority, about 1.5 s away. Signal is right. |
| 4 | sutton-roundabout / clear | OK | Looks right again, then goes. |
| 5 | sutton-zebra / approach | OK | The zebra is on Sutton Road as mapped; the pedestrian is on it; slow and stop. |
| 6 | sutton-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 7 | priory-pull-up / approach | Minor | "On the straight" is not right: the road bends about 17 deg at the stop, 9 m past where the two one-way halves join, and the car is 0.6 m from the kerb. (src/decision/routes/southendOnSeaRoute1.ts:975) |
| 8 | priory-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | priory-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | priory-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | victoria-lights / approach | OK | Stop line on Priory Crescent matches the scene; direction and road name right; red, stop. |
| 12 | victoria-lights / clear | OK | Green and clear: check, then go. |
| 13 | east-street-lights / approach | Minor | Direction right. The app asks "Which lane?" (left), but on this 4-lane road the car is driven in the right-hand of its two lanes and turns left across the other. (src/decision/routes/southendOnSeaRoute1.ts:1767) |
| 14 | east-street-lights / clear | OK | Green and clear: check, then go. |
| 15 | tickfield-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on East Street, about 1.4 s away. |
| 16 | tickfield-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 13, Minor 3, Wrong 0
