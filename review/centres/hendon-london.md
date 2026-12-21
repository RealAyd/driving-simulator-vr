# Hendon (London) (hendon-london)
Routes: hendon-london-1 hendon-london-2
COUNTS: OK=11 Minor=3 Wrong=2

Method: both route files and path files read in full; every pause, instruction point and actor path checked against
the scene road geometry (public/scenes/hendon-london-route-N.json.gz: centrelines, one-way flags, OSM maxspeed,
signals, crossings, junctions), with withTurnButtons, withBeforeAfter and ownerRules applied in mind. Scene
coordinates: x east, z south. Route 2's scene is route 1's shifted by about (+1100, +700). No em dashes in any Hendon
route file or ROUTES.md.

## hendon-london-1
Route-level: follows its evidence roads (Aerodrome Road, Watford Way, Greyhound Hill, Church End, The Burroughs, Grahame Park Way; routeEvidence share 0.8, 3 known). Speeds stated match the scene (Aerodrome Road 30, Watford Way 50, The Burroughs 20, Grahame Park Way 30; Caversham Road has no mapped limit and only a 15 mph approach is stated).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right: Caversham Road meets Aerodrome Road; the blue car comes from the west in the near (eastbound) lane, 12 m away at the line. But "At the end of the road, turn left" (hendonRoute1.ts:80-81) is said on Aviation Drive 16 m before the Boulevard Drive / Beaufort Square crossroads, where Aviation Drive ends; left there is Beaufort Square. Better: go ahead at the crossroads first. |
| 2 | aerodrome-lights | OK | Stop (-166,-123.5) 4 m before signals-4's stop line on Aerodrome Road (along 23.2); ahead over both Watford Way carriageways (50 mph) into Greyhound Hill; red, then green; no signal. |
| 3 | church-end-emerge | OK | Church End meets The Burroughs (west) / Church Road (east); turning right joins the far lane; the van from Church Road, 30 m away (3 s), goes on down The Burroughs in that lane. Prince of Wales Close (on the left before the end) does not confuse "end of the road". |
| 4 | burroughs-pull-up | Minor | Stop (194.2,491.4) on The Burroughs (20) is 66 m past Egerton Gardens and 32 m short of Brampton Grove: fine. But the decision pause (223.7,451) is already 16 m past Egerton Gardens, so tools/centres/pull_up_junctions.mjs left this pull-up out of PULL_UP_JUNCTIONS and ownerRules removes the place choice; the explain still says "Choose a place well past Egerton Gardens" (:302) and the state "Egerton Gardens just on the left" (:282) has it behind. |
| 5 | burroughs-move-off | OK | Cyclist 13.5 m behind at the check, 30 m ahead at the clear, then right into Burroughs Gardens (on the right). Owner rule supplies the full all-round routine. |
| 6 | aerodrome-left | OK | Watford Way northbound (50 mph), no side road on the left between the instruction (-185,62) and the lights (stop line at -148,-87.6); pedestrian on signal crossing 9644277295 across the mouth of Aerodrome Road, from the south kerb, in the car's (westbound) lane; give way (HC 170/H2). |
| 7 | gpw-roundabout | OK | Ring traced clockwise from the Aerodrome Road entry: Colindale Avenue (1), Raven Close (2), Grahame Park Way (3), Aerodrome Road (4). Black car from the Grahame Park Way entry passes the car's entry (about 30 m, 3.3 s) and leaves by Colindale Avenue, as the text says. |
| 8 | heritage-right | OK | No road on the right between the instruction (-840,-537) and Heritage Avenue (Valentina Avenue at -832 leaves on the left, north); Grahame Park Way single carriageway here (30); brown car westbound in the oncoming lane. |

