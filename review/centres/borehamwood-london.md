# borehamwood-london

## borehamwood-london-1: Borehamwood: Barnet Lane and Stirling Way
Branch `claude/build-seven-challenges`, file `src/decision/routes/borehamwoodLondonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | stirling-left / approach | OK | Direction and road names match the scene; white car from the right on Stirling Way, about 1.6 s away: wait. |
| 2 | stirling-left / clear | OK | Looks right and left again, then goes. |
| 3 | balmoral-roundabout / approach | OK | Exit count and direction match the scene; grey car from Balmoral Drive has priority. Signal is right. |
| 4 | balmoral-roundabout / clear | OK | Looks right again, then goes. |
| 5 | ashley-pull-up / approach | OK | Mirrors, signal left; Ashley Drive is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 6 | ashley-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | ashley-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | ashley-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | furzehill-roundabout / approach | OK | Exit count and direction match the scene; blue car from Barnet Lane has priority, about 1.5 s away. Signal is right. |
| 10 | furzehill-roundabout / clear | OK | Looks right again, then goes. |
| 11 | stirling-corner / approach | OK | Exit count and direction match the scene; red car from Stirling Corner has priority, about 3.5 s away. Signal is right. |
| 12 | stirling-corner / clear | OK | Looks right again, then goes. |
| 13 | stirling-court-left / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 14 | stirling-court-left / clear | OK | Looks into the side road again, then turns. |
Route vs evidence: OK. 50% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 13, Minor 1, Wrong 0
