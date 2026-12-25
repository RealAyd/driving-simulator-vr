# Leeds (The Old Fire Station) decision routes

Two "Decisions only" practice routes from the Leeds (The Old Fire Station) test centre, The Old Fire Station, Gipton
Approach, Leeds LS9 6NL (gov.uk's centre finder, 5 December 2026). Two routes per centre (the owner's decision, 8 December
2026; `../ROUTE2_BUILD_BRIEF.md`). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/leeds-old-fire-station-evidence.json`, December 2026. Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**The centre.** A temporary site: a DVSA notice passed on by the Motor Schools Association moved the tests booked at
Leeds Fearnville (Fearnville Leisure Centre, Oakwood Lane, 1.4 km north) here from 1 June 2026, "until further
notice". OpenStreetMap has the building ("The Old Fire Station", way 452496077) 4 m from the position we were given.
Its car park is a one-way aisle (Fire Station Houses, way 626437188) in from and out to the north-east-bound
carriageway of Gipton Approach, a dual carriageway, with a gap across to the other carriageway (ways 626437190 and
736495199); the three were added to the scene by their ids. The route starts in the aisle, facing the way out, and
turns left on to Gipton Approach. It comes back down the south-west-bound carriageway, turns right through the gap,
across the other carriageway, and finishes in the car park beside the building: the route planner always runs a route
on 80 m past its last junction. *To confirm: where candidates park (the notice says "where the cones show") and
where tests start and finish.*

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz,
routes 1 to 13, extended routes 1 to 3 and ADI routes 1 to 6). Its lists start and end at an older Leeds centre,
Hillcrest House on Harehills Lane, about 0.9 km west-north-west, so by the rules they count for roads further out only,
never for how a route leaves and returns. The roads round the Old Fire Station were "further out" then and are on the
lists. No free list or account for the Fearnville site, the one this centre replaced, was found; nothing first-hand
names a road.

## Route 1: Oakwood Lane and Oak Tree Drive (scene `leeds-old-fire-station-route-1`, 4.3 km)

Left out of the car park on to Gipton Approach, left at its end on to Wykebeck Valley Road, left at the mini-roundabout
into Oakwood Lane, the second exit at the Oakwood Lane roundabout on to Amberton Road, round the Oak Tree Drive
roundabout and down Oak Tree Drive (a dual carriageway) over its signal crossing, the first exit at the Foundry
Approach roundabout, along Foundry Approach, pulling up and moving off past Oak Tree Crescent, round Coldcotes Circus
into Coldcotes Drive, right at its end on to Oakwood Lane, right at the mini-roundabout on to Wykebeck Valley Road,
right into Gipton Approach and back down it to the car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left out of the car park on to Gipton Approach | An orange car coming up Gipton Approach from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Wykebeck Valley Road at the mini-roundabout, left into Oakwood Lane | A green car coming down Wykebeck Valley Road, from the right, going round it | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Oakwood Lane roundabout, second exit on to Amberton Road (Beech Lane is the first) | A black car coming round from Foundry Lane, from the right | Interior mirror, no signal on the approach; look right, give way; look right again, go (signal left once past Beech Lane) |
| 4 | Oak Tree Drive, the signal crossing by North Farm Road | Red; a pedestrian crossing from the car's side | Interior mirror, slow down, wait; on green, check the crossing both ways, go |
| 5 | Pull up on Foundry Approach, past Oak Tree Crescent | Oak Tree Crescent's mouth | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | A cyclist coming along Foundry Approach from behind, past the car | Mirror and blind spot, wait; again, go |
| 7 | Coldcotes Drive, right on to Oakwood Lane | A blue car coming up Oakwood Lane from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Wykebeck Valley Road, right into Gipton Approach | A grey car coming up Wykebeck Valley Road | Mirrors, signal right, position; wait; look into Gipton Approach, go |

**The mix** (rule 4), all of it: traffic lights and a pedestrian crossing (4), a large roundabout (3), a
mini-roundabout (2), emerging left (1) and right (7), a right turn across oncoming traffic (8) and the pull-up and
move-off pair (5, 6). The lights are a crossing's, not a junction's: the only junction lights in reach are on York
Road, a busy main road the lists use but the route does not need for the mix.

**Known junctions** (rule 3): the checker counts 4 of 8: the Wykebeck Valley Road / Oakwood Lane mini-roundabout (2),
the Oakwood Lane roundabout (3), the end of Coldcotes Drive (7) and the end of Gipton Approach (8). Also on the route,
driven: the end of Gipton Approach on the way out, the Oak Tree Drive roundabout, the Foundry Approach roundabout,
Coldcotes Circus and the mini-roundabout again on the way back. Not used: York Road and its lights at Gipton Approach
and Selby Road, the Foundry Lane mini-roundabout and South Parkway, which a second route could take.

**Overlap** (rule 3): 95% of 4.3 km on likely roads (Gipton Approach 1.0 km, Wykebeck Valley Road 1.0, Oak Tree Drive
0.60, Oakwood Lane 0.45, Foundry Approach 0.33, Coldcotes Drive 0.27, Amberton Road 0.24). Not named: the test
centre's car park aisle (Fire Station Houses, 150 m).

**Not copied.** The lists run these roads mostly the other way (in from York Road, up Wykebeck Valley Road or Oakwood
Lane to the roundabouts, back by Coldcotes Drive or Foundry Approach), and none starts where this route does; the order
of turns here is our own.

## Checker

`node tools/centres/check_route.mjs leeds-old-fire-station-1`: passes (4.3 km, 95% on likely roads, 4 of 8 at known
junctions, spacing met, the whole mix).

## Choices

- **Why this route.** The way out is fixed by the map: left on to the north-east-bound carriageway of Gipton Approach.
  Its end gives Wykebeck Valley Road, the lists' mini-roundabout and Oakwood Lane up to its roundabout, Amberton Road
  to Oak Tree Drive, the one signal crossing in reach, and Foundry Approach, a quiet straight for the pull-up. Coldcotes
  Drive brings the car back to Oakwood Lane for an emerging right turn, and the turn off Wykebeck Valley Road into the
  other carriageway of Gipton Approach is the right turn across oncoming traffic.
- **The second exit at the Oakwood Lane roundabout.** Amberton Road leaves to the west, a left turn by direction, but
  Beech Lane comes first: so no signal on the approach and a left signal once past Beech Lane (the Highway Code's
  intermediate exit), which the challenge teaches.
- **The pull-up.** No cars are parked along Foundry Approach. Street lights stand on the kerb about every 32 m: the
  car stops between two, 40 m past Oak Tree Crescent, its line 0.4 m nearer the kerb, every post 0.6 m or more clear
  of the car's box. The cyclist passes 2.9 m from the car's middle.
- **The right turn at the end.** The car waits 10 m short of the turn, where the grey car's lane is 3 m from it (it is
  the middle of the road there; further on, the road narrows into the turn and its lane is under 2.2 m from the car).
- **Left out.** York Road (an A road with junction lights, the lists' usual way out from Harehills) and Selby Road:
  a second route could go south and east by them; Halton Moor.

## Found on the map

- **The car park's way out meets the near carriageway beside the gap across to the far one**, with a small kerbed
  island between them; the car's line is moved 1.5 m to the left over 5 m to pass it.
- **Gipton Approach is a dual carriageway all the way**, each carriageway one-way (ways 1561060948 and 39909813
  north-east, 39909814 south-west), ending at Wykebeck Valley Road in two arms.
- **Coldcotes Drive is one-way eastbound** (two lanes) from Coldcotes Circus to Oakwood Lane; the westbound way is a
  separate one-way road 25 m south.
- **The Oakwood Lane roundabout is unnamed** on the map (way 39818836): the lists call it after Foundry Lane.

## Drives

`ROUTES=leeds-old-fire-station-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6
pass (the authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and
14, and with Skip ahead), 14 minutes on a shared machine. Without traffic: a pass with no faults, every pause as
depicted, each road user at its point, nothing hit, nothing off the road, no red light run, the closest scripted road
user 2.76 m (the grey car, as the car waits to turn right).

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the crossing's pause moved to where the red stops the car, and the
car's line moved clear of three kerbs it cut (the car park's way out, the end of Gipton Approach, the Foundry Approach
roundabout's entry). Tested on the engine at commit 927949b.

