# newport-gwent

## newport-gwent-1: Newport (Gwent): Corporation Road and Lysaght Avenue
Branch `claude/build-rows-76-83`, file `src/decision/routes/newportGwentRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | stephenson-left / approach | OK | Direction and road names match the scene; white car from the right on Corporation Road, about 1.8 s away: wait. |
| 2 | stephenson-left / clear | OK | Looks right and left again, then goes. |
| 3 | corporation-zebra / approach | OK | The zebra is on Corporation Road as mapped; the pedestrian is on it; slow and stop. |
| 4 | corporation-zebra / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 5 | corporation-pull-up / approach | OK | Mirrors, signal left; Corporation Road is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 6 | corporation-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | corporation-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | corporation-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | avenue-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Lysaght Avenue; mirror, slow and stop. |
| 10 | avenue-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | lysaght-right / approach | OK | Direction and road names match the scene; blue car from the right on Corporation Road, about 1.8 s away: wait. |
| 12 | lysaght-right / clear | OK | Looks right and left again, then goes. |
| 13 | corporation-zebra-south / approach | OK | The zebra is on Corporation Road as mapped; the pedestrian is on it; slow and stop. |
| 14 | corporation-zebra-south / clear | OK | Looks both ways, goes once the pedestrian is across. |
| 15 | stephenson-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Corporation Road, about 1.9 s away. |
| 16 | stephenson-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: Minor. 57% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 15, Minor 1, Wrong 0
