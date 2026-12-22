# livingston

## livingston-1: Livingston: Cousland Road, Livingston Road and Houstoun Road
Branch `claude/build-rows-137-144`, file `src/decision/routes/livingstonRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | grange-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Grange Road; mirror, slow and stop. |
| 2 | grange-pedestrian / held | OK | Goes once the pedestrian is across. |
| 3 | cousland-mini / approach | Wrong | Not a right turn. From Grange Road, Cousland Road's far arm is 24 deg off straight on (181 deg round, second exit); the only turn is the arm to the left. "Turn right" and a required right signal are wrong: say second exit or follow the road ahead, no signal (HC 186). (src/decision/routes/livingstonRoute1.ts:107) |
| 4 | cousland-mini / clear | OK | Looks right again, then goes. |
| 5 | cousland-crossing / approach | OK | Signal crossing on Cousland Road as mapped, red, pedestrian crossing; mirror, stop. |
| 6 | cousland-crossing / clear | OK | Green and the pedestrian across: go. |
| 7 | houstoun-west-roundabout / approach | OK | Exit count and direction match the scene; blue car from Houstoun Road has priority, about 1.5 s away. Signal is right. |
| 8 | houstoun-west-roundabout / clear | OK | Looks right again, then goes. |
| 9 | houstoun-east-roundabout / approach | OK | Exit count and direction match the scene; black car from Houstoun Interchange has priority, about 1.9 s away. Signal is right. |
| 10 | houstoun-east-roundabout / clear | OK | Looks right again, then goes. |
| 11 | houstoun-pull-up / approach | OK | Mirrors, signal left; Houstoun Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 12 | houstoun-pull-up / stopped | OK | Park, then cancel the signal. |
| 13 | houstoun-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 14 | houstoun-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 15 | grange-lights / approach | OK | Stop line on Houstoun Road matches the scene; direction and road name right; red, stop. |
| 16 | grange-lights / clear | OK | Green and clear: check, then go. |
Route vs evidence: Minor. 83% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 14, Minor 1, Wrong 1
