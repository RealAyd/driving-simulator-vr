# Aberdeen South (Cove): scenario review

Cross-cutting note (not counted per row): every `BEFORE` merge here uses `pause:{kind:'stop'}`, so the mirrors, signal
(and, for the right turns off the main road, "position-right") are asked for once the car is already at the give way
line or waiting to turn, later than the Highway Code's "on the approach". This is the owner's beforeAfter.ts rule with
a stated reason in each comment, so rows are judged on the rest. Scotland: no rule differs here; speed limits checked
against the scene's `speedLimitMph` (all roads used are 30 mph, Charleston Drive 20 mph; none is national speed limit
except Blackhill Road, 60, which the routes do not drive).

## aberdeen-south-cove-1: Aberdeen South (Cove): Wellington Road, Cove Road and Charleston
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | wellington-roundabout / approach (merged with line) | OK | Ring (tertiary-1334375412..416) runs clockwise; from the Gateway Drive entry (-373,144) the legs are: exit SW Wellington Road (-402,155) = 1st, entry only (-414,141), exit north Wellington Road (-399,112) = 2nd. "Second exit" and signal right are right. Blue car enters from Wellington Road north (-372,124), from the car's right, and crosses its entry. |
| 2 | wellington-roundabout / clear | OK | Fresh look right, go once the blue car has left south-west. |
| 3 | cove-road-turn / approach (merged with centre) | OK | Wellington Road (30 mph, matches `state`) north; next road on the right from `instructAt` (-364.4,18.6) is Cove Road at the crossroads (-320,-114) (no side road between). MSP, wait for the oncoming white car (priority, HC 180; dangerous if turned across). |
| 4 | cove-road-turn / clear | OK | Look into Cove Road, go. |
| 5 | cove-road-pull-up / approach | OK | (19.5,-79.8) on Cove Road (30 mph, matches `state`), 68 m past the Blackhill Road junction (-49,-85); no other road end within 45 m, no crossing or bus stop in the scene nearby. |
| 6 | cove-road-pull-up / stopped | OK | Handbrake, neutral, cancel. |
| 7 | cove-road-move-off / check | OK | Cyclist set going as the car stops, from 66 m behind; go dangerous. |
| 8 | cove-road-move-off / clear | OK | Fresh blind spot, go. |
| 9 | charlestown-emerge / approach (merged with line) | Minor | Geometry right: the car leaves the Charlestown Circle stem at (372,-397) heading east-north-east; right = south-east towards Cove Road; the red car comes up Charleston Road from the south-east in the near lane. But `instruction:'Follow the road round, and at the end turn right, please.'` is given at (268,-328.1), before the loop (charlestown-circle-8038878) rejoins the stem at a T at (343,-377), 35 m short of Charleston Road: that T is the first "end" (also a right), so the instruction is ambiguous about which end. |
| 10 | charlestown-emerge / clear | OK | Look right and left, go. |
| 11 | charleston-drive-turn / approach (merged with centre) | OK | Westbound on Cove Road (cove-road-20633086, 30 mph); no side road between `instructAt` (262.8,-171.1) and Charleston Drive at (188,-103), so "next road on the right" is right; orange car oncoming eastbound. |
| 12 | charleston-drive-turn / clear | OK | Look into Charleston Drive, go. |
| 13 | charleston-drive-emerge / approach (merged with line) | OK | Charleston Drive (850 m loop, 20 mph) meets Cove Road at a T (-200,-100); car faces south, right = west, endAt (-226.7,-101.3); black car eastbound from Wellington Road is in the near (north) lane, from the right. |
| 14 | charleston-drive-emerge / clear | OK | Look right and left, go. |
| 15 | wellington-emerge / approach (merged with line) | OK | Cove Road meets Wellington Road at a crossroads (-320,-114); left = south towards the roundabout; silver car southbound from the right, in the lane joined. |
| 16 | wellington-emerge / clear | Minor | look-left `message`: "traffic may be coming out of Cove Road opposite": the car is on Cove Road; the road opposite is the unnamed residential-233430641. |

