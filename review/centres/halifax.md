# halifax

## halifax-1: Halifax: Moor End Road and Stretchgate Lane
Branch `claude/build-rows-121-128`, file `src/decision/routes/halifaxRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | pellon-new-right / approach | OK | Direction and road names match the scene; white car from the right on Pellon New Road, about 1.6 s away: wait. |
| 2 | pellon-new-right / clear | OK | Looks right and left again, then goes. |
| 3 | pellon-new-pedestrian / approach | Minor | "Follow the road ahead" is said 80 m before the car turns left into Spring Hall Lane, with Pellon New Road going straight on. Answer about the pedestrian is right. (src/decision/routes/halifaxRoute1.ts:124) |
| 4 | pellon-new-pedestrian / held | OK | Goes once the pedestrian is across. |
| 5 | mount-pellon-right / approach | OK | Direction and road names match the scene; blue car from the right on Pellon New Road, about 1.6 s away: wait. |
| 6 | mount-pellon-right / clear | OK | Looks right and left again, then goes. |
| 7 | moor-end-pull-up / approach | OK | Mirrors, signal left; Moor End Road is clear of side roads and bus stops for 10 m either way, 0.2 m from the kerb. |
| 8 | moor-end-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | moor-end-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | moor-end-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | rye-lane-mini / approach | OK | Direction matches the scene; black car from Rye Lane has priority, about 1.6 s away. Signal is right. |
| 12 | rye-lane-mini / clear | OK | Looks right again, then goes. |
| 13 | stretchgate-mini / approach | Wrong | Marked as going ahead with no signal, but Stretchgate Lane is to the right (65 deg turn, 204 deg round). The road ahead is Sandbeds Road, the first exit. "Second exit" is right; it needs a right signal on the approach (HC 186), which is marked serious here. (src/decision/routes/halifaxRoute1.ts:405) |
| 14 | stretchgate-mini / clear | OK | Looks right again, then goes. |
| 15 | stretchgate-pedestrian / approach | Minor | "Follow the road ahead" is said before the car turns left into Cross Street West, with Stretchgate Lane going straight on. Answer right. (src/decision/routes/halifaxRoute1.ts:469) |
| 16 | stretchgate-pedestrian / held | OK | Goes once the pedestrian is across. |
Route vs evidence: OK. 56% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 12, Minor 3, Wrong 1
