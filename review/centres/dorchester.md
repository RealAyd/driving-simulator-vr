# dorchester

## dorchester-1: Dorchester: Bridport Road and Damers Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/dorchesterRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | peverell-roundabout / approach | OK | Exit count and direction match the scene; white car from Bridport Road has priority, about 1.5 s away. Signal is right. |
| 2 | peverell-roundabout / clear | OK | Looks right again, then goes. |
| 3 | bridport-crossing / approach | OK | Signal crossing on Bridport Road as mapped, red, pedestrian crossing; mirror, stop. |
| 4 | bridport-crossing / clear | OK | Green and the pedestrian across: go. |
| 5 | windsor-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on Damers Road, about 2.5 s away. |
| 6 | windsor-right / clear | OK | Looks into the side road, then turns. |
| 7 | bridport-right / approach | OK | Direction and road names match the scene; black car from the right on Bridport Road, about 3.6 s away: wait. |
| 8 | bridport-right / clear | OK | Looks right and left again, then goes. |
| 9 | whitfield-left / approach | OK | Direction and road names match the scene; green car from the right on Whitfield Road, about 1.6 s away: wait. |
| 10 | whitfield-left / clear | OK | Looks right and left again, then goes. |
| 11 | middle-farm-roundabout / approach | Wrong | Gap too big to be marked. The orange car is 63 m off, about 5.1 s from the learner's way when asked (7.9 s as written). EXAMINER-RULES section 4: under 4 s is too small at a roundabout, 4 to 6 s is never marked, yet going is dangerous. Bring the car to under 4 s. (src/decision/routes/dorchesterRoute1.ts:376) |
| 12 | middle-farm-roundabout / clear | OK | Looks right again, then goes. |
| 13 | peverell-pull-up / approach | OK | Mirrors, signal left; Peverell Avenue East is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 14 | peverell-pull-up / stopped | OK | Park, then cancel the signal. |
| 15 | peverell-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 16 | peverell-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
Route vs evidence: Minor. 74% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 14, Minor 1, Wrong 1
