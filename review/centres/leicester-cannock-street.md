# leicester-cannock-street

## leicester-cannock-street-1: Leicester (Cannock Street): Barkbythorpe Road and Thurmaston Lane
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | barkbythorpe-left / approach | OK | Cannock Street runs north-west from the test centre to its end on Barkbythorpe Road (30 mph) at (-250,-210); MS left. |
| 2 | barkbythorpe-left / line | OK | White car south-west along Barkbythorpe Road from the east, the car's right, in the lane joined; give way; creep serious. |
| 3 | barkbythorpe-left / clear | OK | Fresh looks right and left, hesitation once clear. |
| 4 | humberstone-left / approach | OK | Barkbythorpe Road ends at Humberstone Lane (-532,8); car heading south-west, left is south (humberstone-lane-34360489); MS left. |
| 5 | humberstone-left / line | OK | Blue car southbound from the north (car's right), 1.2 m on its own left of the centreline, i.e. the lane joined; give way. (Paths comment says it turns "right into Barkbythorpe Road"; its path goes straight on south. Comment only.) |
| 6 | humberstone-left / clear | OK | Fresh looks, hesitation. |
| 7 | thurmaston-pull-up / approach | Minor | Marking right (no junction within 35 m ahead; New Star Road 46 m behind; bus stop 40 m), but the stop (-366.2,205.9) is on thurmaston-lane-34151910, a one-way, one-lane, 40 mph carriageway of a dual carriageway: legal as far as the scene shows, not a usual "convenient place" for a test pull-up. |
| 8 | thurmaston-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 9 | thurmaston-move-off / check | OK | Mirror and blind spot, wait for the cyclist; going dangerous. |
| 10 | thurmaston-move-off / clear | OK | Blind spot required, right mirror, signal optional. |
| 11 | victoria-road-east-lights / approach | Minor | Place checked: Thurmaston Lane's stop line (-0.8,553.2) is the signalled entry to the A563 roundabout (ring a563-491907556 clockwise), Waterside Road (waterside-road-264644586) leaves 5 m on: it is the roundabout's first exit. `instruction` "At the lights, turn left, please." should be roundabout wording ("At the roundabout, take the first exit, please."). Also the approach is on red but `slow-down` is not offered or required (other routes require it, with the mirror before it). |
| 12 | victoria-road-east-lights / line | Minor | Waiting at red is right; going dangerous. Message "The lights were red, with traffic crossing in front" claims traffic the quiet circle (radius 24 at (-13,580)) clears away. |
| 13 | victoria-road-east-lights / clear | OK | Look, go on green; hesitation marked. |
| 14 | waterside-pedestrian / approach | OK | Waterside Road (30 mph, two-way) northbound; pedestrian from the west footway (car's left) at (123,272); no side road within 60 m; slow and stop. |
| 15 | waterside-pedestrian / held | OK | Go on once across. |
| 16 | wenlock-right / approach | OK | Cannock Street ends on Wenlock Way at (-186,220); car heading north-west, right is north-east; MS right. |
| 17 | wenlock-right / line | OK | Red car south-west down Wenlock Way from the right, in the near lane (2.3 m its own left of centre); give way. |
| 18 | wenlock-right / clear | OK | Fresh looks right and left. |
| 19 | cannock-right / approach | OK | Wenlock Way ends on Cannock Street at (-77,-60); right is south-east toward the test centre; MS right. |
| 20 | cannock-right / line | OK | Grey car north-west up Cannock Street from the right, turning left into Wenlock Way past the waiting car: it crosses the mouth, so waiting is right. |
| 21 | cannock-right / clear | OK | Fresh looks, hesitation once clear. |

Route vs evidence: Minor. `through` follows ROUTES.md (Cannock Street, Barkbythorpe Road, Humberstone Lane, Thurmaston Lane, Victoria Road East roundabout, Waterside Road, Tuxford Road, Cannock Street loop, Wenlock Way). But src/decision/routeEvidence.json has no entry for `leicester-cannock-street-1` (null), though ROUTES.md reports 67% on likely roads and 3 of 8 at known junctions; and ROUTES.md says "Not here: a roundabout" while challenge 5 is at the signalled Victoria Road East roundabout. No speeds stated in `state` lines. No em or en dashes.
Counts: OK 18, Minor 3, Wrong 0
