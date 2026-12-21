# Aylesbury decision routes

Two "Decisions only" practice routes from the Aylesbury test centre at Unit 9 Ground Floor, Bell Business Park,
Aylesbury HP19 8JR (gov.uk's Find a driving test centre, searched for HP19 8JR on 11 December 2026: car and motorcycle
module 2 tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/aylesbury-evidence.json`, 11 December 2026, to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`). Practice routes, not confirmed test routes. How they were chosen and built:
`HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/aylesbury/aylesbury-route-1.png` and `aylesbury-route-2.png`.

**The address.** The centre moved from Walton Grove to Bell Business Park on 11 September 2017 (DVSA's notice, s4).
gov.uk, routepov.com, intensivelessons.co.uk and DVSA's notice all give Unit 9 Ground Floor, Bell Business Park, HP19
8JR. Not moved since. The free route lists pass 1 found (drivingtesttips.biz, reprinted by intensivelessons.co.uk) all
start and end at Walton Grove: they are the old site's, used here only for roads further out (Oxford Road, Churchill
Avenue).

**Start and finish.** gov.uk's pin (51.822083, -0.842688) falls in the car park of Bell Business Park, the group of
slate-roofed offices at the north-west end of Smeaton Close (satellite imagery, Esri World Imagery, viewed, not kept,
matches the map's outlines). OpenStreetMap has no DVSA point here. The car park opens on to the business park's service
way (way 4626394), which meets the end of Smeaton Close 25 m north of the pin. Every recorded test uses Smeaton Close
(s1: 21 of 21), and it is the only way out. Both routes:

- **Departure**: along the service way to the end of Smeaton Close, 51.822297, -0.842685 (the car starts on the service
  way at 51.822141, -0.842943, by the car park), then right on to Smeaton Close.
- **Return**: right from Brunel Road into Smeaton Close's arm (51.821256, -0.842747), along to the end of Smeaton Close and
  left into the service way, finishing at 51.821988, -0.843183.

Which bays DVSA uses (its notice: "park only in the bays indicated for DVSA use") and where the examiners wait are *to
confirm on site*: no street-level imagery or instructor footage could be viewed from here.

**Evidence** (owner's standard, point 1).

- **routepov.com/centres/aylesbury** (s1): 21 GPS traces of real tests from the centre (6.4 to 19 miles). It counts
  the roads they use: Brunel Road 21 of 21, Coldharbour Way 21, Smeaton Close 21, Bicester Road 20, Rabans Lane 18,
  Churchill Avenue 17, Weedon Road 16, Stoke Road 13. The individual route pages were not read.
- **fskdriving.co.uk/test-routes/aylesbury**: no such page (FSK covers Greater Manchester only).
- **testroutes.uk/aylesbury** and its YouTube video (s2, one publisher; steerclear, "Aylesbury Test Routes: the 3
  Hardest Roundabouts, Ranked", about 1 December 2026): ten practice routes from a route app, not recorded tests.
  Brunel Road, Coldharbour Way, Bicester Road and Rabans Lane on 10 of 10; Gatehouse Road, Friarage Road, Walton Road
  and High Street on 6. Its sample route goes Smeaton Close, Brunel Road, Coldharbour Way, then towards Oxford Road,
  round the town, and back by Bicester Road and Rabans Lane. The video's chapters name three roundabouts: Brunel Road /
  Coldharbour Way (0:52), Haydon Road / Bicester Road (1:33) and Coldharbour Way / Griffin Lane (2:24). Chapters from
  YouTube's search results; the video itself was not watched.
- **YouTube** test-route videos for the centre: TOP GEAR DRIVING SCHOOL 1, "Aylesbury Practical Driving Test Route!"
  (20:28), "Aylesbury driving test centre, Practical driving test rout." (18:38) and "Aylesbury Driving test route -
  Triple round about" (11:42); My Test Routes, "Aylesbury—Driving Test Route" 1 to 9, 11, 12 and 13 (26 to 42 minutes
  each); Martin Langley Driving School, "Aylesbury's Triple Roundabouts" (chapters "Turning right from Bicester",
  "Straight over from Buckingham"). **None of these could be read**: YouTube answers this machine's video pages with
  its bot check, so only titles (and Martin Langley's chapters, from the search results) were recorded; no roads or
  timestamps. The triple roundabouts (named by three sources: confirmed) are in the town, beyond these routes.
- Earlier: Drive Johnson's (Smeaton Close for first lessons; the A418, the A41 and the triple roundabouts later),
  DVSA's 2017 notice (the move), drivingtesttips.biz (the old site's routes: Oxford Road, Churchill Avenue, Stoke Road,
  Gatehouse Road, further out).

12 confirmed and 4 likely roads; 9 junctions: 3 named by s2, 6 by our reading of the recorded tests' roads (each
recorded in the evidence file with why). The roads most used by recorded tests, and on these routes: Smeaton Close,
Brunel Road and Coldharbour Way (both routes), Bicester Road and Rabans Lane (route 1), Oxford Road (route 2). Weedon Road (16 of 21) and Stoke Road (13) are 1.5 and 2.8 km out, beyond a route of eight
challenges round the centre.

**Real layout** (point 3).

- **The Haydon Road roundabout** has a left slip from Gatehouse Road on to Bicester Road west (way 1349551326, and its
  approach 1349551336). It is on the map (built as a link road) and traffic uses it; no route drives it. It is not a
  roundabout exit, so from Bicester Road the exits count as on the road: Haydon Road first, Bicester Road east second,
  Gatehouse Road third, Bicester Road west (back) fourth.
- **The Oxford Road roundabout** has a bus-only exit (way 1492631854) between Coldharbour Way and Oxford Road
  north-east. Route 2 is instructed there only from Oxford Road north-east, where the bus exit comes after its exit:
  Oxford Road south-west first, Coldharbour Way second.
- **The Griffin Lane roundabout**'s short north arm (into the estate, way 156974565) is a real exit and counted: from
  Coldharbour Way west, Coldharbour Way south is the third exit.
- **Unnamed carriageways.** Brunel Road's southbound piece into the Coldharbour Way roundabout (way 46625001) and most
  of the A418, Oxford Road (40 pieces), are mapped by number or not at all; the planner will not drive short unnamed
  pieces, so `osm-patches.json` names them (Brunel Road, Oxford Road), each with its reason. The bus exit, the A418
  south-west of the roundabout and the trunk links keep their map tags.

## Route 1: Rabans Lane and Bicester Road (scene `aylesbury-route-1`, 3.9 km)

North and east, then back from the south: out of the business park and right on to Smeaton Close, right into its arm
and right on to Brunel Road, right at the Rabans Lane mini-roundabout, Rabans Lane north-east, right at the Bicester Road
mini-roundabout on to the A41, through the Meadowcroft and Broadfields roundabouts and the crossings, the Griffin Lane
mini-roundabout, all the way round the Haydon Road roundabout, back to the Griffin Lane mini-roundabout and left into
Griffin Lane, Griffin Lane south-west to the Griffin Lane roundabout (second exit), Coldharbour Way west through the
Trenchard Street roundabout, the third exit at the Brunel Road roundabout, Brunel Road north-west, right into Smeaton
Close's arm, and back to the business park.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The service way out, right on to Smeaton Close (51.822243, -0.842799) | A white car coming up Smeaton Close from the right, turning in past the car | Mirrors, signal right; look right, give way; look right and left, go | gov.uk (s0); Smeaton Close 21 of 21 (s1) |
| 2 | Mini-roundabout, right turn | Brunel Road at the Rabans Lane mini-roundabout (51.822522, -0.845447) | A cyclist coming down Rabans Lane, on the right, going ahead into Rabans Lane west | Mirrors, signal right; look right, give way; look right again, go | Brunel Road 21/21, Rabans Lane 18/21 (s1), both 10/10 (s2): the only place they meet (our reading) |
| 3 | Mini-roundabout, right turn | Rabans Lane at the Bicester Road mini-roundabout, on to the A41 (51.825814, -0.839088) | A red car coming along Bicester Road from the right | Mirrors, signal right; look right, give way; look right and left, go | Bicester Road 20/21, Rabans Lane 18/21 (s1); s2's sample route turns here (our reading) |
| 4 | Pedestrian crossing at the traffic lights | Bicester Road, the signal crossing by Stonehaven Road (51.823850, -0.829839) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down; wait; on green, check both ways, go | Bicester Road (s1, s2) |
| 5 | Roundabout, all the way round (fourth exit) | Bicester Road at the Haydon Road roundabout, right-hand lane (51.823026, -0.825766) | A green car coming round from Gatehouse Road, on the right, into Haydon Road | Right lane, mirrors, signal right; look right, give way; look right again, go | s2 names it (video chapter 1:33); Bicester Road (s1) |
| 6 | Pulling up on the left | Griffin Lane, between Goldswain End and Gatehouse Way (51.821295, -0.830938) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Griffin Lane (s2's roundabout) |
| 7 | Moving off | Griffin Lane, from the kerb | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | as 6 |
| 8 | Roundabout, right turn (third exit) | Coldharbour Way at the Brunel Road roundabout, on to Brunel Road, right-hand lane (51.820144, -0.841288) | A blue car coming round from Arncott Way, on the right, into Pine Street | Right lane, mirrors, signal right; look right, give way; look right again, go | s2 names it (video chapter 0:52); Brunel Road and Coldharbour Way 21/21 (s1) |

**The mix** (rule 4): traffic lights with a pedestrian crossing (4), large roundabouts (5, 8), mini-roundabouts (2, 3),
emerging right (1) and the pull-up and move-off pair (6, 7). Not on route 1: emerging left and a right turn across
oncoming traffic; route 2 has both.

**Known junctions** (rule 3): 4 of 8: the two mini-roundabouts (2, 3), the Haydon Road roundabout (5) and the
Brunel Road roundabout (8). Met.

**Overlap** (rule 3): 98% of 3.9 km on confirmed or likely roads (Bicester Road 1.28 km, Griffin Lane 0.74 km, Rabans
Lane 0.59 km, Coldharbour Way 0.54 km, Brunel Road 0.38 km, Smeaton Close 0.30 km). Not named by any source: the
business park's service way.

### Checker

`node tools/centres/check_route.mjs aylesbury-1`: 3.9 km, 98% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; one note: no emerging left or right turn across traffic (route 2 has them).

### Choices

- **Why this route.** The recorded tests nearly all use Brunel Road, Rabans Lane and Bicester Road (s1), and s2's
  sample route comes back by Bicester Road and Rabans Lane. Route 1 takes them outward, then s2's Haydon Road roundabout
  and its Griffin Lane roundabout, and comes back by Coldharbour Way and s2's Brunel Road roundabout.
- **All the way round the Haydon Road roundabout** brings the route back to Griffin Lane: the A41 is the only way there,
  and the planner never makes a U-turn. The instruction is the real exit number, "the fourth exit, that's to the right".
- **The crossing** is the one 300 m before the Haydon Road roundabout; the one just after the Broadfields roundabout is
  driven through (27 m from the roundabout, too close for a decision of its own).
- **Two mini-roundabouts**: both are where the most-used roads meet, with different traffic (a cyclist; a car on the
  A41). The Meadowcroft and Broadfields roundabouts between them are driven through (within 300 m of challenge 3).
- **The pull-up** is on Griffin Lane, 155 m from Goldswain End and 160 m from Gatehouse Way, 30 mph, driven once.
- **The Brunel Road roundabout** brings the car back: from Coldharbour Way, Pine Street first, Arncott Way second,
  Brunel Road third. The first build came back by the Trenchard Street roundabout's third exit into Smeaton Close's
  main stretch; driven headless, the car clipped the bollard on the island at Smeaton Close's mouth, and the kerb on
  the other side when the line was moved off it (the gap between them is about the car's width as drawn), so the
  route was changed to come back by Brunel Road. The right turn from Brunel Road into the arm, 140 m on, is driven
  through (route 2's challenge 8 is that turn).

### Drives

`CENTRE=aylesbury ROUTES=aylesbury-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1200000`:
6 of 6 passed (12 December, 420 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 2: Coldharbour Way and Oxford Road (scene `aylesbury-route-2`, 4.9 km)

South, where route 1 goes north: out of the business park, right on to Smeaton Close and right into its arm, left on to
Brunel Road, the Coldharbour Way roundabout (first exit), Coldharbour Way east through the Trenchard Street roundabout,
the third exit at the Griffin Lane roundabout, Coldharbour Way south (pulling up and moving off) through the Keen
Close, Great Meadow Way and Prestwold Way roundabouts to the Oxford Road roundabout, Oxford Road (the A418) north-east
to the Thame Road South roundabout, all the way round it and back, the second exit at the Oxford Road roundabout,
Coldharbour Way north, the first exit at the Griffin Lane roundabout, on to Brunel Road, Brunel Road north-west, and
right into Smeaton Close's arm.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The end of Smeaton Close's arm, left on to Brunel Road (51.821309, -0.842656) | A white car coming down Brunel Road from the right | Mirrors, signal left; look right, give way; look right and left, go | s2's sample route: Smeaton Close, then Brunel Road; both 21/21 (s1) |
| 2 | Roundabout, right turn (third exit) | Coldharbour Way at the Griffin Lane roundabout, right-hand lane (51.818639, -0.835876) | A yellow car pulling out from Coldharbour Way south, on the right, into Griffin Lane | Right lane, mirrors, signal right; look right, give way; look right again, go | s2 names it (video chapter 2:24, its hardest); Coldharbour Way (s1) |
| 3 | Pulling up on the left | Coldharbour Way, between Queensgate and the Great Meadow Way roundabout (51.814809, -0.836983) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Coldharbour Way 21/21 (s1) |
| 4 | Moving off | Coldharbour Way, from the side of the road | A white van coming from behind, pulling out to pass | Mirror and blind spot, wait; again, go | as 3 |
| 5 | Roundabout, all the way round (fourth exit) | Oxford Road at the Thame Road South roundabout, right-hand lane (51.809150, -0.830845) | A green car pulling out from Ellen Road, on the right, off on Oxford Road north | Right lane, mirrors, signal right; look right, give way; look right again, go | Oxford Road (s2, s5) |
| 6 | Roundabout, right turn (second exit) | Oxford Road at the Coldharbour Way roundabout, right-hand lane (51.808088, -0.832843) | A black car coming round from Coldharbour Way, on the right, off towards Stone | Right lane, mirrors, signal right; look right, give way; look right again, go | Coldharbour Way's south end on the A418; s2's sample route goes from one to the other (our reading) |
| 7 | Roundabout, left turn (first exit) | Coldharbour Way at the Griffin Lane roundabout, from the south (51.818364, -0.835617) | A blue car pulling out from Griffin Lane, on the right, along Coldharbour Way ahead of the car | Mirrors, signal left; look right, give way; look right again, go | s2 names it; Coldharbour Way (s1) |
| 8 | Right turn across oncoming traffic | Brunel Road, right into Smeaton Close's arm (51.821165, -0.842587) | A red car coming down Brunel Road towards the car | Mirrors, signal right; wait; look into the arm, go | as 1 |

**The mix** (rule 4): large roundabouts (2, 5, 6, 7), emerging left (1), a right turn across oncoming traffic (8) and
the pull-up and move-off pair (3, 4). Not on route 2: traffic lights with a pedestrian crossing, a mini-roundabout and
emerging right; route 1 has all three.

**Known junctions** (rule 3): 5 of 8: the Smeaton Close and Brunel Road junction (1, 8), the Griffin Lane roundabout
from two sides (2, 7) and the Oxford Road roundabout (6). Met.

**Overlap** (rule 3): 90% of 4.9 km on confirmed or likely roads (Coldharbour Way 3.44 km, Oxford Road 0.42 km, Smeaton
Close 0.30 km, Brunel Road 0.28 km). Not named by any source: the service way and the roundabouts' own rings.

**Different from route 1** (the owner's rule on shared roads).
- **Smeaton Close's arm**: both routes leave and come back by it (Smeaton Close's main stretch, to the Trenchard Street
  roundabout, is driven by neither: see route 1's choices). Going out, route 1 turns right at its end with no decision
  there; route 2 turns left (challenge 1, traffic from the right in the lane it joins). Coming back, route 2 turns
  right into it across oncoming traffic (challenge 8); route 1 drives that turn through.
- **Coldharbour Way from the Griffin Lane roundabout west to Brunel Road**: both routes come back this way, in the same
  direction (Coldharbour Way and Brunel Road are on every recorded test, and this is the way back to the arm). The
  decisions differ: route 1's is the Brunel Road roundabout (challenge 8, traffic coming round from Arncott Way), which
  route 2 drives through; route 2's are the Griffin Lane roundabout from the south (challenge 7, the first exit) and
  the right turn into the arm (challenge 8). Route 2 also drives this stretch east, going out.
- **The Griffin Lane roundabout**: route 1 comes off Griffin Lane and takes the second exit, with no decision; route 2
  takes the third exit from Coldharbour Way west going out (challenge 2) and the first exit from the south coming back
  (challenge 7), with traffic from Coldharbour Way south and from Griffin Lane respectively.
- Everything else is route 1's or route 2's alone: Rabans Lane, Bicester Road and Griffin Lane (route 1); Coldharbour
  Way south of the Griffin Lane roundabout and Oxford Road (route 2).

### Checker

`node tools/centres/check_route.mjs aylesbury-2`: 4.9 km, 90% on confirmed or likely roads, 5 of 8 at known junctions,
spacing met; one note: no lights, crossing, mini-roundabout or emerging right (route 1 has them).

### Choices

- **Why this route.** Coldharbour Way is on every recorded test (s1) and s2's three roundabouts are on it or at its
  ends. Route 2 drives Coldharbour Way from end to end, south and back, with Oxford Road between.
- **Turning round at the Thame Road South roundabout.** The planner never drives straight back into a street it has
  just left, so the route turns round by going all the way round a roundabout on Oxford Road (exits: Oxford Road north
  first, Thame Road South second, Ellen Road third, Oxford Road back fourth). The first build turned round at the
  Churchill Avenue lights by Fowler Road and Rowland Way, residential roads no source names, which left only 75% of the
  route on the evidence's roads; the bar is 80% (the owner's review, 12 December 2026). Without the lights, route 2 has
  no traffic lights; route 1 has them.
- **The pull-up** is on Coldharbour Way 75 m past Queensgate and 125 m before the Great Meadow Way roundabout, with no
  side road between. **Left unshifted** (engine limit, `../ROUTE2_BUILD_BRIEF.md`): route 2 drives Coldharbour Way the
  other way too, so the stop is in the lane, not moved to the kerb, and the van pulls out to pass.
- **The Oxford Road roundabout** is a decision only on the way back (6): going out, its bus-only exit comes between
  Coldharbour Way and Oxford Road, and counting it is uncertain; coming back from Oxford Road it comes after the car's
  exit.
- **The cars pulling out at roundabouts** (2, 5, 7) are shown waiting at their own give way lines and pull out as the
  car reaches its line: set going on the move, held-up learners found them already past.
- **The right turn back into the arm** waits in the road at the arm's mouth, on the stretch the route drives out on
  too; the stop is on the return line itself, not shifted towards the kerb.

### Drives

`CENTRE=aylesbury ROUTES=aylesbury-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1200000`:
6 of 6 passed (12 December, 643 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 3: Jackson Road and Meadowcroft (scene `aylesbury-route-3`, 4.2 km)

Built 21 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of the business park and right on to Smeaton Close, right out
of its arm on to Brunel Road, right at the Rabans Lane mini-roundabout, Rabans Lane north-east, left at the Bicester Road
mini-roundabout, Bicester Road (the A41) north-west to the Jackson Road lights, right into Jackson Road (pulling up and
moving off), Brunswick Close, right at the Brunswick Close mini-roundabout on to Meadowcroft, Meadowcroft south-west,
the third exit at the Meadowcroft roundabout, Bicester Road west, left into Rabans Lane, Rabans Lane south-west, left at
the Brunel Road mini-roundabout, Brunel Road south-east, right into Smeaton Close's arm, and back to the business park.
Departure and return as routes 1 and 2.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The end of Smeaton Close's arm, right on to Brunel Road (51.821326, -0.842640) | A white car coming down Brunel Road from the right | Mirrors, signal right; look right, give way; look right and left, go | Smeaton Close and Brunel Road 21/21 (s1) |
| 2 | Mini-roundabout, left turn | Rabans Lane at the Bicester Road mini-roundabout, on to the A41 west (51.825780, -0.839126) | A red car coming along Bicester Road from the right, on west | Mirrors, signal left; look right, give way; look right again, go | Bicester Road 20/21, Rabans Lane 18/21 (s1) |
| 3 | Traffic lights, right turn | Bicester Road at the Jackson Road lights, right into Jackson Road (51.827848, -0.843871) | A grey car coming down Bicester Road towards the car, straight over | Mirrors, signal, position; wait; look into Jackson Road, go | Bicester Road (s1, s2) |
| 4 | Pulling up on the left | Jackson Road, between Lander Road and Vincent Road (51.829996, -0.840126) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | |
| 5 | Moving off | Jackson Road, from the kerb | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | |
| 6 | Mini-roundabout, right turn | Brunswick Close at the Meadowcroft mini-roundabout, on to Meadowcroft (51.828670, -0.832011) | A blue car coming along Meadowcroft from the right, on south-west | Mirrors, signal right; look right, give way; look right and left, go | |
| 7 | Roundabout, right turn (third exit) | Meadowcroft at the Meadowcroft roundabout, on to Bicester Road west (51.825398, -0.835555) | A green car coming round from Bicester Road west, on the right, off east | Mirrors, signal right; look right, give way; look right again, go | Bicester Road (s1, s2) |
| 8 | Mini-roundabout, left turn | Rabans Lane at the Brunel Road mini-roundabout, on to Brunel Road (51.822686, -0.845370) | A yellow car coming out of Rabans Lane west, on the right, into Brunel Road | Mirrors, signal left; look right, give way; look right again, go | Brunel Road 21/21, Rabans Lane 18/21 (s1) |

New examiner sentences: none (each is one routes 1 and 2 or other centres already use).

**Different from routes 1 and 2**: north-west and north, into Jackson Road and Meadowcroft, which neither drives, and
Bicester Road north-west of Rabans Lane. Shared: the start and finish; Brunel Road between the arm and the Rabans Lane
mini-roundabout and Rabans Lane, both ways (route 1 drives them out only, with right turns at both mini-roundabouts;
here the decisions are emerging right out of the arm, a left turn at the Bicester Road mini-roundabout and a left turn at
the Brunel Road mini-roundabout coming back); Bicester Road between the Meadowcroft roundabout and Rabans Lane, west
here, east on route 1. **The mix**: mini-roundabouts (2, 6, 8), traffic lights with a right turn (3), a roundabout (7),
emerging right (1) and the pull-up and move-off (4, 5). Not on route 3: emerging left and a pedestrian crossing (route 2
and route 1 have them).

**Known junctions** (3 of 8, by the checker): the Smeaton Close and Brunel Road junction (1) and both mini-roundabouts
on Rabans Lane (2, 8). **Overlap**: 63% of 4.2 km on confirmed or likely roads (Rabans Lane 1.16 km, Bicester Road 0.68,
Brunel Road 0.48, Smeaton Close 0.30). Not named by any source: Jackson Road (0.90 km), Meadowcroft (0.46 km), Brunswick
Close and the service way. Map: `content/sources/pass2/aylesbury/aylesbury-route-3.png`.

### Checker

`node tools/centres/check_route.mjs aylesbury-3`: passes (4.2 km, 63% on confirmed or likely roads, 3 of 8 at known
junctions, spacing met); not in the mix: emerging left and a crossing, as above.

### Choices

- **Why this loop.** Jackson Road and Meadowcroft are the residential roads between Bicester Road's two ends near the
  centre; the loop gives the A41 lights at Jackson Road and two mini-roundabouts no other route turns at, and comes
  back by Rabans Lane and Brunel Road (on every recorded test, s1).
- **The Meadowcroft roundabout** from Meadowcroft: Bicester Road east first, Devereux Place second, Bicester Road west
  third.
- **The pull-up** is on Jackson Road 57 m past Lander Road and 48 m before Vincent Road.
- **Driven, not challenges**: the right turn at the Rabans Lane mini-roundabout going out (route 1's challenge 2, 290 m
  from challenge 1), the Bicester Road mini-roundabout coming back (245 m from challenge 7) and the right turn into the
  arm at the end (route 2's challenge 8).

### Found on the map

- **The line** is pulled in to the kerb on Jackson Road for the pull-up, and kept 0.8 m off the near corner turning left
  from Smeaton Close into the service way at the end (a `shift`: the car's centre touched the pavement there).

### Drives

`ROUTES=aylesbury-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: all 6 pass (21
December). Earlier runs failed: the car's centre crossed the pavement turning into the service way at the end (fixed by
the shift), and with Skip ahead the cyclist of the move-off was 10 m past its point before the car had stood still at
the kerb (it is now set going 2 s after the car reaches the kerb).

## Route 4: Meadowcroft and Weedon Road (scene `aylesbury-route-4`, 5.2 km)

Built 21 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of the business park, right on to Smeaton Close, right out of
its arm on to Brunel Road, right at the Rabans Lane mini-roundabout, Rabans Lane north-east, right at the Bicester Road
mini-roundabout, Bicester Road east, the first exit at the Meadowcroft roundabout, Meadowcroft north-east, straight
ahead at the Brunswick Close mini-roundabout, Meadowcroft east (pulling up and moving off), right on to Weedon Road,
Weedon Road south-west over the signal crossing, Haydon Road, the third exit at the Haydon Road roundabout, Bicester
Road west, left at the Griffin Lane mini-roundabout, Griffin Lane south-west, the second exit at the Griffin Lane
roundabout, Coldharbour Way west through the Trenchard Street and Brunel Road roundabouts, Brunel Road north-west, right
into Smeaton Close's arm and back to the business park. Departure and return as routes 1 to 3.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Roundabout, left turn (first exit) | Bicester Road at the Meadowcroft roundabout, on to Meadowcroft (51.825255, -0.835986) | A green car coming round from Bicester Road east, on the right, into Meadowcroft | Mirrors, signal left; look right, give way; look right again, go | Bicester Road (s1, s2) |
| 2 | Mini-roundabout, straight ahead | Meadowcroft at the Brunswick Close mini-roundabout (51.828468, -0.832094) | A blue car coming along Meadowcroft from the right, round into Brunswick Close | Interior mirror, no signal; look right, give way; look right again, go | |
| 3 | Pulling up on the left | Meadowcroft, between Berryfield Road and St. Peter's Avenue (51.829498, -0.826254) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | |
| 4 | Moving off | Meadowcroft, from the kerb | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | |
| 5 | Pedestrian crossing at the traffic lights | Weedon Road, the signal crossing south-west of Meadowcroft (51.826042, -0.821941) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down; wait; on green, check both ways, go | Weedon Road 16/21 (s1) |
| 6 | Roundabout, right turn (third exit) | Haydon Road at the Haydon Road roundabout, on to Bicester Road west (51.823070, -0.825379) | A red car coming round from Bicester Road west, on the right, off down Gatehouse Road | Mirrors, signal right; look right, give way; look right again, go | s2 names it (video chapter 1:33) |
| 7 | Mini-roundabout, left turn | Bicester Road at the Griffin Lane mini-roundabout, into Griffin Lane (51.823532, -0.828564) | A white van coming along Bicester Road towards the car, round into Griffin Lane | Mirrors, signal left; look right, give way; look right again, go | Bicester Road (s1, s2) |
| 8 | Roundabout, ahead (second exit) | Griffin Lane at the Griffin Lane roundabout, on to Coldharbour Way west (51.818593, -0.835062) | A black car coming round from Coldharbour Way west, on the right, off south | Interior mirror, no signal; look right, give way; look right again, go | s2 names it (video chapter 2:24) |

New examiner sentence: "At the mini-roundabout, go straight ahead, please." (already in the app's list from other
centres; its voice clip is not yet recorded: `node tools/voice/make_voice.mjs`, with the other new sentences).

**Different from routes 1 to 3**: east, by Meadowcroft east of Brunswick Close and Weedon Road (16 of 21 recorded tests,
s1), which no other route drives, and Haydon Road into its roundabout. Shared: the start and finish; Brunel Road and
Rabans Lane out (route 1's way, its challenges driven through here); Bicester Road to the Meadowcroft roundabout (route
1, no decision there); Meadowcroft from the roundabout to Brunswick Close (route 3 drives it the other way); Griffin Lane
and Coldharbour Way back (route 1's way back: route 1 takes the Griffin Lane roundabout with no decision and has its
decision at the Brunel Road roundabout; here the decision is at the Griffin Lane roundabout). **The mix**: roundabouts
(1, 6, 8), mini-roundabouts (2, 7), a pedestrian crossing at lights (5) and the pull-up and move-off (3, 4). Not on route
4: emerging left or right and a right turn across traffic (routes 1 to 3 have them).

**Known junctions** (2 of 8, by the checker): the Haydon Road roundabout (6) and the Griffin Lane roundabout (8).
**Overlap**: 69% of 5.2 km on confirmed or likely roads (Griffin Lane 0.74 km, Rabans Lane 0.59, Coldharbour Way 0.53,
Bicester Road 0.53, Weedon Road 0.44, Brunel Road 0.38, Smeaton Close 0.30). Not named by any source: Meadowcroft (1.47
km) and the service way. Map: `content/sources/pass2/aylesbury/aylesbury-route-4.png`.

### Checker

`node tools/centres/check_route.mjs aylesbury-4`: passes (5.2 km, 69% on confirmed or likely roads, 2 of 8 at known
junctions, spacing met); not in the mix: emerging left and right and a right turn across traffic, as above.

### Choices

- **Why this loop.** Weedon Road is the most-used road on the recorded tests (16 of 21, s1) that no route had; it is
  reached by Meadowcroft and comes back into s2's Haydon Road roundabout, and Griffin Lane and s2's Griffin Lane
  roundabout bring the car back to Coldharbour Way.
- **The crossing, not the Meadowcroft junction.** Meadowcroft meets Weedon Road 120 m before the signal crossing, too
  close for both (rule 3's spacing): the crossing is the challenge, the right turn on to Weedon Road is driven.
- **The exits.** The Meadowcroft roundabout from Bicester Road west: Meadowcroft first. The Haydon Road roundabout from
  Haydon Road: Bicester Road east first, Gatehouse Road second, Bicester Road west third. The Griffin Lane roundabout
  from Griffin Lane: Coldharbour Way south first, Coldharbour Way west second.
- **The pull-up** is on Meadowcroft 87 m past Berryfield Road and 80 m before St. Peter's Avenue.
- **The van at the Griffin Lane mini-roundabout** comes from Bicester Road west, ahead of the car, and turns right round
  the mini-roundabout into Griffin Lane: on the mini-roundabout first and from the car's right as it goes round, it has
  priority over the car turning left into the same road.

### Found on the map

- **The blue car** at the Brunswick Close mini-roundabout stops at the corner of Brunswick Close and Jackson Road: on into
  Jackson Road, its way passed the cars parked there.
- **The line** is pulled in to the kerb on Meadowcroft for the pull-up and kept 0.8 m off the near corner into the
  service way at the end (as route 3).

### Drives

`ROUTES=aylesbury-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: all 6 pass (21
December). An earlier run failed on the blue car's way past the parked cars on Jackson Road and on the corner into the
service way, fixed as above.

## Examiner sentences

Every instruction on both routes is already said on other routes: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn right, please.", "At the mini-roundabout, turn right, please." (twice),
"Follow the road ahead, please.", "At the roundabout, take the fourth exit, that's to the right.", "Pull up on the left
at a convenient place, please.", "Move off when you're ready, please.", "At the roundabout, take the third exit,
please." Route 2: "At the end of the road, turn left, please.", "At the roundabout, take the third exit, please.",
"Pull up on the left at a convenient place, please.", "Move off when you're ready, please.", "At the roundabout, take
the fourth exit, that's to the right.", "At the roundabout, take the second exit, please.", "At the roundabout, take the
first exit, please.", "Take the next road on the right, please."
