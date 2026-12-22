# Knaresborough decision routes

Two "Decisions only" practice routes from the Knaresborough test centre, Ground Floor Unit 9, Grimbald Crag Court, St James
Business Park, Knaresborough HG5 8QB (gov.uk's Find a driving test centre, searched for HG5 8QB on 11 December 2026: car,
motorcycle module 2 and ADI part 3 tests). A requested centre (not Premium), built on 13 December 2026 to the owner's
review standard (`../OWNER_REVIEW_STANDARD.md`; point 7 as the owner set it on 12 December 2026: at least 50% of the
length on confirmed or likely roads, at least 2 of 8 challenges at known junctions, a varied mix rotated across the
centre's routes), from OpenStreetMap data and the published evidence in `content/sources/pass2/knaresborough-evidence.json`.
Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. Route maps:
`content/sources/pass2/knaresborough/knaresborough-route-1.png` and `knaresborough-route-2.png`.

**Start and finish.** OpenStreetMap has the centre (node 5398733799, Unit 9) on the south side of the yard of Grimbald Crag
Court, whose one way in and out (way 620665306) meets Grimbald Crag Close at 54.001505, -1.444095. Both routes start on
that way out, facing the Close (54.001351, -1.443703), leave by it and come back by it into the yard. The business park's
only roads out are Grimbald Crag Close and Grimbald Crag Road, both to Grimbald Crag Way; Grimbald Crag Link does not
reach Grimbald Crag Road on the map, so every route leaves left down the Close. *Which bay tests use is to confirm on
site* (the instructor video about leaving the car park could not be viewed).

## Evidence (the owner's standard, point 1)

routepov.com's eleven recorded tests from the current address (Grimbald Crag Way 11 of 11, Wetherby Road 11, York Place
10, York Road 10, Forest Lane Head 9, Harrogate Road 9, High Street 9, Knaresborough Road 8), an instructor's clips of the
test area (the Wetherby Road and York Road junction, the double mini-roundabouts, the bigger roundabouts, joining 60 mph
roads, level crossings, one-way systems; titles only, the video pages answer 429 here), an instructor's video on leaving
the test centre car park (a fail hotspot; title only), other instructors' route videos (no roads in their titles), a
template centre guide (the A658) and a lessons page (the A59 roundabouts). FSK Driving has no page for Knaresborough (404).
2 confirmed and 9 likely roads, 4 likely junctions.

