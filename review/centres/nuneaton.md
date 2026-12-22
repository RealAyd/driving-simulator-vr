# nuneaton

## nuneaton-1: Nuneaton: Vernons Lane and Beaumont Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/nuneatonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | black-a-tree-mini / approach | OK | Direction matches the scene; white car from Black-A-Tree Road has priority, about 1.4 s away. Signal is right. |
| 2 | black-a-tree-mini / clear | OK | Looks right again, then goes. |
| 3 | tomkinson-left / approach | OK | Direction and road names match the scene; blue car from the right on Haunchwood Road, about 1.6 s away: wait. |
| 4 | tomkinson-left / clear | OK | Looks right and left again, then goes. |
| 5 | barpool-mini / approach | Wrong | The grey car is not a conflict: it comes the other way along Tomkinson Road and goes straight on past the learner, who turns left into Barpool Road. It is not "coming round from your right" and never crosses the learner's way. Use a car that turns right into Barpool Road. (src/decision/routes/nuneatonRoute1.ts:190) |
| 6 | barpool-mini / clear | OK | Looks right again, then goes. |
| 7 | beaumont-pull-up / approach | OK | Mirrors, signal left; Beaumont Road is clear of side roads and bus stops for 10 m either way, 0.1 m from the kerb. |
| 8 | beaumont-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | beaumont-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | beaumont-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | manor-court-left / approach | OK | Direction and road names match the scene; black car from the right on Manor Court Road, about 1.4 s away: wait. |
| 12 | manor-court-left / clear | OK | Looks right and left again, then goes. |
| 13 | earls-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Earls Road; mirror, slow and stop. |
| 14 | earls-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | vernons-left / approach | OK | Direction and road names match the scene; red car from the right on Vernons Lane, about 1.5 s away: wait. |
| 16 | vernons-left / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 64% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