Route vs evidence: OK. `through` follows Gateway Drive, Wellington Road, Cove Road, Charleston Road, Charlestown Circle, Cove Road, Charleston Drive, Cove Road and Wellington Road as ROUTES.md says; `state` speeds (30 mph on Wellington Road and Cove Road) match. No em or en dashes.
Counts: OK 14, Minor 2, Wrong 0

## aberdeen-south-cove-2: Aberdeen South (Cove): the A956 and Charleston Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged with line) | OK | Same roundabout as route 1 (scene offset +15.8, +484.6): from Gateway Drive the north Wellington Road exit is the 2nd; signal right; blue car enters from the north, on the right. |
| 2 | leave-test-centre / clear | OK | Fresh look right, go. |
| 3 | a956-lights / approach (merged with line) | OK | Old Wellington Road (wellington-road-667306487) to signals-3 (-218.3,-59.3), a T with the A956 dual carriageway (one-way pairs, 40 mph, also named Wellington Road in the scene); right = north-east, endAt (-184.3,-106.3) on the north-east-bound wellington-road-863987323. MSM, wait on red. |
| 4 | a956-lights / clear | OK | Look both ways along the A956, go on green. |
| 5 | charleston-north-lights / approach (merged with line) | OK | North-east-bound A956 (863987319, 3 lanes) to signals-4 (288,-941); Charleston Road North goes east, so right is right; endAt (328.4,-915.8) on charleston-road-north-1353240737. (No lane-choice decision on the 3-lane approach; not required.) |
| 6 | charleston-north-lights / clear | OK | Look at oncoming A956 traffic and into Charleston Road North, go. |
| 7 | charleston-pull-up / approach | Minor | (366.5,-534.9) on Charleston Road North (30 mph, matches `state`), 43 m past the crossroads at (396,-567) and about 6 m past the nose of the split carriageway (1064289114 ends at (369,-540)): legal (not opposite the island, HC 243), though a few car lengths further on would be a better "convenient place". The at-junction `message` names Charleston Park, which joins from the right; the side road on the car's left at that crossroads is Whitehills Drive. |
| 8 | charleston-pull-up / stopped | OK | Handbrake, neutral, cancel. |
| 9 | charleston-move-off / check | OK | Cyclist set going as the car stops, coming down behind; go dangerous. |
| 10 | charleston-move-off / clear | OK | Fresh blind spot, go. |
| 11 | charleston-zebra / approach (merged with zebra) | OK | zebra-4393877092 on Charleston Road at (376.8,71.5), 8 zig-zags; Charlestown Circle 17 m beyond; pedestrian starts on the car's left (east, car heading south) and crosses. Pause on the move 30 m before. |
| 12 | charleston-zebra / clear | OK | Look both ways, go. |
| 13 | wellington-emerge / approach (merged with line) | OK | Same crossroads as route 1's (offset), left = south; silver car southbound from the right. |
| 14 | wellington-emerge / clear | Minor | look-left `message` "traffic may be coming out of Cove Road opposite": the car is on Cove Road; opposite is the unnamed residential road (same as route 1). |
| 15 | wellington-roundabout-ahead / approach (merged with line) | OK | From the north entry, clockwise: Gateway Drive (1st), Wellington Road south-west (2nd), so "second exit" ahead is right; no signal on approach, left signal = serious misleading (it says Gateway Drive). Grey car from the south-west entry comes round past the north exit, from the right, to Gateway Drive. |
| 16 | wellington-roundabout-ahead / clear | OK | Fresh look right, go once the grey car has turned into Gateway Drive. |

Route vs evidence: OK. `through` follows Gateway Drive, Wellington Road, the A956 (Wellington Road), Charleston Road North, Charleston Road, Cove Road and Wellington Road as ROUTES.md says; `state` speeds (30 mph on Charleston Road North) match; A956 is 40 mph in the scene and no `state` claims otherwise. No em or en dashes.
Counts: OK 14, Minor 2, Wrong 0
