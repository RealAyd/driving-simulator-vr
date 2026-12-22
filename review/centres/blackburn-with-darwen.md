# blackburn-with-darwen

## blackburn-with-darwen-1: Blackburn with Darwen: Earcroft Way and Blackburn Road
Branch `claude/build-rows-44-51`, file `src/decision/routes/blackburnWithDarwenRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | commercial-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Commercial Road; mirror, slow and stop. |
| 2 | commercial-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | blackburn-road-lights / approach | OK | Stop line on Earcroft Way matches the scene; direction and road name right; red, stop. |
| 4 | blackburn-road-lights / clear | OK | Green and clear: check, then go. |
| 5 | blackburn-road-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Blackburn Road; mirror, slow and stop. |
| 6 | blackburn-road-pedestrian / held | OK | Goes once the pedestrian is across. |
| 7 | anchor-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Anchor Avenue; mirror, slow and stop. |
| 8 | anchor-pedestrian / held | OK | Goes once the pedestrian is across. |
| 9 | hector-right / approach | OK | Direction and road names match the scene; blue car from the right on Blackburn Road, about 1.4 s away: wait. |
| 10 | hector-right / clear | OK | Looks right and left again, then goes. |
| 11 | earcroft-pull-up / approach | OK | Mirrors, signal left; Earcroft Way is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 12 | earcroft-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | earcroft-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | earcroft-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | commercial-return-pedestrian / approach | Wrong | The instruction is wrong for the junction: "Follow the road ahead" is said 14 m before a roundabout where the car turns right by the third exit (129 deg). Say the exit, or give the instruction after the roundabout. The pedestrian decision is right. (src/decision/routes/blackburnWithDarwenRoute1.ts:433) |
| 16 | commercial-return-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 76% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