## Route 2: York Road (scene `leeds-old-fire-station-route-2`, 3.2 km)

South and east, where route 1 goes north. Left out of the car park on to Gipton Approach, right at its end on to Wykebeck Valley Road, left at its end on to York Road (the A64, a dual carriageway), pulling up and moving off on it, east
through the Killingbeck lights to the Oak Tree Lane lights and back west by the Magnolia Road slip, over York Road's
signal crossing by Highways and through the Selby Road lights, right at the Gipton Approach lights and up Gipton Approach to the
car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | The end of Gipton Approach, right on to Wykebeck Valley Road | A blue car coming up Wykebeck Valley Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | The end of Wykebeck Valley Road, left on to York Road | A grey car coming along York Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Pull up on York Road eastbound | A cyclist behind | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, on along York Road | Mirror and blind spot, wait; again, go |
| 5 | York Road westbound at the Killingbeck lights (traffic lights) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 6 | York Road westbound, the signal crossing by Highways | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 7 | York Road westbound at the Selby Road lights (traffic lights) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 8 | York Road at the Gipton Approach lights, right into Gipton Approach | Green; an orange car coming through the other way | Mirrors, signal right, position; wait in the junction; look into Gipton Approach, go |

**The mix**: traffic lights (5, 7, 8) with pedestrian crossings (5, 6, 7), emerging right (1) and left (2), a right turn
across oncoming traffic (8, at the lights) and the pull-up and move-off pair (3, 4). **Not on this route: a roundabout
and a mini-roundabout** (route 1 has both, and the lists' others are north of the centre, on route 1's side): south and
east of the centre the roads are York Road, a dual carriageway, and the estates off it. Three of the eight are signal
crossings on York Road: the roads south and east give no other kind at the spacing the rules ask, and the crossings
beyond a junction's own line (the Killingbeck lights eastbound, the Oak Tree Lane lights) cannot be staged, as the car
stops at the junction's line. The way back east to west is the map's: York Road through the Oak Tree Lane lights and
the Magnolia Road slip.

