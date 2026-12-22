# wednesbury

## wednesbury-1: Wednesbury: Crankhall Lane and Wood Green Road
Branch `claude/build-rows-54-59`, file `src/decision/routes/wednesburyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | knowles-emerge / approach | OK | Direction and road names match the scene; white car from the right on Brunswick Park Road, about 1.6 s away: wait. |
| 2 | knowles-emerge / clear | OK | Looks right and left again, then goes. |
| 3 | crankhall-right / approach | OK | Turn and road names right, no earlier road on the right; silver car oncoming on Brunswick Park Road, about 1.4 s away. |
| 4 | crankhall-right / clear | OK | Looks into the side road, then turns. |
| 5 | woden-mini / approach | OK | Direction matches the scene; blue car from Collins Road has priority, about 1.5 s away. Signal is right. |
| 6 | woden-mini / clear | OK | Looks right again, then goes. |
| 7 | woden-pull-up / approach | OK | Mirrors, signal left; Woden Road East is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | woden-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | woden-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | woden-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | wood-green-lights / approach | Wrong | The decision comes before the instruction: the scene stops at (195.5, -405.4) and asks for the signal, but "At the traffic lights, turn left" is only said at (180.3, -418.5), 20 m further on. Move instructAt back to well before the pause. (src/decision/routes/wednesburyRoute1.ts:362) |
| 12 | wood-green-lights / clear | OK | Green and clear: check, then go. |
| 13 | wood-green-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Wood Green Road; mirror, slow and stop. |
| 14 | wood-green-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | wood-green-crossing / approach | OK | Signal crossing on Wood Green Road as mapped, red, pedestrian crossing; mirror, stop. |
| 16 | wood-green-crossing / clear | OK | Green and the pedestrian across: go. |
Route vs evidence: OK. 71% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same.
Counts: OK 14, Minor 1, Wrong 1
