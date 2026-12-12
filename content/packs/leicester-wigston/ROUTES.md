# Leicester (Wigston) decision routes

Two "Decisions only" practice routes from the Leicester (Wigston) test centre, Tigers Road, off Saffron Road, South
Wigston, Leicester LE18 4WS (gov.uk's Find a driving test centre, searched for LE18 4WS on 12 December 2026: car,
motorcycle module 1 and 2, ADI part 2 and 3 tests). A requested centre (Premium), built on 12 December 2026 to the
owner's review standard (`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published evidence in
`content/sources/pass2/leicester-wigston-evidence.json`. Practice routes, not confirmed test routes. How they were chosen
and built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/leicester-wigston/leicester-wigston-route-1.png` and
`leicester-wigston-route-2.png`.

**The address.** gov.uk, routepov.com and every published list give Tigers Road. postcodes.io puts LE18 4WS 50 m
north-west of gov.uk's pin, on the same site. Not moved.

**Start and finish.** OpenStreetMap does not tag the centre. gov.uk's map pin (52.583734, -1.140518) falls on a car park
on the north side of Tigers Road beside a service road into it (way 204280642), with a long building on its north side
(satellite imagery, Esri World Imagery, viewed, not kept). Every published list starts "DTC Tigers Rd ... Saffron Rd"
and ends "Tigers Rd Right DTC": coming in from Saffron Road the centre is on the right, the north side, which matches the
pin. So:

- **Departure** (both routes): the service road beside the pin out on to Tigers Road, 52.583557, -1.140256, left (east)
  to the Saffron Road mini-roundabout, 110 m. The car starts on the car park aisle (way 1561325185) at 52.58384,
  -1.14080, facing the service road (52.583830, -1.140797).
- **Return**: route 1 comes back along Tigers Road and turns right into the next service road west (way 204280659, at
  52.583404, -1.142044), into the west end of the same aisle, finishing on the aisle at 52.583815, -1.140942, just behind where it started (a loop, so
  the drive does not finish on the stretch it starts on). Route 2 turns right into the service road beside the pin
  (52.583557, -1.140256), the one it left by, and finishes on the aisle at 52.583732, -1.141505.

`osm-patches.json` names the three unnamed service ways "Driving Test Centre" so the planner can use them. No street
imagery or instructor footage could be viewed here (YouTube answers this machine with its sign-in and bot check):
*which door, and where the cars wait to leave, are to confirm on site.*

## Evidence (the owner's standard, point 1)

- **routepov.com/centres/leicester-wigston**: 15 GPS traces recorded on real tests from the centre (5.6 to 11 miles, 14
  to 27 minutes; routes last updated 13 November 2026), all starting and finishing at the centre. The roads they use
  most: Saffron Road 15 of 15, Tigers Road 15, Leicester Road 14, Saffron Lane 13, St Thomas Road 9, Welford Road 8,
  Station Road 7, Little Glen Road 6. "Leicester Road" and "Welford Road" are names carried by roads in both Wigston and
  Glen Parva/Blaby; the page does not say which. The individual trace pages were not read.
- **fskdriving.co.uk/test-routes**: no page for this centre (leicester-wigston and wigston both 404; the site's route
  index lists no Leicester centre).
- **The fifteen published lists** (intensivelessons.co.uk, copied word for word on drivingtesttips.biz: counted once).
  The lists DVSA once published, all from "DTC Tigers Rd": north by Gloucester Crescent, Cumberland Road ("EOR right
  Dorset Ave"), Dorset Avenue ("EOR left Gloucester Crescent"), Glenbourne Road, Stonesby Avenue, Trenant Road and
  Saffron Lane; south and west by St Thomas Road, Little Glen Road ("2 x mini roundabout"), Leicester Road, the Blaby
  Bypass roundabouts and Lutterworth Road; east by Blaby Road, Station Road and Wigston; back by "Saffron Rd Mini
  roundabout left/right Tigers Rd, Right DTC". Old, but every list starts and ends at the current site.
- **YouTube** (titles, descriptions and chapter lists from the search page; the videos themselves could not be opened):
  - Drive Wizard, "South Wigston Driving Test Routes 1 of 15" to "15 of 15" (about 2020): an instructor driving the
    published lists. 1 of 15: leaving the test centre 0:00, Dorset Avenue 1:33, Asquith Way right turn 7:07, Welford Road
    8:40, Horsewell Lane 17:38, Station Road and South Wigston 21:31. 2 of 15: Saffron Road 0:29, Countesthorpe Road
    2:34, Blaby Bypass 19:08, Leicester Road 22:22, Little Glen Road 25:10, Tigers Road 29:35. 3 of 15: Little Glen Road
    2:58, Leicester Road 6:24, Glenhills Way 13:06, Saffron Lane 18:55, Glenboume (Glenborne) Road 24:09, Gloucester
    Crescent 24:43, Saffron Road 27:04. 12 of 15: Saffron Road 0:27, Blaby Bypass 18:34, Leicester Road 20:58, Glenhills
    Way 25:00, Tigers Road 29:47. Also "Real Driving Test 2024, South Wigston" (28 August 2024; no roads in what could be
    read) and the Pork Pie Roundabout's thirty directions.
  - R Drive School of Motoring: "WIGSTON DRIVING TEST ROUTE - FULL COMMENTARY DRIVE" (about January 2026): Navigating
    Saffron Road 1:03, junctions and roundabouts 7:27, Brook Street and Attfield 18:04, bypass and roundabouts 23:16,
    traffic lights 24:59, back to the centre 28:32; "Wigston Test Route | Full lesson" (through Blaby and Whetstone);
    "Pork Pie Roundabout - Fully Explained | Wigston Test Area"; "Driving Test Area in Wigston with Belle: Pork Pie
    Roundabout, Saffron Lane & Aylestone Road"; "COMMON FAILS AT WIGSTON JUNCTIONS!", "REAL WIGSTON DRIVING TEST" and
    "Wigston Driving Test Route | FULL Driving Instructor Commentary" (31 October 2026): no roads named in what could be
    read.
  - Sama's & Ziims Driving Academy: "Wigston Test centre test route Blabybypass" (the lane to take towards the Blaby
    Bypass from the centre) and "South Wigston Test Route".
  - Leicester north Driving school: "WIGSTON SHACKERDALE ROAD ROUTE", "WIGSTON COUNTESTHORPE ROUTE", "WIGSTON FOSSE PARK
    ROUTE", "WIGSTON PORK PIE ROUNDABOUT 5th EXITS".
  - Testroute (November 2026): "Wigston Driving Test Route (Leicester): Blaby" and "...: Wigston" (titles only).
  - Kevbobster: "Practical driving test route in South Wigston, Leicester, 11:01 22/03/26" (a real test, no audio; no
    roads in what could be read). Drive With ROW (Knighton Lane East from Saffron Lane) and Sapphire Driving School
    (Racecourse Roundabout): beyond these routes.

42 confirmed and 10 likely roads, 5 confirmed and 9 likely junctions. **The roads the recorded tests use most are in the
routes**: Saffron Road (both), Tigers Road (both), Leicester Road (route 1), Saffron Lane (route 2), St Thomas Road (route
1), Little Glen Road (route 1). Welford Road and Station Road (8 and 7 of 15) run into Wigston, 2 to 2.5 km east, beyond
a scene the engine can build round the centre with these routes in it; the Pork Pie Roundabout (s3, s4, s6) is left out
because its lights run round a multi-lane ring the engine does not model (our judgement).

**The junctions at the start and end.** Tigers Road's end on Saffron Road is a mini-roundabout, 110 m from the way out.
Each route takes one of the two as its first challenge (spacing): route 1 the way out, route 2 the mini-roundabout.

## Route 1: Little Glen Road and the Blaby Bypass (scene `leicester-wigston-route-1`, 6.1 km)

South and west, and back the same way: left out of the test centre on to Tigers Road, right at the mini-roundabout,
Saffron Road south to the St Thomas Road lights, right on to St Thomas Road, west through its signal crossing and on as
Little Glen Road (pulling up and moving off), ahead through the Bayswater Drive and Westminster Drive mini-roundabouts to
Leicester Road, left on to Leicester Road, the Blaby Bypass roundabout (third exit, back north), Leicester Road north,
right back into Little Glen Road, Little Glen Road and St Thomas Road east, left at the lights up Saffron Road, left at
the Tigers Road mini-roundabout, and right into the test centre by the west service road.

**Reworked on 12 December 2026** for the checker's bar for new routes (at least 80% on confirmed or likely roads, at least
4 of 8 at known junctions). The first route 1 came back by Hillsborough Road and Sturdee Road, which no source names (70%).
It now comes back by Little Glen Road, the road the recorded tests and the lists use. Challenges 1 to 6 are unchanged.
Challenge 7, the right turn across oncoming traffic, moved from Hillsborough Road to Little Glen Road. Challenge 8 moved
from the end of Sturdee Road (emerging right) to the Tigers Road mini-roundabout (left from Saffron Road). Both are at
junctions the lists name.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Tigers Road (52.583634, -1.140257) | A white car coming along Tigers Road from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (the centre); s1: every recorded test starts here; s2: "DTC Tigers Rd" |
| 2 | Pedestrian crossing at the traffic lights | St Thomas Road, the signal crossing 110 m west of the Saffron Road lights (52.579549, -1.137934) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down; on green, check both ways, go | s1: St Thomas Road on 9 of 15 tests; s2: the Saffron Road and St Thomas Road junction |
| 3 | Pulling up on the left | Little Glen Road, past Alderleigh Road (52.579722, -1.143359) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Little Glen Road: 6 of 15 tests (s1); s2, s3 |
| 4 | Moving off | Little Glen Road, from the stop (52.579722, -1.143359) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Little Glen Road (s1, s2, s3) |
| 5 | Mini-roundabout, ahead | Little Glen Road at the Westminster Drive mini-roundabout (52.578719, -1.150215) | A red car coming out of Westminster Drive, on the right, round the mini-roundabout ahead | Interior mirror, no signal; look right, give way; look right again, go | s2: "Little Glen Rd 2 x mini roundabout" |
| 6 | Roundabout, right turn (third exit, back the way the car came) | Leicester Road at the Blaby Bypass roundabout (52.578778, -1.163759) | A green car coming round from the Blaby Bypass, on the right | Mirrors, signal right; look right, give way; look right again, go | s2: "Leicester Rd Roundabout"; s3: Blaby Bypass; s5: the lane to the Blaby Bypass from the centre; Leicester Road: 14 of 15 (s1) |
| 7 | Right turn across oncoming traffic | Leicester Road, right into Little Glen Road (52.581559, -1.163197) | A silver car coming down Leicester Road at 40 mph | Mirrors, signal right; wait; look into Little Glen Road, go | s2: Little Glen Road and Leicester Road (routes 6, 8); s3 route 3; Leicester Road 14/15, Little Glen Road 6/15 (s1) |
| 8 | Mini-roundabout, left turn | Saffron Road at the Tigers Road mini-roundabout, left into Tigers Road (52.583648, -1.138526) | A black car coming down Saffron Road, on the right, round the mini-roundabout into Tigers Road | Mirrors, signal left; look right, give way; look right again, go | s2: "Saffron Rd Mini roundabout left Tigers Rd"; s1: both roads 15 of 15 |

**The mix** (rule 4): traffic lights with a pedestrian crossing (2), a large roundabout (6) and mini-roundabouts (5, 8),
emerging left (1), a right turn across oncoming traffic (7) and the pull-up and move-off pair (3, 4). No emerging right.
Coming back east, neither Little Glen Road mini-roundabout has traffic from the right: Bayswater Drive and Westminster
Drive both come in from the north. The only emerging right turn on the way back was off the evidence's roads (Sturdee
Road). Route 2 has one (Cumberland Road on to Dorset Avenue).

**Known junctions** (rule 3): 6 of 8. The checker counts the centre's way out (1), the Saffron Road and St Thomas Road
lights (2: the instruction is given at them; the crossing itself is 110 m on), the Westminster Drive mini-roundabout (5),
the Blaby Bypass roundabout (6), Little Glen Road's end on Leicester Road (7) and the Tigers Road mini-roundabout (8).
Counted strictly, at the junction where the decision is taken: 5 of 8 (1, 5, 6, 7, 8).

**Overlap** (rule 3): 96% of 6.1 km on confirmed or likely roads (Little Glen Road 3.21 km, Saffron Road 1.00 km,
Leicester Road 0.66 km, St Thomas Road 0.64 km, Tigers Road 0.34 km). Not named by any source: the centre's service roads
and aisle, and the roundabout's own carriageway.

**Shared roads within the route.** Little Glen Road, St Thomas Road and Leicester Road's 340 m from Little Glen Road to
the roundabout are driven both ways. The decisions differ. Going west: the signal crossing, the pull-up and move-off,
and the Westminster Drive mini-roundabout. Coming back east: the right turn into Little Glen Road, then nothing until the
Tigers Road mini-roundabout. Each decision's points lie exactly on its own pass, 3 m or more from the other.

### Checker

`node tools/centres/check_route.mjs leicester-wigston-1` (the bar from 12 December 2026): 6.1 km, 96% on confirmed or
likely roads, 6 of 8 at known junctions, spacing met. One note: no emerging right (route 2 has it). Passes.

### Choices

- **Why this route.** Saffron Road, Tigers Road, Leicester Road, St Thomas Road and Little Glen Road are on 15, 15, 14, 9
  and 6 of the 15 recorded tests. The published lists and Drive Wizard's drives take Little Glen Road's two
  mini-roundabouts to Leicester Road and the Blaby Bypass, and Sama's & Ziims' lane guide is for that way out.
- **The St Thomas Road junction** is lights now (the old lists have a mini-roundabout). Saffron Road ends at it 500 m from
  the way out, so its own decision would come 190 m after a pull-up placed 300 m from the start. The challenge is
  therefore the signal crossing 110 m on, westbound, and the turn at the junction lights is driven through. "Follow the
  road ahead" is said once the car is on St Thomas Road.
- **The pull-up** is on Little Glen Road past Alderleigh Road: no side road on either side for 190 m (the prison is on
  the north side, gardens on the south) and no car parked at either kerb. **Left unshifted** (the known engine limit):
  the route drives Little Glen Road both ways, so the car stops in its lane rather than pulled in to the kerb, and the
  cyclist passes 2.4 m out.
- **The Westminster Drive mini-roundabout** is the second of the two. The first, Bayswater Drive, is 270 m after the
  pull-up and would break the spacing rule. Little Glen Road goes on ahead and no road leaves on the left, so the
  instruction is "follow the road ahead" and no signal is asked.
- **The Blaby Bypass roundabout** has three arms: Leicester Road north (the way in, two lanes), Leicester Road south into
  Blaby (first exit) and the Blaby Bypass (second). Back north on Leicester Road is the third exit, and the instruction
  gives that real exit number.
- **Little Glen Road from Leicester Road**: "the next road on the right" is said 150 m before it. New Bridge Road, between
  them, is on the left.
- **The Tigers Road mini-roundabout** from the south: Tigers Road is the first exit, a left turn. The black car from
  Saffron Road north goes round past the south entry into Tigers Road, ahead of the car.

### Drives

`CENTRE=leicester-wigston ROUTES=leicester-wigston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (12 December, after the rework, 745 s): the rules; the path and every actor clear of the parked cars;
driven with the right answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 2: Dorset Avenue and Stonesby Avenue (scene `leicester-wigston-route-2`, 4.2 km)

