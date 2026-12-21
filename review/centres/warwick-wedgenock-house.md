# Warwick (Wedgenock House)

## warwick-wedgenock-house-1: Warwick (Wedgenock House): Wedgnock Lane and Cape Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | wedgnock-left / approach | OK | Rothwell Road (heading west) meets Wedgnock Lane (40 mph) at (-149,-493); left turn, mirrors then signal left. |
| 1 | wedgnock-left / line | OK | Stop (-140.5,-495.1) about 3 m back from Wedgnock Lane's edge; white car southbound in the near (east) lane from the right: give way, go dangerous. |
| 1 | wedgnock-left / clear | OK | Look right again and left, then go. |
| 2 | (between 1 and 2) | Minor | The car turns left from Wedgnock Lane into Cape Road at (-112,-297) (heading south, Cape Road east; Wedgnock Lane goes on south) with no instruction: cape-pedestrian's `instructAt` (-82.9,-296.4) is already on Cape Road. |
| 2 | cape-pedestrian / approach | OK | Cape Road (30 mph), no side road at (-34,-261); pedestrian from the north-east (near-side) footway; mirror, slow and stop; go dangerous, horn and flash serious. |
| 2 | cape-pedestrian / held | OK | Go once across. |
| 3 | cape-pull-up / approach | Wrong | Stop `stopped` at (439.8,177.9) is in the mouth of Deerpark Drive: scene `deerpark-drive-302629835` ends on Cape Road at (439.4,181.1), on the car's left (east, car heading SSE), 3 m from the car's middle, so the car covers the junction. HC 243: not within 10 m of a junction; the challenge's own `at-junction` fault says the same while `stop-past-junction` is the accepted answer. (Also 22 m past the near-side Newburgh Road bus stop at (436.1,155.6).) |
| 3 | cape-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 4 | cape-move-off / check | OK | Cyclist about 22 m behind coming past: mirror/blind spot, wait; go dangerous. (Moves off from the same junction mouth, see 3.) |
| 4 | cape-move-off / clear | OK | Mirror and blind spot again, then go. |
| 5 | saltisford-lights / approach | OK | `signals-5` at Saltisford and Ansell Way (259,408); Saltisford continues ahead (303 to 307 degrees): "Follow the road ahead" right. |
| 5 | saltisford-lights / line | Minor | Car middle at along 10, stop line at along 13.4 (`saltisford-1153496150`): right place. `red-light` message "with traffic crossing in front" but the challenge has no road users (`starts:[]`, quiet circle 24 m). |
| 5 | saltisford-lights / clear | OK | Look both ways, then go on green. |
| 6 | wedgnock-lights / approach | OK | Westbound one-way `birmingham-road-925252282` (2 lanes, 30 mph), right on to one-way northbound `wedgnock-lane-925252293`; car 2 m right of the centreline (right lane). Mirrors, signal right. |
| 6 | wedgnock-lights / line | Minor | Stop at along 50, line at 54.46: right. Same "with traffic crossing in front" wording with no road users. |
| 6 | wedgnock-lights / clear | OK | Look, then go on green. |
| 7 | wedgnock-pedestrian / approach | OK | `wedgnock-lane-125745409` (40 mph, heading NE); pedestrian from the NW (near-side) footway; paused 57 m away; slow and stop. |
| 7 | wedgnock-pedestrian / held | OK | Go once across. |
| 8 | rothwell-right / approach | OK | "Take the next road on the right" from (-136.5,-422.6): Rothwell Road (-149,-493) is the next on the right (scene: no other road joins between). |
| 8 | rothwell-right / centre | Minor | Waits at (-147.2,-476.6), in its lane but about 14 m short of Rothwell Road's mouth (along 183 vs about 197 on `wedgnock-lane-100662065`) rather than at the turning point. Oncoming grey car southbound: wait, go dangerous: right. |
| 8 | rothwell-right / clear | OK | Look into Rothwell Road, then turn. |

Route vs evidence: OK. `through` follows ROUTES.md (Rothwell Road, Wedgnock Lane, Cape Road, North Rock, Saltisford, Birmingham Road; evidence share 0.75, 2 known junctions; evidence thin, one source). No `state` states a speed (scene: Wedgnock Lane 40, Cape Road 30, Saltisford 30, Birmingham Road 30). The North Rock roundabout is driven with no instruction.
Counts: OK 16, Minor 4, Wrong 1
