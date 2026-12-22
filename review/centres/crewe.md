# crewe

## crewe-1: Crewe: Nantwich Road and Edleston Road
Branch `claude/build-rows-129-136`, file `src/decision/routes/creweRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | walthall-left / approach | OK | Direction and road names match the scene; red car from the right on Walthall Street, about 1.4 s away: wait. |
| 2 | walthall-left / clear | OK | Looks right and left again, then goes. |
| 3 | nantwich-left / approach | OK | Direction and road names match the scene; blue car from the right on Nantwich Road, about 1.4 s away: wait. |
| 4 | nantwich-left / clear | OK | Looks right and left again, then goes. |
| 5 | edleston-lights / approach | OK | Stop line on Nantwich Road matches the scene; direction and road name right; red, stop. |
| 6 | edleston-lights / clear | OK | Green and clear: check, then go. |
| 7 | edleston-crossing / approach | OK | Signal crossing on Edleston Road as mapped, red, pedestrian crossing; mirror, stop. |
| 8 | edleston-crossing / clear | OK | Green and the pedestrian across: go. |
| 9 | oak-street-lights / approach | OK | Stop line on Edleston Road matches the scene; direction and road name right; red, stop. |
| 10 | oak-street-lights / clear | OK | Green and clear: check, then go. |
| 11 | walthall-pull-up / approach | OK | Mirrors, signal left; Walthall Street is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 12 | walthall-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | walthall-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | walthall-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | nelson-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Stalbridge Road, about 1.6 s away. |
| 16 | nelson-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 50% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 15, Minor 1, Wrong 0