North and east, where route 1 goes south and west: left out of the test centre, left at the Tigers Road mini-roundabout,
Saffron Road north, right at the Gloucester Crescent mini-roundabout, left into Cumberland Road, right on to Dorset
Avenue (pulling up and moving off), left on to Gloucester Crescent, north up Glenborne Road, left on to Stonesby Avenue,
north-west through its signal crossing, left at the Trenant Road mini-roundabout, Trenant Road west, left at the Saffron
Lane mini-roundabout, Saffron Lane and Saffron Road south, right at the Tigers Road mini-roundabout, and right into the
test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: mini-roundabout, left turn | Tigers Road at the Saffron Road mini-roundabout (52.583711, -1.138774) | A white car coming up Saffron Road, on the right, round the mini-roundabout ahead | Mirrors, signal left; look right, give way; look right again, go | s1: Tigers Road and Saffron Road on 15 of 15; s2: "DTC Mini roundabout left Saffron Rd"; s3 |
| 2 | Emerging, right turn | The end of Cumberland Road, right on to Dorset Avenue (52.589072, -1.138599) | A blue car coming along Dorset Avenue from the right, out round the parked cars | Mirrors, signal right; look right, give way; look right and left, go | s2: "Cumberland Rd EOR right Dorset Ave"; s3: Dorset Avenue |
| 3 | Pulling up on the left | Dorset Avenue, between Northumberland Road and Cheshire Drive (52.589287, -1.133758) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Dorset Avenue (s2, s3) |
| 4 | Moving off | Dorset Avenue, from the kerb (52.589287, -1.133759) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Dorset Avenue (s2, s3) |
| 5 | Emerging, left turn | The end of Dorset Avenue, left on to Gloucester Crescent (52.590438, -1.129452) | A red car coming up Gloucester Crescent from the right | Mirrors, signal left; look right, give way; look right and left, go | s2: "Dorset Ave EOR left Gloucester Crescent" |
| 6 | Pedestrian crossing at the traffic lights | Stonesby Avenue, the signal crossing before the Trenant Road mini-roundabout (52.595075, -1.136027) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down; on green, check both ways, go | s2: Stonesby Avenue and "Trenant Rd mini roundabout left Stonesby Avenue" |
| 7 | Mini-roundabout, left turn | Trenant Road at the Saffron Lane mini-roundabout (52.593341, -1.140183) | A green car coming down Saffron Lane, on the right, round the mini-roundabout ahead | Mirrors, signal left; look right, give way; look right again, go | s2: "Saffron Rd Right Trenent Rd"; Saffron Lane: 13 of 15 (s1) |
| 8 | Right turn across oncoming traffic | Tigers Road, right into the test centre (52.583552, -1.140136) | A silver car coming along Tigers Road towards the car | Mirrors, signal right; wait; look into the way in, go | s2: "Tigers Rd Right DTC"; s1: every test returns here |

