# Aberdeen North: scenario review

Cross-cutting note (not counted per row): where `BEFORE` merges the approach stage into the line stage with
`pause:{kind:'stop'}` (leave-test-centre, scotstown-roundabout, cloverhill-left), the mirrors and signal are asked for
once the car is already stopped, later than the Highway Code's "on the approach"; this is the owner's beforeAfter.ts
rule with a stated reason, so those rows are judged on the rest. Scotland: no rule differs here. Speed limits from the
scene (`speedLimitMph`, all OSM maxspeed): Cloverhill Road, Broadfold Road, Ellon Road at Broadfold Road, Scotstown
Road, North Donside Road 30 mph; The Parkway 40/50; Scotstown Roundabout 40. No national speed limit or 20 mph zone on
the route.

## aberdeen-north-1: Aberdeen North: Ellon Road, The Parkway and Scotstown Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged with line) | OK | Cloverhill Road (no side road) ends at a T with Broadfold Road at (84,2); car faces north-north-east, right = east (broadfold-road-1340334360), endAt (124.1,20.5). Black car westbound in the near (south) lane, from the right. |
| 2 | leave-test-centre / clear | OK | Look right and left, go. |
| 3 | ellon-crossing / approach (merged with line) | Minor | Signal crossing signal-9084474090 at (384,-40.8) on the northbound Ellon Road carriageway (ellon-road-6242910); stop (379.8,-32.7) 8 m before it; pedestrian starts at the west (left) kerb. Marking right. But the unmerged `place.approach.state` reads "Approaching the crossing on Ellon Road at 40 mph." while the scene has 30 mph there (OSM way 6242910 maxspeed); the BEFORE state replaces it, so it is dead text, not shown. |
| 4 | ellon-crossing / clear | OK | Check the crossing both ways, go on green. |
| 5 | scotstown-roundabout / approach (merged with line) | OK | Ring (Scotstown Roundabout ways, 40 mph) runs clockwise; from The Parkway entry on the east (-535,-382) the next leg is the B997 exit south (-536,-380) to Scotstown Road, so "first exit" and signal left are right. Blue car from The Parkway west entry (-564,-394) comes round the north side past the car's entry, from the right, and leaves by the same exit. |
| 6 | scotstown-roundabout / clear | OK | Fresh look right, go. |
| 7 | scotstown-pull-up / approach | OK | (-394.8,61.3) on Scotstown Road (30 mph, matches `state`); Gordon Place about 110 m back, Cardens Knowe 59 m ahead (as the place `message` says); Gordon Place bus stop is 27 m back on the far side, not opposite. |
| 8 | scotstown-pull-up / stopped | OK | Handbrake, neutral, cancel. |
| 9 | scotstown-move-off / check | OK | Cyclist set going as the car stops, coming down behind; go dangerous. |
| 10 | scotstown-move-off / clear | OK | Fresh blind spot, go. |
| 11 | scotstown-crossing / approach (merged with line) | OK | signal-8758161448 on Scotstown Road at (-206.8,437.2), 30 m before the North Donside Road junction (-179,455) where North Donside Road carries straight on east (Scotstown Road bends off south), so "Follow the road ahead" fits; pedestrian from the left kerb; 30 mph matches. |
| 12 | scotstown-crossing / clear | OK | Check both ways, go on green. |
| 13 | ellon-lights / approach (merged with line) | OK | North Donside Road east to signals-1 (290.1,365.6); left = north on to the northbound carriageway (ellon-road-6242910), endAt (291.8,326.4). Crossings: signal-5592678578 on North Donside Road ahead of the line and signal-1426388893 on Ellon Road in the car's exit, as the clear-stage `message` says. |
| 14 | ellon-lights / clear | OK | Look both ways and at the Ellon Road crossing, go on green. |
| 15 | cloverhill-left / approach (merged with mouth) | OK | From `instructAt` (166,36.5) the next road on the left along Broadfold Road is Cloverhill Road (84,2) (no side road between). Pedestrian crosses the mouth of Cloverhill Road ~7 m in; turning in at them dangerous (HC 170). Note: the merged wait is at (104,14.9), about 24 m short of the mouth, which is further back than a driver would normally stop. |
| 16 | cloverhill-left / clear | OK | Look into Cloverhill Road and left mirror (cyclist), go. |

Route vs evidence: OK. `through` follows Broadfold Road, Ellon Road (northbound carriageway), The Parkway, Scotstown Road, North Donside Road, Ellon Road and Broadfold Road as ROUTES.md says; the shown `state` speeds (30 mph on Scotstown Road, Broadfold Road) match the scene. No em or en dashes.
Counts: OK 15, Minor 1, Wrong 0
