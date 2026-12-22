# redditch

## redditch-1: Redditch: Hewell Road and Clive Road
Branch `claude/build-rows-129-136`, file `src/decision/routes/redditchRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | hewell-roundabout / approach | Wrong | Exit number wrong. From Elm Road the scene has Bowood Court as the first way out (38 deg round), then Hewell Road (97 deg). "Take the first exit", "the first exit is Hewell Road" and the title should be the second exit. (src/decision/routes/redditchRoute1.ts:86) |
| 2 | hewell-roundabout / clear | OK | Looks right again, then goes. |
| 3 | windsor-roundabout / approach | Wrong | Exit number wrong. From Hewell Road the ways out are Wildmoor Close, Hewell Road, then Windsor Road: the third exit, not "the second exit" (instruction, title, where, "round past one exit"). Signalling right is correct. (src/decision/routes/redditchRoute1.ts:398) |
| 4 | windsor-roundabout / clear | OK | Looks right again, then goes. |
| 5 | windsor-pull-up / approach | OK | Mirrors, signal left; Windsor Road is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 6 | windsor-pull-up / stopped | OK | Park, then cancel the signal. |
| 7 | windsor-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 8 | windsor-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 9 | birmingham-right / approach | OK | Direction and road names match the scene; white car from the right on Birmingham Road, about 1.6 s away: wait. |
| 10 | birmingham-right / clear | OK | Looks right and left again, then goes. |
| 11 | clive-right / approach | OK | Turn and road names right, no earlier road on the right; grey car oncoming on Birmingham Road, about 1.6 s away. |
| 12 | clive-right / clear | OK | Looks into the side road, then turns. |
| 13 | hewell-mini / approach | OK | Direction matches the scene; black car from Hewell Road has priority, about 1.4 s away. Signal is right. |
| 14 | hewell-mini / clear | OK | Looks right again, then goes. |
| 15 | unicorn-crossing / approach | Minor | "Follow the road ahead" is said 1 m before the car turns right from Hewell Road into Unicorn Hill. Say it after the turn. Crossing, lights and answer are right. (src/decision/routes/redditchRoute1.ts:2126) |
| 16 | unicorn-crossing / clear | OK | Green and the pedestrian across: go. |
Route vs evidence: Minor. 61% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
Counts: OK 12, Minor 2, Wrong 2
