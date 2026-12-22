# Chadderton decision routes

Two "Decisions only" practice routes from the Chadderton test centre at 9 Broadgate, Broadway Business Park,
Chadderton, Oldham OL9 9XA (gov.uk's Find a driving test centre, searched for OL9 9XA on 10 December 2026: car and ADI
part 3 tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/chadderton-evidence.json`, December 2026; reworked on 11 December 2026
after the owner's review, with the sources the owner supplied. Practice routes, not confirmed test routes. How they
were chosen and built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/chadderton/chadderton-route-1.png` and
`chadderton-route-2.png`.

**The address.** Pass 1 noted pages giving OL9 0HX as well as OL9 9XA. OL9 0HX comes only from passrates.uk's location
line; the same pages give OL9 9XA. gov.uk, Drive Johnson's, drivingtesttips.biz, intensivelessons.co.uk, Total Drive,
routepov.com and FSK Driving all give 9 Broadgate, OL9 9XA. Not moved.

**Start and finish (the 210 m question).** gov.uk's map pin (53.532263, -2.169110) is the OL9 9XA postcode point. On
satellite imagery (Esri World Imagery, viewed, not kept) it falls on a haulage yard with lorry trailers. OpenStreetMap
tags the centre itself ("Chadderton Test Centre", DVSA, node 13321618148, November 2025) 210 m south-south-east, on the
large building with a marked bay and lane yard and its own one-way loop in and out off Broadgate: the DVSA site. FSK
Driving's route sets off from "the Broadway Business Park end of Broadgate", and all ten of routepov.com's recorded
tests start and finish at the centre. So both routes use the OpenStreetMap site:

- **Departure**: the loop's way out on to Broadgate, 53.530724, -2.167720 (the car starts on the loop at 53.530588,
  -2.168012).
- **Return**: the loop's way in off Broadgate, 53.530562, -2.167524; the drive ends on the aisle round the car park
  (way 167003770), 53.531085, -2.168645.

No Street View or instructor footage could be viewed from here: *which door, and where tests wait to leave, are to
confirm on site.*

