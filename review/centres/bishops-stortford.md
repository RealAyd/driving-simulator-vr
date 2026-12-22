# bishops-stortford

## bishops-stortford-1: Bishops Stortford: London Road and South Road
Branch `claude/build-rows-84-91`, file `src/decision/routes/bishopsStortfordRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | london-road-roundabout / approach | OK | Exit count and direction match the scene; white car from London Road has priority, about 1.4 s away. Signal is right. |
| 2 | london-road-roundabout / clear | OK | Looks right again, then goes. |
| 3 | london-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on London Road; mirror, slow and stop. |
| 4 | london-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | crescent-right / approach | OK | Turn and road names right, no earlier road on the right; blue car oncoming on London Road, about 1.4 s away. |
| 6 | crescent-right / clear | OK | Looks into the side road, then turns. |
| 7 | pine-grove-right / approach | OK | Direction and road names match the scene; grey car from the right on Pine Grove, about 2 s away: wait. |
| 8 | pine-grove-right / clear | Wrong | The right answer is go, "the grey car had gone by", but it is still 9 m away on the right and about to cross; its path then ends in the junction, so it vanishes in view. Run its path on along Pine Grove and set the clear point past the learner. (src/decision/routes/bishopsStortfordRoute1.ts:232) |
| 9 | hallingbury-pull-up / approach | OK | Mirrors, signal left; Hallingbury Road is clear of side roads and bus stops for 10 m either way, 0.5 m from the kerb. |
| 10 | hallingbury-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | hallingbury-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | hallingbury-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | london-road-south-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on London Road; mirror, slow and stop. |
| 14 | london-road-south-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | south-road-roundabout / approach | OK | Exit count and direction match the scene; red car from South Road has priority, about 1.6 s away. Signal is right. |
| 16 | south-road-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 61% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