**The mix** (rule 4): traffic lights with a pedestrian crossing (6), mini-roundabouts (1, 7), emerging right (2) and left
(5), a right turn across oncoming traffic (8) and the pull-up and move-off pair (3, 4). No large roundabout: none lies on
route 2's roads (the Pork Pie Roundabout's lights are beyond the engine, above); route 1 has one (the Blaby Bypass
roundabout).

**Known junctions** (rule 3): 6 of 8: the Tigers Road mini-roundabout and the centre's way in (1, 8), the end of
Cumberland Road (2), the end of Dorset Avenue (5), the Stonesby Avenue crossing beside the Trenant Road mini-roundabout
(6) and the Saffron Lane mini-roundabout at Trenant Road (7). Met.

**Overlap** (rule 3): 96% of 4.2 km on confirmed or likely roads (Saffron Road 1.00 km, Dorset Avenue 0.69 km, Stonesby
Avenue 0.61 km, Saffron Lane 0.39 km, Trenant Road 0.37 km, Cumberland Road 0.30 km, Gloucester Crescent 0.23 km, Tigers
Road 0.22 km). Not named: the centre's service road and aisle.

**Different from route 1** (the owner's rule on shared roads). Both routes leave by Tigers Road and come back down
Saffron Road and Tigers Road. Route 1's first decision is at the way out (emerging left on to Tigers Road), with the
mini-roundabout driven through to the right; route 2's is at the mini-roundabout (left, with a car coming round from
Saffron Road south), with the way out driven through. Coming back, route 1's last decision is the Tigers Road
mini-roundabout from Saffron Road south (left, a car coming down Saffron Road), and it turns in by the west service road
without a decision; route 2's last decision is the right turn in by the service
road it left by, with a car coming along Tigers Road. Route 1 drives Saffron Road from the St Thomas Road lights north to Tigers Road; route 2 drives it from Dorset Avenue
south to Tigers Road. The Tigers Road mini-roundabout is entered from different arms with different traffic.

