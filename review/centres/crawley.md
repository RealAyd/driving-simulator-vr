# crawley

## crawley-1: Crawley: Brighton Road and Bellevue Farm Road
Branch `claude/build-rows-60-67`, file `src/decision/routes/crawleyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | horsham-road-roundabout / approach | OK | Exit count and direction match the scene; white car from tertiary-882405819 has priority, about 1.5 s away. Signal is right. |
| 2 | horsham-road-roundabout / clear | OK | Looks right again, then goes. |
| 3 | bellevue-roundabout / approach | Wrong | Exit number wrong for the scene. From Brighton Road the ways out are an unnamed one-way road (left, 20 mph), Brighton Road, then Bellevue Farm Road: the third exit, not "the second exit". If the unnamed road is not a public exit, take it out of the scene. (src/decision/routes/crawleyRoute1.ts:124) |
| 4 | bellevue-roundabout / clear | OK | Looks right again, then goes. |
| 5 | bellevue-pull-up / approach | OK | Mirrors, signal left; Bellevue Farm Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 6 | bellevue-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | bellevue-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | bellevue-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | bellevue-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Bellevue Farm Road; mirror, slow and stop. |
| 10 | bellevue-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | grace-holland-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Grace Holland Avenue; mirror, slow and stop. |
| 12 | grace-holland-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | horsham-road-return / approach | OK | Exit count and direction match the scene; blue car from tertiary-886060334 has priority, about 1.5 s away. Signal is right. |
| 14 | horsham-road-return / clear | OK | Looks right again, then goes. |
| 15 | test-centre-right / approach | OK | Turn and road names right, no earlier road on the right; silver car oncoming on Brighton Road, about 1.6 s away. |
| 16 | test-centre-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 77% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
