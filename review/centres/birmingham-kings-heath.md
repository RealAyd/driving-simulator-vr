# birmingham-kings-heath

## birmingham-kings-heath-1: Birmingham (Kings Heath): Alcester Road South and Stotfold Road
Branch `claude/build-rows-52-53`, file `src/decision/routes/birminghamKingsHeathRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | hawkhurst-left / approach | OK | Direction and road names match the scene; white car from the right on Alcester Road South, about 1.5 s away: wait. |
| 2 | hawkhurst-left / clear | OK | Looks right and left again, then goes. |
| 3 | stotfold-pull-up / approach | Wrong | Stops 1.2 m from the kerb while the state says "Stopped at the kerb" (EXAMINER-RULES section 7: over 90 cm is serious), and the instruction comes only 22 m before the stop. (src/decision/routes/birminghamKingsHeathRoute1.ts:128) |
| 4 | stotfold-pull-up / stopped | OK | Park, then cancel the signal. |
| 5 | stotfold-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 6 | stotfold-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 7 | sladepool-left / approach | OK | Direction and road names match the scene; blue car from the right on Sladepool Farm Road, about 1.4 s away: wait. |
| 8 | sladepool-left / clear | OK | Looks right and left again, then goes. |
| 9 | ars-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Alcester Road South; mirror, slow and stop. |
| 10 | ars-pedestrian / held | OK | Goes once the pedestrian is across. |
| 11 | ars-crossing / approach | Minor | "Follow the road ahead" is said 5 m before the scene stops, itself 7 m short of the line. Crossing and answer right. (src/decision/routes/birminghamKingsHeathRoute1.ts:354) |
| 12 | ars-crossing / clear | OK | Green and the pedestrian across: go. |
| 13 | maypole-roundabout / approach | Minor | Exit right. The app asks "Which lane?" (left), but the car is nearer the middle of the three lanes. (src/decision/routes/birminghamKingsHeathRoute1.ts:419) |
| 14 | maypole-roundabout / clear | OK | Looks right again, then goes. |
| 15 | hawkhurst-mouth-left / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 16 | hawkhurst-mouth-left / clear | OK | Looks into the side road again, then turns. |
Route vs evidence: Minor. 58% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
Counts: OK 12, Minor 3, Wrong 1