What this means for the routes: every recorded test uses Grimbald Crag Way and Wetherby Road; most go up York Road and
through the town centre (York Place, High Street), and on to Harrogate (beyond the scenes' reach). The A658 bypass and the
A59 roundabout east of the town fit the clips on 60 mph roads and the bigger roundabouts.

## Route 1: Arnold Kellett Way and Wetherby Road (scene `knaresborough-route-1`, 4.5 km)

East and round: out of the car park, left down Grimbald Crag Close, left on to Grimbald Crag Way, round the Grimbald Crag
Road roundabout and the A658 roundabout (first exit) on to Arnold Kellett Way (60 mph), the A59 and A658 roundabout (first
exit) on to York Road, through the Brimstone Drive roundabout and the Swallowtail Way roundabout (first exit), York Road
west to the Wetherby Road lights (left), Wetherby Road south (pulling up and moving off), over Grimbald Bridge at its
lights, Grimbald Crag Way, right into Grimbald Crag Close and right into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Emerging, left turn | The car park's way out, left on to Grimbald Crag Close (54.001463, -1.444016) | A white van coming down the Close from the right | Mirrors, signal left; look right, give way; look right and left, go | The car park's way out (instructor video: a fail hotspot) |
| 2 | Roundabout, left turn (first exit) | Arnold Kellett Way at the A59 and A658 roundabout (54.006612, -1.432813) | A red car coming round from York Road, on the right | Mirrors, signal left; look right, give way; look right again, go | The bigger roundabouts (instructor clips), the A59 roundabouts (lessons page); York Road 10 of 11 |
| 3 | Roundabout, left turn (first exit) | York Road at the Swallowtail Way roundabout (54.007149, -1.440515) | A blue car coming round from Swallowtail Way, on the right | Mirrors, signal left; look right, give way; look right again, go | York Road 10 of 11 (routepov.com) |
| 4 | Traffic lights, left turn | York Road at the Wetherby Road lights, left into Wetherby Road (54.005549, -1.454307) | Red; a pedestrian crossing the mouth of Wetherby Road | Mirrors, signal left, slow down; wait; look into Wetherby Road, go | The Wetherby Road and York Road junction (instructor clip); Wetherby Road 11 of 11 |
| 5 | Pulling up on the left | Wetherby Road, south of Manse Lane (54.003344, -1.451273) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Wetherby Road 11 of 11 |
| 6 | Moving off | Wetherby Road, from the kerb (as 5) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 5 |
| 7 | Traffic lights at a narrow bridge | Wetherby Road at the Grimbald Bridge lights (54.000471, -1.449357) | Red; a green car coming over the bridge towards the car | Interior mirror, slow down; wait; go on green | Wetherby Road 11 of 11; Grimbald Bridge itself not named |
| 8 | Right turn into the test centre | Grimbald Crag Close, right into the car park (54.001370, -1.444285) | A pedestrian crossing the way in | Mirrors, signal right; look into the way in, give way; look both ways, go | The car park's way out (as 1) |

**The mix** (point 7): two roundabouts (2, 3), traffic lights (4, 7), emerging left (1), a right turn (8) and the pull-up
and move-off pair (5, 6). Route 2 has the mini-roundabouts, emerging right, the crossing and a right turn across oncoming
traffic.

**Known junctions**: 4 of 8: the car park's way out (1, 8), the A59 and A658 roundabout (2) and the Wetherby Road and York
Road lights (4).

**Overlap**: 96% of 4.5 km on confirmed or likely roads (York Road 1.48 km, Arnold Kellett Way 1.11 km, Wetherby Road
0.83 km, Grimbald Crag Close 0.49 km, Grimbald Crag Way 0.34 km).

### Checker

`node tools/centres/check_route.mjs knaresborough-1`: 4.5 km, 96% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met. Passes. Not on this route (route 2 has them): mini-roundabout, emerging right, crossing.

### Choices

- **East first, by the bypass.** The A658 and A59 roundabouts and Arnold Kellett Way (60 mph) are what the clips on the
  bigger roundabouts and on joining 60 mph roads point to; York Road and Wetherby Road (10 and 11 of 11 tests) bring it
  back.
- **The A658 roundabout** at the start is driven, not a challenge: the car park's way out is 550 m before it, and the A59
  roundabout is the known one. **The Brimstone Drive roundabout** is 240 m after the A59 one: driven.
- **The York Road lights**: Wetherby Road joins York Road 20 m west of Chain Lane, a staggered crossroads. Turning left from
  York Road into Wetherby Road keeps to the stop lines the map gives (map fixes below).
- **Grimbald Bridge** is a single-track bridge with shuttle lights: the car waits at red while a car comes over it.
- **The way back in.** Cars park along Grimbald Crag Close's south-east kerb, so a car coming down the Close swings into
  the middle as it passes them, where a car waiting to turn right into the yard would be: the hazard at the turn in is a
  pedestrian crossing the way in instead of an oncoming car.

### Map fixes (`osm-patches.json`, for both scenes)

- **Grimbald Bridge's signal** (node 2657143874) is mapped mid-bridge, so both stop lines fell on the bridge: moved to 2 m
  from its north end and made south-going only. North-going traffic has no stop line (no node at the south end can carry
  one).
- **Wetherby Road's stop line at the York Road lights** (node 5968994631, 8 m from York Road): the map had none.
- **Chain Lane's end** (node 36260059) moved 9.5 m west, so York Road's east-going stop line no longer falls in the middle
  of the junction, where its queue blocked the mouth of Wetherby Road. York Road's east-going traffic then has no stop
  line at these lights; neither route drives that way through them.

### Drives

`CENTRE=knaresborough ROUTES=knaresborough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed (13
December 2026). With background traffic: pattern 4, closest traffic 1.05 m, longest stand 14.5 s; pattern 14, closest
traffic 1.18 m, longest stand 14.5 s.

## Route 2: the town centre and Chain Lane (scene `knaresborough-route-2`, 6.5 km)

West into the town and back: out of the car park, left down Grimbald Crag Close, right on to Grimbald Crag Way, Wetherby
Road north over Grimbald Bridge (no lights going north in the scene) to the York Road lights (left), York Road and York
Place through the King James Road lights, right at the High Street lights, High Street to Bond End (the second exit at the
mini-roundabout), Boroughbridge Road, right into Stockwell Road, Stockwell Lane east to the Chain Lane mini-roundabouts,
Chain Lane south (pulling up and moving off), left on to York Road, right into Manse Lane, back on to Wetherby Road over
Grimbald Bridge (at its lights), Grimbald Crag Way, Grimbald Crag Close and into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Emerging, right turn | The end of Grimbald Crag Close, right on to Grimbald Crag Way (53.999725, -1.446107) | A white car coming along Grimbald Crag Way from the right | Mirrors, signal right; look right, give way; look right and left, go | Grimbald Crag Way 11 of 11 (routepov.com) |
| 2 | Traffic lights, left turn | Wetherby Road at the York Road lights (54.005166, -1.453949) | Red; a pedestrian crossing in front of the stop line | Mirrors, signal left, slow down; wait; look into York Road, go | The Wetherby Road and York Road junction (instructor clip) |
| 3 | Pedestrian crossing at the lights | York Road at the King James Road lights (54.005759, -1.460246) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down; wait; check both ways, go | York Road 10 of 11 |
| 4 | Mini-roundabout, right turn (second exit) | High Street at the Bond End mini-roundabout (54.011222, -1.470425) | A red car coming in from Boroughbridge Road, on the right | Mirrors, signal right; look right, give way; look right again, go | The double mini-roundabouts (instructor clip, our reading: Bond End); High Street 9 of 11 |
| 5 | Right turn across oncoming traffic | Boroughbridge Road, right into Stockwell Road (54.013456, -1.468476) | A silver car coming down Boroughbridge Road | Mirrors, signal right; wait; look into Stockwell Road, go | None (the way to Chain Lane) |
| 6 | Mini-roundabout, ahead | Stockwell Lane at the first Chain Lane mini-roundabout (54.011557, -1.456405) | A blue car coming down Halfpenny Lane, on the left, already on the mini-roundabout | Interior mirror, no left signal; look left, give way; look left and right, go | The town's other pair of double mini-roundabouts (the instructor clip could mean either) |
| 7 | Pulling up on the left | Chain Lane, south of King's Road (54.009272, -1.455004) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | None |
| 8 | Moving off | Chain Lane, from the kerb (54.008963, -1.455097) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 7 |

**The mix** (point 7): two mini-roundabouts (4, 6), traffic lights (2) and a signal crossing (3), emerging right (1), a
right turn across oncoming traffic (5) and the pull-up and move-off pair (7, 8). Route 1 has the roundabouts and emerging
left.

**Known junctions**: 3 of 8 by the checker: the Wetherby Road and York Road lights (2), the Bond End mini-roundabouts (4),
and the car park's way out, where challenge 1's instruction is given (1). In substance 2: challenge 1 itself is at the end
of Grimbald Crag Close, 400 m on.

**Overlap**: 58% of 6.5 km on confirmed or likely roads (Wetherby Road 1.40 km, York Road 0.87 km, High Street 0.57 km,
Grimbald Crag Close 0.50 km, York Place, Grimbald Crag Way). Not named by any source: Chain Lane (0.67 km), Stockwell Road
(0.54 km), Stockwell Lane (0.52 km), Manse Lane (0.44 km), Boroughbridge Road (0.29 km).

### Checker

`node tools/centres/check_route.mjs knaresborough-2`: 6.5 km, 58% on confirmed or likely roads, 3 of 8 at known junctions,
spacing met. Passes. Not on this route (route 1 has them): roundabout, emerging left.

### Choices

- **Into the town by the tests' own roads**: Wetherby Road, York Road, York Place and High Street (9 to 11 of 11 tests),
  then back by Stockwell Lane and Chain Lane, the way that does not repeat High Street.
- **Shared with route 1**: Grimbald Crag Close, Grimbald Crag Way, Wetherby Road and the York Road lights. The decisions
  there differ: route 1 turns left out of the car park and left from York Road into Wetherby Road; route 2 turns right out
  of the Close and left from Wetherby Road on to York Road, and turns left from Chain Lane on the way back (driven).
  Not into Wetherby Road there: from Chain Lane that is a turn back on itself, tighter than a car can make.
  Grimbald Bridge's lights are route 1's challenge only.
- **The High Street lights** (right on to High Street) are 280 m after the King James Road lights: driven. **The High
  Street and Boroughbridge Road signal crossings** are driven too: too close to the mini-roundabout and the right turn.
- **The Chain Lane mini-roundabouts** are 17 m apart. The decision is at the first (straight on, a car coming round from
  Halfpenny Lane); the car then turns right at the second without stopping. The car's line round the first is moved 1.2 m
  away from a street name sign between them (`shifts`).
- **Stockwell Road** is the next road on the right after the instruction, which comes past Tentergate Road.
- **The pull-up** is between King's Road (40 m behind) and Manor Drive (50 m ahead).

### Drives

`CENTRE=knaresborough ROUTES=knaresborough-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed (22
December 2026). With background traffic: pattern 4, closest traffic 0.88 m, longest stand 45.1 s; pattern 14, closest
traffic 0.91 m, longest stand 45.1 s.
