# banbury

## banbury-1: Banbury: Woodgreen Avenue and Park Road
Branch `claude/build-rows-54-59`, file `src/decision/routes/banburyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | centre-emerge / approach | OK | Direction and road names match the scene; white car from the right on Mewburn Road, about 1.5 s away: wait. |
| 2 | centre-emerge / clear | OK | Looks right and left again, then goes. |
| 3 | broughton-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Broughton Road; mirror, slow and stop. |
| 4 | broughton-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | broughton-roundabout / approach | OK | Exit count and direction match the scene; blue car from secondary-2953479 has priority, about 1.5 s away. Signal is right. |
| 6 | broughton-roundabout / clear | OK | Looks right again, then goes. |
| 7 | fairway-roundabout / approach | OK | Exit count and direction match the scene; silver car from tertiary-149876305 has priority, about 1.5 s away. Signal is right. |
| 8 | fairway-roundabout / clear | OK | Looks right again, then goes. |
| 9 | park-right / approach | OK | Turn and road names right, no earlier road on the right; green car oncoming on Hilton Road, about 1.5 s away. |
| 10 | park-right / clear | OK | Looks into the side road, then turns. |
| 11 | deacon-pull-up / approach | Wrong | Stops 2.1 m from the kerb, on the middle line of Deacon Way just past a parked car, while the state says "Stopped at the kerb". EXAMINER-RULES section 7: over 90 cm is serious. Find a clear stretch of kerb. (src/decision/routes/banburyRoute1.ts:369) |
| 12 | deacon-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | deacon-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | deacon-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | woodgreen-roundabout / approach | OK | Exit count and direction match the scene; grey car from secondary-2953479 has priority, about 1.5 s away. Signal is right. |
| 16 | woodgreen-roundabout / clear | OK | Looks right again, then goes. |
Route vs evidence: OK. 80% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