**Evidence.** routepov.com's ten GPS traces of real tests from the centre count the roads they use: Greengate 10 of 10,
the Greengate Roundabout 8, Grimshaw Lane 8, Middleton Road 5, Broadway 4, Hollinwood Avenue 4, Oldham Road 4, Foxdenton
Lane 3. FSK Driving's practice route goes Broadgate, Grimshaw Lane, left on to Greengate, right into Mainway East and
round the Mainway and Kingsway roundabouts, and it teaches lane choice at the Greengate Roundabout. Earlier sources:
drivingtesttips.biz (the A663's dual carriageways), Drive Johnson's (Broadway's junctions; crossroads at lights) and
passrates.uk (generated: the A669, the A627, Hollinwood). The two YouTube videos the owner gave could not be read here
(YouTube answers this machine with its bot check): only their titles were recorded, "Chadderton Driving Test Route -
17/09/25" (MDS) and "New Chadderton Test Route" (ADT); no roads or timestamps. 7 confirmed and 9 likely roads, 1
confirmed and 9 likely junctions.

**Greengate, the Greengate Roundabout and Grimshaw Lane.** Route 1 is built round them: out by Broadgate and Grimshaw
Lane, Greengate from Grimshaw Lane to the Greengate Roundabout (1.8 km), and the roundabout itself. Route 2 drives
Grimshaw Lane's east arm and the bend into Broadgate on its way back.

**The M60 slip road at the Broadgate roundabout.** Only one slip road meets the roundabout: the M60 off-slip (way
82291110), one way into the roundabout on its south-west side. Scenes do not build motorways, so it is built as a link
road (`osm-patches.json`): it is seen, and traffic comes off it into the roundabout; no route drives it. It is a way in
only, so exits are counted as on the road: from junction 21, Broadgate north is the first exit; from Broadgate north,
Gateway Crescent is the first and the road to junction 21 the second.

## Route 1: Greengate and Hollinwood Avenue (scene `chadderton-route-1`, 7.1 km)

North-west, then south and back from the east: left out of the test centre on to Broadgate, north and straight on into
Grimshaw Lane, left on to Greengate, right into Mainway East, all the way round the Mainway roundabout (third exit),
right out of Mainway East on to Greengate, south past Moston Road and under the M60 to the Greengate Roundabout (second
exit), Hollinwood Avenue east to Hollinwood, Semple Way to junction 21, Broadgate to its roundabout (first exit),
Broadgate north and left into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Broadgate (53.530683, -2.167807) | A white car coming up Broadgate from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (the centre); s5: every recorded test starts here; s6 sets off along Broadgate |
| 2 | Pulling up on the left | Broadgate, north of the business park (53.535483, -2.169107) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Broadgate (s5, s6) |
| 3 | Moving off | Broadgate, from the kerb (53.535725, -2.169095) | A cyclist coming up from behind | Mirror and blind spot, wait; again, go | Broadgate (s5, s6) |
| 4 | Right turn across oncoming traffic | Greengate, right into Mainway East (53.539119, -2.175207) | A silver car coming up Greengate at 40 mph | Mirrors, signal right; wait; look into Mainway East, go | s6: "turn right onto Mainway East"; Greengate on 10 of 10 tests (s5) |
| 5 | Roundabout, right turn (third exit, back the way the car came) | The Mainway roundabout (53.537396, -2.181361) | A green car coming round from Kingsway, on the right | Mirrors, signal right; look right, give way; look right again, go | s6: the Mainway roundabout |
| 6 | Emerging, right turn | The end of Mainway East, right on to Greengate (53.539071, -2.175364) | A blue car coming up Greengate from the right | Mirrors, signal right; look right, give way; look right and left, go | s6 (the same junction); Greengate (s5) |
| 7 | Pedestrian crossing at the traffic lights: Greengate Roundabout (roundabout, lights, crossing; second exit) | Greengate at the Greengate Roundabout's lights (53.526232, -2.176123) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go | s5: 8 of 10 tests; s6's Greengate Roundabout tutorial |
| 8 | Roundabout, left turn (first exit) | The Broadgate roundabout from junction 21, on to Broadgate north (53.528195, -2.162877) | A black car coming round from Gateway Crescent, on the right | Mirrors, signal left; look right, give way; look right again, go | Broadgate (s5, s6); Hollinwood Avenue before it (s5) |

**The mix** (rule 4): traffic lights with a pedestrian crossing (7), large roundabouts (5, 7, 8), emerging left (1) and
right (6), a right turn across oncoming traffic (4) and the pull-up and move-off pair (2, 3). No mini-roundabout: none
lies on route 1's roads; route 2 has one (the Eaves Lane mini-roundabout).

**Known junctions** (rule 3): 4 of 8: the Greengate and Mainway East junction (4, 6), the Mainway roundabout (5) and the
Greengate Roundabout (7). Met.

**Overlap** (rule 3): 88% of 7.1 km on confirmed or likely roads (Greengate 1.79 km, Broadgate 1.74 km, Hollinwood Avenue
1.48 km, Mainway East 0.90 km, Grimshaw Lane 0.25 km). Not named by any source: Semple Way (0.57 km, the A6104's way to
junction 21), the centre's loop and aisle.

### Checker

`node tools/centres/check_route.mjs chadderton-1`: 7.1 km, 88% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; one note: no mini-roundabout (route 2 has it).

### Choices

- **Why this route.** The recorded tests nearly all use Greengate, the Greengate Roundabout and Grimshaw Lane; FSK's
  route adds Mainway East and its roundabout. Route 1 takes all of them, then Hollinwood Avenue (4 of 10 tests) back to
  junction 21 and the Broadgate roundabout.
- **Mainway East** gives the right turn across oncoming traffic going in and the emerging right turn coming out (a 40
  mph road with traffic from the right in the near lane), with the Mainway roundabout's third exit between them. The two
  are 1 km apart along the route.
- **The Greengate Roundabout** is controlled by lights. The decision there is the signal crossing at its entry (red,
  someone crossing; then green). The instruction is the real exit number: the second exit, Hollinwood Avenue, after
  Greengate East.
- **The Broadgate roundabout** from junction 21: the first exit, Broadgate north. The M60 slip road comes in between
  but is a way in only, so it is not counted; the instruction and the left signal match the road.

### Drives

`CENTRE=chadderton ROUTES=chadderton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (11 December, 2222 s): the rules; the path and every actor clear of the parked cars; driven with the right answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 2: Whitegate Lane and Foxdenton Lane (scene `chadderton-route-2`, 4.6 km)

South and east, where route 1 goes north-west: right out of the test centre on to Broadgate, the Broadgate roundabout
(second exit) to junction 21, left on to Broadway (the A663), north through the Gorse Street lights, right at the
Whitegate Lane lights, along Whitegate Lane, left at the Eaves Lane mini-roundabout, north-west up Eaves Lane to the
Broadway lights, across into Foxdenton Lane, north-west along Foxdenton Lane (pulling up and moving off), Grimshaw Lane's
arm from Foxdenton Lane, left at the bend into Broadgate, south down Broadgate and right into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Broadgate (53.530684, -2.167806) | A white car coming up Broadgate from the right | Mirrors, signal right; look right, give way; look right and left, go | gov.uk; s5 (every test starts here) |
| 2 | Roundabout, ahead (second exit) | The Broadgate roundabout from Broadgate north, towards junction 21 (53.52869, -2.164085) | A black car coming off the M60 slip road and round, on the right | Interior mirror, no signal; look right, give way; look right again, go | Broadgate (s5, s6); the M60 slip on the map |
| 3 | Mini-roundabout, left turn | Whitegate Lane at the Eaves Lane mini-roundabout (53.531886, -2.150662) | A yellow car coming along Thompson Lane, on the right, round into Eaves Lane | Mirrors, signal left; look right, give way; look right again, go | s1: mini-roundabouts on test routes (in general); after Broadway (s1, s2, s5) |
| 4 | Pedestrian crossing at the traffic lights | Eaves Lane at the Broadway lights (53.533898, -2.151962) | Red; a pedestrian crossing from the island on the car's right | Interior mirror, stop; on green, interior mirror, go | s2, s3: Broadway's junctions, crossroads at lights (our reading) |
| 5 | Pulling up on the left | Foxdenton Lane (53.535742, -2.154779) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Foxdenton Lane: 3 of 10 tests (s5) |
| 6 | Moving off | Foxdenton Lane, from the kerb (53.536008, -2.155184) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s5 |
| 7 | Emerging, left turn | Grimshaw Lane's arm from Foxdenton Lane, left at the bend into Broadgate (53.540207, -2.17002) | A blue car coming round the bend from Grimshaw Lane, on the right | Mirrors, signal left; look right, give way; look right and left, go | Grimshaw Lane: 8 of 10 tests (s5); s6 drives the bend |
| 8 | Right turn across oncoming traffic | Broadgate, right into the test centre (53.530763, -2.167734) | A silver car coming up Broadgate towards the car | Mirrors, signal right; wait; look into the way in, go | s5: every test returns here |

**The mix** (rule 4), all of it: traffic lights with a pedestrian crossing (4), a large roundabout (2) and a
mini-roundabout (3), emerging left (7) and right (1), a right turn across oncoming traffic (8) and the pull-up and
move-off pair (5, 6).

**Known junctions** (rule 3): 2 of 8: the Eaves Lane and Foxdenton Lane lights (4) and the Broadgate and Grimshaw Lane
bend (7). Not met, and why: the new sources count roads on route 2's side (Broadway 4 of 10, Foxdenton Lane 3 of 10) but
name no junction there. The Broadgate roundabout, the Eaves Lane mini-roundabout and the Whitegate Lane lights are named
by no source; junction 21 and the Whitegate Lane lights (Broadway's lights, by our reading) are driven through, since
junction 21 is 320 m from the roundabout challenge and the Whitegate Lane lights 180 m from the mini-roundabout, and a
third challenge at either would break the spacing rule or drop the mini-roundabout, which only route 2 has. The named
junctions the area has (Greengate's, the Mainway roundabout, the Greengate Roundabout) are route 1's.

**Overlap** (rule 3): 85% of 4.6 km on confirmed or likely roads (Broadgate 1.78 km, Foxdenton Lane 1.40 km, Broadway
0.65 km, Grimshaw Lane 0.10 km). Not named by any source: Eaves Lane (0.32 km), Whitegate Lane (0.19 km), the centre's
loop and aisle.

**Different from route 1** (the owner's rule on shared roads). Both routes use Broadgate and the Broadgate roundabout,
in opposite directions, and junction 21 (route 1 from Semple Way into Broadgate, route 2 from Broadgate on to Broadway).
The decisions there differ: route 1 takes the roundabout's first exit from junction 21, with traffic from Gateway
Crescent; route 2 its second exit from Broadgate north, with traffic off the M60 slip road. On Broadgate, route 1 pulls up
and moves off north of the business park and leaves left; route 2 leaves right and comes back with the right turn in.
Route 1 drives straight on through the bend at Grimshaw Lane; route 2 comes out of its east arm at the give way.

### Checker

`node tools/centres/check_route.mjs chadderton-2`: 4.6 km, 85% on confirmed or likely roads, spacing met, the whole mix;
one rule not met: 2 of 8 at known junctions (above).

### Choices

- **Leaving right.** The way out meets Broadgate 20 m north of the way in; the route turns right out of it and drives
  past the way in, south to the roundabout.
- **The right turn back in.** Coming down Broadgate the car passes the way out before the way in, and the stretch
  between them is the one the route leaves along. The car waits to turn just north of the way out (engine limit: a stop
  on a stretch the route drives twice can land on the other pass), with the way in 25 m ahead.
- **The pull-up** is on Foxdenton Lane north-west of the Broadway lights: no side roads along this stretch, 20 mph,
  and room for the cyclist to pass.
- **The emerging left at the bend.** Broadgate and Grimshaw Lane west are the main road there; the arm from Foxdenton
  Lane gives way.

### Drives

`CENTRE=chadderton ROUTES=chadderton-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (11 December, 814 s): the rules; the path and every actor clear of the parked cars; driven with the right answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn left, please.", "Pull up on the left at a convenient place, please.", "Move
off when you're ready, please.", "Take the next road on the right, please.", "At the roundabout, take the third exit,
please.", "At the end of the road, turn right, please.", "At the roundabout, take the second exit, please.", "At the
roundabout, take the first exit, please." Route 2: "When you're ready, drive out of the test centre and turn right,
please.", "At the roundabout, take the second exit, please.", "At the mini-roundabout, turn left, please.", "Follow the
road ahead, please.", "Pull up on the left at a convenient place, please.", "Move off when you're ready, please.", "At
the end of the road, turn left, please.", "Turn right into the test centre, please."