## hendon-london-2
Route-level: follows its evidence roads (Aerodrome Road, Colindale Avenue, The Hyde, Montrose Avenue, Lanacre Avenue, Grahame Park Way; share 0.73, 2 known, within the owner's bar). Speeds stated (30 on Colindale Avenue, Burnt Oak Broadway, Montrose Avenue; 20 mph roundabout approach) match the scene.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry and hazards right: orange car from the west in the near lane (26 m, 2.9 s), then the blue car from the east in the far lane being joined (22 m); withTurnButtons puts the mirrors before the signal. Same wording issue as route 1: "turn right at the end of the road" (hendonRoute2.ts:82) with the Aviation Drive crossroads (right = Boulevard Drive) first. |
| 2 | colindale-crossing | OK | signals-4 crossing (-111.4,328.8) on Colindale Avenue, 140 m past Booth Road; car stops at its line (along 5.9); pedestrian from the left kerb, in the car's lane at the stop, at the far kerb at the green. Known beforeAfter issue applies: the approach's 'horn' (feedback) hides the line's PED_HORN (serious). |
| 3 | hyde-lights | OK | Stop 5.8 m before signals-0's Colindale Avenue stop line; pedestrian crossing 13116808619 across the mouth of Colindale Avenue from the left; right on to The Hyde runs north-west (endAt -711.7,595.9) as the text says. |
| 4 | montrose-right | Wrong | "Take the next road on the right" (:295) is said at (-990.1,206.2) on The Hyde, 81 m before node (-1039,142) where Southbourne Avenue (southbourne-avenue-4425830, two-way, leaving east-north-east) joins on the right; Montrose Avenue (-1096,75) is the second road on the right. Also the merged first decision (mirrors, signal) is paused already stopped at the turning point (:39-40). |
| 5 | montrose-pull-up | Wrong | The stop (-820,-107.5) (:366, :372) is 8.7 m past the mouth of The Greenway (one-way out of it, joining Montrose Avenue on the right at -826,-101): within 10 m of, and opposite, a junction (HC 243), while the answer says "well past Playfield Road, clear of the junction" (:383, :391). Playfield Road is 100 m back, also on the right, so the at-junction feedback (:385) names the wrong road. No road joins on the left: the pull_up_junctions.mjs entry (pullUpJunctions.ts:13) is a false positive (Montrose Avenue's own continuation counted as a side road because The Greenway ends at that node). |
| 6 | montrose-move-off | OK | Cyclist 18 m behind at the check, 35 m ahead at the clear, passing on the right; owner rule supplies the all-round routine. |
| 7 | heywood-mini | OK | Lanacre Avenue east into mini-25425218; Heywood Avenue leaves north (left); the green car from the east turns right into Heywood Avenue, round in front of the car's entry; ahead, no signal. |
| 8 | gpw-roundabout | OK | From the Grahame Park Way entry the next exit clockwise is Aerodrome Road (first exit); black car from Colindale Avenue round past the Grahame Park Way exit to Aerodrome Road (about 25 m, 2.8 s at the line); zebra 1678369416 is behind the stop. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- hendon-london-2 / montrose-right: "Take the next road on the right" is said 81 m before Southbourne Avenue, which joins on the right at (-1039,142); Montrose Avenue is the second road on the right (hendonRoute2.ts:295-296).
- hendon-london-2 / montrose-pull-up: the stop (-820,-107.5) is 8.7 m past The Greenway's junction (opposite side, HC 243: not within 10 m of or opposite a junction) while the answer says "clear of the junction" and names Playfield Road, 100 m back on the right (hendonRoute2.ts:366, 372, 383-385, 391; pullUpJunctions.ts:13 false positive).

## MINOR (one line each)
- hendon-london-1 / leave-test-centre: "At the end of the road, turn left" said 16 m before the Aviation Drive crossroads, where Aviation Drive ends (hendonRoute1.ts:80-81).
- hendon-london-1 / burroughs-pull-up: place choice removed at run time (no side road after the decision pause) but the explain still says to choose a place past Egerton Gardens, and the state puts Egerton Gardens "just on the left" when it is 16 m behind (hendonRoute1.ts:282, 302).
- hendon-london-2 / leave-test-centre: same crossroads wording, "turn right at the end of the road" (hendonRoute2.ts:82).
- Not counted: hendon-london-2 / montrose-right's merged first decision is asked stopped at the turning point (hendonRoute2.ts:39-40); hendon-london-1 / aerodrome-left asks for the signal "in good time on a 50 mph road" at a pause 15 m short of the stop line (hendonRoute1.ts:42, 411); known beforeAfter horn issue on hendon-london-2 / colindale-crossing; the shared move-off template grades a missed blind spot as serious with nobody near (both routes).
