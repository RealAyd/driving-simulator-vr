# bridgend

## bridgend-1: Bridgend: Park Street and Bradfield Road
Branch `claude/build-rows-76-83`, file `src/decision/routes/bridgendRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | stryd-lights / approach | OK | Stop line on Stryd y Dwr matches the scene; direction and road name right; red, stop. |
| 2 | stryd-lights / clear | OK | Green and clear: check, then go. |
| 3 | park-pull-up / approach | OK | Mirrors, signal left; Park Street is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 4 | park-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | park-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | park-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | nant-right / approach | OK | Turn and road names right, no earlier road on the right; red car oncoming on Bryntirion Hill, about 1.9 s away. |
| 8 | nant-right / clear | OK | Looks into the side road, then turns. |
| 9 | westfield-right / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 10 | westfield-right / clear | OK | Looks into the side road again, then turns. |
| 11 | leonard-left / approach | OK | Direction and road names match the scene; white car from the right on Park Street, about 1.8 s away: wait. |
| 12 | leonard-left / clear | OK | Looks right and left again, then goes. |
| 13 | park-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Park Street; mirror, slow and stop. |
| 14 | park-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | angel-lights / approach | OK | Stop line on Angel Street matches the scene; direction and road name right; red, stop. |
| 16 | angel-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: OK. 70% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 15, Minor 1, Wrong 0