**Known junctions**: 4 of 8: the end of Gipton Approach (1), the end of Wykebeck Valley Road on York Road (2), the York
Road / Selby Road lights (7) and the York Road / Gipton Approach lights (8).

**Overlap**: 92% of 3.2 km on likely roads (York Road 2.00 km, Gipton Approach 0.59, Wykebeck Valley Road 0.35); not
named: the car park aisle and the slips at the Killingbeck and Oak Tree Lane junctions. As route 1: the lists start at
an older centre, so their roads count only further out; Gipton Approach is the centre's own road.

**Two routes together**: both leave the car park on to Gipton Approach and drive it to its end (route 1 turns left
there, route 2 right; route 1's first challenge is the way out, route 2's the right turn at its end). They share nothing else
but Gipton Approach back to the car park (route 1 down its south-west carriageway, route 2 up the north-east one).
16 different challenges.

### Checker

`node tools/centres/check_route.mjs leeds-old-fire-station-2`: passes (3.2 km, 92% on likely roads, 4 of 8 at known
junctions, spacing met); the mix as above.

### Found on the map

- **The pull-up** is on York Road (40 mph): on Gipton Approach a car at the kerb leaves others 1.2 m, too little to pass.
- **York Road is a dual carriageway** with no right turns at Wykebeck Valley Road or Oak Tree Lane: the car goes east
  and comes back by the Magnolia Road slip at the Oak Tree Lane lights.
- **The signal crossings' stop points** are where the car stops for the red (2 to 4 m short of the line).
- **Leaving the car park** the car's line is kept clear of the kerb tip as route 1's; at the end of Gipton Approach it
  is kept out from the island's tip; turning right off York Road into Gipton Approach it is kept clear of a street-name
  post.
- **York Road's crossing east of Killingbeck (eastbound) and the one west of it (westbound)** have lights but no
  crossing drawn on the map; not used.

### Drives

`ROUTES=leeds-old-fire-station-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring
rules, the way clear of parked cars, the drive without traffic, traffic patterns 4 and 14, and Skip ahead). Without
traffic: a pass with no faults, 16 of 16 pauses as depicted, nothing hit, nothing off the road, no red light run;
closest scripted road user 2.7 m (the cyclist passing the car at the kerb). Fixed on the way: the cyclist set going
from behind the car, the kerb and post fixes above, the grey car on York Road started past the Selby Road lights (it
was held there), and in traffic a car close behind a stopped cyclist near the Killingbeck lights and a long wait at the
Selby Road red (that junction is now challenge 7, in place of the Rookwood Avenue crossing first tried).

## Open items

- Route 2: whether tests use York Road (the A64) from this centre; the lists' York Road roads are from the older
  centre.

- The site is temporary ("until further notice"): recheck gov.uk's centre finder monthly; a route from Fearnville
  would be built again if tests go back.
- Where candidates park and where tests start and finish.
- A source for the current site (the lists predate the move), and a first-hand one.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
