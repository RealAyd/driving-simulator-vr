# basildon

## basildon-1: Basildon: Gardiners Lane South and Cranes Farm Road
Branch `claude/build-rows-129-136`, file `src/decision/routes/basildonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Direction and road names match the scene; white car from the right on Paycocke Road, about 1.4 s away: wait. |
| 2 | leave-test-centre / clear | OK | Looks right and left again, then goes. |
| 3 | christopher-martin-mini / approach | OK | Direction matches the scene; black car from Christopher Martin Road has priority, about 1.4 s away. Signal is right. |
| 4 | christopher-martin-mini / clear | OK | Looks right again, then goes. |
| 5 | christopher-martin-pull-up / approach | OK | Mirrors, signal left; Christopher Martin Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 6 | christopher-martin-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | christopher-martin-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | christopher-martin-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | paycocke-mini / approach | OK | Direction matches the scene; blue car from Paycocke Road has priority, about 1.7 s away. Signal is right. |
| 10 | paycocke-mini / clear | OK | Looks right again, then goes. |
| 11 | cranes-farm-lights / approach | OK | Stop line on Honywood Road matches the scene; direction and road name right; red, stop. |
| 12 | cranes-farm-lights / clear | OK | Green and clear: check, then go. |
| 13 | gardiners-lights / approach | OK | Stop line on Cranes Farm Road matches the scene; direction and road name right; red, stop. |
| 14 | gardiners-lights / clear | OK | Green and clear: check, then go. |
| 15 | paycocke-zebra / approach | OK | The zebra is on Paycocke Road as mapped; the pedestrian is on it; slow and stop. |
| 16 | paycocke-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
Route vs evidence: Minor. 79% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 15, Minor 1, Wrong 0