### Checker

`node tools/centres/check_route.mjs leicester-wigston-2`: 4.2 km, 96% on confirmed or likely roads, 6 of 8 at known
junctions, spacing met; one note: no large roundabout (route 1 has it).

### Choices

- **Why this route.** Old list routes 1 and 11 go Gloucester Crescent, Cumberland Road, Dorset Avenue and back on to
  Gloucester Crescent, and routes 4, 14 and 15 use Stonesby Avenue, Trenant Road and Saffron Lane; Drive Wizard drives
  Dorset Avenue, Glenborne Road and Gloucester Crescent; Saffron Lane is on 13 of 15 recorded tests.
- **The pull-up** is on Dorset Avenue where no car is parked at either kerb for 50 m behind and ahead (cars park along
  its south side), between Northumberland Road and Cheshire Drive.
- **The Stonesby Avenue crossing** is 20 m before the Trenant Road mini-roundabout. The examiner's direction is for the
  mini-roundabout ("At the mini-roundabout, turn left"); the decision is at the crossing, and the mini-roundabout (first
  exit) is driven through after it.
- **Glenborne Road's end on Stonesby Avenue** (a left turn) is 315 m after the Dorset Avenue decision and is driven
  through: a pull-up on Glenborne Road's 220 m would be within 300 m of both.
- **Tigers Road** is 6 m wide with cars parked on its north side: the silver car comes out of the west service road,
  eases out round the parked cars, keeps to its own side, 1.6 m from the middle, past the car waiting to turn, and eases
  out again round the parked cars past it.
- **The car drives Tigers Road and the service road both ways** (out and back in by the same way, as the lists have it).
  No stop or pull-up is shifted towards a kerb there (the known engine limit).

### Drives

`CENTRE=leicester-wigston ROUTES=leicester-wigston-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (12 December, 359 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.
