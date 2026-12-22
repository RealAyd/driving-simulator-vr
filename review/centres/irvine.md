# irvine

## irvine-1: Irvine: Riverside Way and Long Drive
Branch `claude/build-seven-challenges`, file `src/decision/routes/irvineRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | century-right / approach | OK | Direction and road names match the scene; white car from the right on Riverside Way, about 2.9 s away: wait. |
| 2 | century-right / clear | OK | Looks right and left again, then goes. |
| 3 | greenwood-south / approach | OK | Exit count and direction match the scene; grey car from Greenwood Interchange has priority, about 1.5 s away. Signal is right. |
| 4 | greenwood-south / clear | OK | Looks right again, then goes. |
| 5 | newmoor-left / approach | OK | Exit count and direction match the scene; blue car from Newmoor Interchange has priority, about 1.8 s away. Signal is right. |
| 6 | newmoor-left / clear | OK | Looks right again, then goes. |
| 7 | riverside-left / approach | OK | Pedestrian is in the mouth of the side road; HC 170: they have priority. |
| 8 | riverside-left / clear | OK | Looks into the side road again, then turns. |
| 9 | riverside-pull-up / approach | OK | Mirrors, signal left; Riverside Way is clear of side roads and bus stops for 10 m either way, 0.4 m from the kerb. |
| 10 | riverside-pull-up / stopped | OK | Park, then cancel the signal. |
| 11 | riverside-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 12 | riverside-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 13 | riverside-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Riverside Way; mirror, slow and stop. |
| 14 | riverside-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | century-court-right / approach | Wrong | Wrong place: "Waiting to turn right into Century Court" stops the car 30 m short of Century Court, in the running lane. Move the stop to about 8 m from the junction. (src/decision/routes/irvineRoute1.ts:471) |
| 16 | century-court-right / clear | OK | Looks into the side road, then turns. |
Route vs evidence: OK. 89% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
