# Derby (Alvaston): review of the new route (derby-alvaston-3)

## derby-alvaston-3: Derby (Alvaston): Shardlow Road and the Alvaston Bypass
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | service-609498722 meets Belmore Way (30 mph) from the west; the right turn goes south-east to endAt (-851.5,-995.8). The cyclist rides NNW in the west (near) lane and at (-852,-989.6) is coming from the right. Signal right, look right, wait. |
| 2 | leave-test-centre / clear | OK | Cyclist at (-890.3,-1048) gone past. Look right and left, go. |
| 3 | raynesway-island / approach | OK | Ring checked (one way): from the Raynesway entry at (-798,-409.8) exits are 1 Shardlow Road (-799.5,-397.9), 2 London Road (-828.1,-403), 3 Raynesway. First exit, left lane, signal left are right; Raynesway 70128806 is 30 mph, matching `state`. signals-2 has a stop on this entry. |
| 4 | raynesway-island / line | OK | Stopped at (-792,-451.1) at red, 5 m from the lights point. Wait. |
| 5 | raynesway-island / clear | OK | `state` says green; look right round the ring and left, go. |
| 6 | shardlow-crossing / approach | Minor | Shardlow Road 30 mph, matching `state`; mirror, slow is right. But signals-0 (-550,62.5) has `crossings: []`, so the scene draws stop lines (line: true) but no crossing under the pedestrian, and its stop line (along 201.3) falls on the mouth of Field Lane, which joins from the right 12 m before the lights. Check in the drive that it reads as a crossing. |
| 7 | shardlow-crossing / line | OK | Pedestrian walks square across from the left pavement (5.9 m left of centre); at (-546.4,60.5) it is 4.1 m left, at the kerb, stepping out at red. Wait; going is dangerous. |
| 8 | shardlow-crossing / clear | Minor | The path ends at (-552.1,64.4), 2.8 m right of centre: lanes are 3.2 m, so the pedestrian stops in the far lane, 0.4 m short of the kerb, not "across" as `explain` says. Going is still safe for the car (its lane is clear). |
| 9 | shardlow-pull-up / approach | Minor | Pull-up (-274.1,318.3) is legal: no side road on the left within 60 m, the Lindon Drive bus stop is 40 m back on the other side. But Petersham Drive's mouth (-358.3,220.4) is 129 m back (ROUTES.md says 45 m), so `state` "just past Petersham Drive" at (-300.7,294.2), 94 m past it, and the stop-at-junction message naming Petersham Drive are off. The nearest junction is Newborough Road, on the right 17 m ahead. |
| 10 | shardlow-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 11 | shardlow-move-off / check | OK | move-off-car at (-298,297.9) is 32 m behind in the lane (9 m/s, about 3.5 s). Mirror and blind spot, wait. |
| 12 | shardlow-move-off / clear | Minor | At the clear pause the silver car (-272.3,323) is only 4.3 m ahead of the car's centre and 2.7 m to its right, still alongside the front, while `explain` and the hesitation message say it "had gone by". Go is right a moment later; the frozen frame shows it overlapping. |
| 13 | snelsmoor-roundabout / approach | OK | Ring checked: from the Shardlow Road entry (619.5,877.5) the first exit is the link to Thulston Island (660.8,897.1). instructAt (445.9,777.5) is past the Keldholme Lane roundabout (about 140,560), so "the roundabout" is Snelsmoor. Signal left. |
| 14 | snelsmoor-roundabout / line | OK | ring-car enters from Snelsmoor Lane (602.6,910.8) and at (602.8,899) is on the ring coming to the car's entry, from the right. Give way. |
| 15 | snelsmoor-roundabout / clear | OK | ring-car at (662.2,896.2) leaving by the link towards Thulston Island. Look right, go. |
| 16 | thulston-roundabout / approach | OK | Ring checked: from the link's entry (806.2,970.4) the first exit is the Alvaston Bypass north (817.5,957); endAt (814.7,934.7) on it. Signal left. |
| 17 | thulston-roundabout / line | OK | thulston-car on thulston-island-4009117 at (802.5,997.9), coming round to the entry from the right. Give way. |
| 18 | thulston-roundabout / clear | OK | thulston-car at (837.2,947.9) has gone on round past the bypass exit. Look right, go. |
| 19 | raynesway-park-lights / approach | OK | The bypass here (alvaston-bypass-220769514) is 30 mph, matching `state`. Ring checked: from the bypass entry (-652.1,-734.5) the exits are 1 Raynesway (-651.4,-731.9), 2 Belmore Way (-686.1,-709). Second exit, no signal on approach, left after Raynesway: right. Mirror, slow. |
| 20 | raynesway-park-lights / line | OK | Crossing signal-1239266612 is on the bypass at along 68; pedestrian goes square across from 5.5 m left (pavement) and is mid-road at the line pause. Wait at red. |
| 21 | raynesway-park-lights / clear | OK | Pedestrian at (-650,-752.5), 5.5 m right, on the far pavement. Check both ways, go. (The car waits 1.4 m right of the bypass's centreline, in the right-hand of its two lanes; no lane rule here, so nothing is marked.) |

Route vs evidence: OK. Roads and order match ROUTES.md route 3 (Belmore Way, Raynesway, Raynesway Island, Shardlow Road past Elvaston Lane (crossing 211 m past it, matching "200 m"), Keldholme Lane, Snelsmoor and Thulston Islands, the Alvaston Bypass, Raynesway Park). One stale figure: the pull-up is 129 m past Petersham Drive in the scene, not 45 m.
Counts: OK 17, Minor 4, Wrong 0
