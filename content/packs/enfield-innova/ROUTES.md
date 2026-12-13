# Enfield (Innova Business Park) decision routes

Two "Decisions only" practice routes from the Enfield (Innova Business Park) test centre on Solar Way, Innova Park, EN3
7XY (the driving school and centre listings; gov.uk's list of centres, updated 15 October 2026, has it open; the centre
finder itself was not reachable from the build machine, *to recheck*). Not Enfield (Brancroft Way), the small centre
about 3 miles south. Two routes per centre (the owner's decision, 8 December 2026), each carrying the whole mix
where the area has it (`../ROUTE_TEMPLATE_RULES.md` sections 4 and 5). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/enfield-innova-evidence.json`, November 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format:
`../ROUTE_FORMAT.md`.

**Start and finish.** The map has the Driving Test Centre building (DVSA) on the east side of Solar Way at its north
end, reached by a service road east off Solar Way (way 37760028, access for destination only). The route starts on that
service road, 110 m in from Solar Way, facing out; it leaves left, and comes back down Solar Way from the Mollison
Avenue roundabout, left into the service road. *To confirm: where tests start and finish within the site.*

**Evidence.** One route-list author (drivingtesttips.biz; intensivelessons.co.uk copies it word for word): every one of
its eight routes leaves and returns by Mollison Avenue, so it fits this site. Hertford Road and its double
mini-roundabout are confirmed by a driving school's instructor tips (driveJohnson's); everything else is *likely*.

Added for routes 3 and 4 (December 2026): routepov.com's centre page (s4), twenty GPS traces recorded on real tests
from this centre, counts the roads they use: Mollison Avenue 20 of 20, Solar Way 19, Bullsmoor Lane 16, Hertford Road
16, Great Cambridge Road 15, Carterhatch Lane 9, Lea Valley Road 9, Southbury Road 8. It names no junction, and its
route pages are closed to automated reading. YouTube's listing has Johnnies Driving School's route drives named for
Hoe Lane (s5) and Theobalds Lane, and a Mujtaba driving school route towards Cheshunt (s6; titles only, the video pages
answer with a bot check). FSK has no Enfield page (404).

## Ordnance Road and Hertford Road (scene `enfield-innova-route-1`, 5.2 km)

Out of the test centre, left on to Solar Way, the first exit at the Innova Way roundabout, Innova Way, right on to
Mollison Avenue, right at the Ordnance Road lights, Ordnance Road over the zebra crossing by Tysoe Avenue, right at the
Hertford Road lights, right into Totteridge Road (pulling up and moving off), left into Mandeville Road, right out of
it on to Hertford Road, right at the Bullsmoor Lane lights on to Mollison Avenue, the second exit at the Mollison Avenue
roundabout, down Solar Way and left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Solar Way | A brown car coming down Solar Way from the right, from the Mollison Avenue roundabout | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Innova Way roundabout (small), first exit into Innova Way | A orange car coming round from Innova Way, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Mollison Avenue at the Ordnance Road lights, turn right | Green; a blue car coming up Mollison Avenue the other way, going ahead | Mirrors, signal right, position; wait in the junction; look into Ordnance Road, go |
| 4 | Zebra crossing on Ordnance Road, by Tysoe Avenue | A pedestrian stepping on from the left | Interior mirror, slow down, give way; look both ways along it, go |
| 5 | Pull up on Totteridge Road, on the straight | A cyclist behind | Choose the straight clear of the junctions and the cars parked opposite, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Mandeville Road, right on to Hertford Road | A red car coming down Hertford Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Mollison Avenue roundabout, second exit (right) into Solar Way | A black car coming round from Solar Way, on the right | Mirrors, signal right, right-hand lane; look right, give way; look right again, go |

**The mix** (rule 4): traffic lights (3), a large roundabout (8), emerging left (1) and right (7), a right turn across
oncoming traffic (3), a pedestrian crossing (4, a zebra), and the pull-up and move-off pair (5, 6). **No
mini-roundabout:** the nearest are the Hertford Road pair the evidence names (by Carterhatch Lane, about 2.5 km
south-west) and a residential one at the end of Tysoe Avenue (a cul-de-sac), out of reach of a 5 km route from here;
the small Innova Way roundabout (2) stands in for it, the nearest kind, and the checker counts it as a roundabout.

**Known junctions** (3 of 8): the Ordnance Road / Mollison Avenue lights (3), the end of Mandeville Road on to Hertford
Road (7) and the Mollison Avenue / Solar Way roundabout (8). The Hertford Road / Ordnance Road lights and the Hertford
Road / Bullsmoor Lane / Mollison Avenue lights are driven through between challenges.

**Overlap** (rule 3): 4.16 km of 5.2 km (80%) on likely or confirmed roads (Mollison Avenue 1.53 km, Ordnance Road
1.38, Hertford Road 0.49, Mandeville Road 0.48, Totteridge Road 0.28). Not named: Solar Way and the service road (the
way out and back, 0.67 km) and Innova Way (0.19 km).

## Checker (route 1)

`node tools/centres/check_route.mjs enfield-innova-1`: passes (5.2 km, 80% on confirmed or likely roads, 3 of 8 at
known junctions, spacing met; the mix lacks only the mini-roundabout, above).

## Choices (route 1)

- **Why this route.** It keeps to the roads every listed route uses from this site (Mollison Avenue, Hertford Road,
  Ordnance Road, Mandeville and Totteridge Roads) and takes the three known junctions that suit a scenario. The order
  is ours: the listed routes go straight out on to Mollison Avenue; this one leaves south through the business park, so
  the small roundabout and the Ordnance Road right turn come first. The last stretch (Mandeville
  Road, right on to Hertford Road, right at the lights on to Mollison Avenue) is also in one listed route, but it is the
  only way back from Mandeville Road, not copied from it.
- **Left out.** Bullsmoor Lane, the A10 and Waltham Cross (further than a 5 km route reaches, and the A10 and M25
  junction are dual carriageway trunk road); the Chingford and Waltham Abbey roads of the longer listed routes.

## Found on the map (route 1)

- **The test centre's way in stops 17 m short of Solar Way** (at the cycle path beside it): its first node is moved to
  the edge of Solar Way in `osm-patches.json`, so the drive can leave and come back.
- **The Ordnance Road / Mollison Avenue lights** are a dual carriageway junction mapped in many short pieces; the right
  turn crosses the northbound carriageway's short piece and waits in the junction.
- **Mandeville Road does not reach Ordnance Road** (it ends 65 m short), and Park Road does not join Ferndale Road, so
  the way from Ordnance Road to Mandeville Road is by the Hertford Road lights and Totteridge Road.

## Drives (route 1)

The main session's first full run failed on the car going on to the footway at the Hertford Road and Bullsmoor Lane
lights and, in pattern 4, a car coming north on Mollison Avenue meeting the car as it turned right out of Innova Way.
After the fixes (`HOW_WE_BUILT_IT.md` section 5), one drive without traffic: the right answers to a pass, every pause
as depicted (16 pauses, each road user within 0.1 m of its point), nothing hit, no red light run, closest scripted road
user the cyclist passing the car pulled up (3.2 m). Its only fault was the car briefly on the footway turning back
into the test centre's way in, since widened and not yet driven again. The drives with traffic and Skip ahead are
rerun by the main session: `ROUTES=enfield-innova-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`.


## Waltham Cross and Longcroft Drive (route 2, scene `enfield-innova-route-2`, 6.3 km)

Out of the test centre right on to Solar Way, through the Mollison Avenue roundabout, west along Mollison Avenue,
right at the Bullsmoor Lane lights on to Hertford Road, right at the Monarchs Way roundabout, Monarchs Way and Eleanor
Cross Road east to the Britannia Road lights, left into Longcroft Drive (pulling up and moving off), Berwick Close and
Queen's Drive, left on to Eleanor Cross Road, back west by Eleanor Cross Road and Monarchs Way, south on Hertford Road
over the zebra, left at the Bullsmoor Lane lights on to Mollison Avenue, the Mollison Avenue roundabout and Solar Way
into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Solar Way | A green car coming up Solar Way from the left, in the lane the car joins | Look both ways, signal right, give way; look right and left again, go |
| 2 | Mollison Avenue at the Bullsmoor Lane lights, right on to Hertford Road | Red | Mirrors, signal right, stop at the line; on green, look both ways, go |
| 3 | The Monarchs Way roundabout, right on to Monarchs Way (from Hertford Road) | A black car coming round from Monarchs Way, from the right, on its way up High Street | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Eleanor Cross Road at the Britannia Road lights, the crossing just past the stop line | Red; a pedestrian crossing from the right into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 5 | Pull up on Longcroft Drive, past the bend | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Longcroft Drive | Mirror and blind spot, wait; again, go |
| 7 | Queen's Drive, left on to Eleanor Cross Road | A red car coming along Station Road from the right | Look right, signal left, give way; look right and left, go |
| 8 | The zebra crossing on Hertford Road, south of Arlington Crescent | A pedestrian stepping on from the left | Interior mirror, slow down, wait; check both ways, go |

**The mix** (rule 4): traffic lights (2, 4), a roundabout (3), emerging left (7) and right (1), a right turn (2, at the
lights), a pedestrian crossing (4, at lights; 8, a zebra) and the pull-up and move-off pair (5, 6). **No
mini-roundabout**, for route 1's reason: the evidence's are 2.5 km south-west and in Chingford; the one on High Street
in Waltham Cross leads only into its pedestrian streets.

**Different from route 1.** Route 1 goes south (Innova Way, Ordnance Road, Hertford Road south, Mandeville Road); route
2 goes north to Waltham Cross (Hertford Road north, Monarchs Way, Eleanor Cross Road). They share Mollison Avenue between
the Solar Way roundabout and the Bullsmoor Lane lights (the only way from this site to Waltham Cross) and the way back
in by Solar Way; route 2 drives those without a challenge, so none of route 1's is repeated. Its way out turns right
(route 1: left), and the Bullsmoor Lane lights, driven through by route 1, are a challenge here in the other direction.

**Known junctions** (rule 3): 2 of 8, the checker's count: the Bullsmoor Lane lights (2) and the Monarchs Way
roundabout (3). **Below the rule's 3, and the area cannot do better on this side**: the only other known junction in
reach is the Mollison Avenue / Solar Way roundabout, which is 270 m from the way out (inside the 300 m spacing, so the
way out and it cannot both be challenges) and, on the way back, is route 1's challenge 8 exactly (from Mollison Avenue,
second exit into Solar Way), which route 2 must not repeat. The evidence names no junction in Waltham Cross between
the Monarchs Way roundabout and the Lea Valley roundabout. Published with this reason, by the owner's rule (section 3).

**Overlap** (rule 3): 72% of 6.3 km on the evidence's roads (Mollison Avenue 2.04 km, Eleanor Cross Road 1.14,
Monarchs Way 0.84, Hertford Road 0.49). Not named: Longcroft Drive, Berwick Close and Queen's Drive (the residential
loop, 0.7 km), High Street at the Monarchs Way roundabout (0.33), Solar Way and the service road. *To confirm*: the
Hertford Road counted here is the A1055 north of the Bullsmoor Lane lights; the confirmed Hertford Road in the evidence
is the A1010 further south.

### Checker (route 2)

`node tools/centres/check_route.mjs enfield-innova-2`: 6.3 km, 72% on confirmed or likely roads, spacing met; reports
**2 of 8 at known junctions** (the area cannot meet 3 without repeating route 1, above) and no mini-roundabout.

### Choices (route 2)

- **Why this route.** North is the side route 1 does not use, and the evidence's roads there (Bullsmoor Lane lights,
  Hertford Road, the Monarchs Way roundabout, Eleanor Cross Road) are on the lists. Longcroft Drive gives the quiet
  street for the pull-up and the turn out of Queen's Drive.
- **Longer than route 1** (6.3 km): Waltham Cross is reached only by Mollison Avenue, 1 km each way.
- **The pull-up** is on Longcroft Drive just past its bend, where the cars parked on the far kerb leave a 100 m gap.

### Found on the map (route 2)

- **Hertford Road's southbound half past the traffic island** south of the Monarchs Way roundabout is a short unnamed
  way the planner will not route through: named Hertford Road in `osm-patches.json` (route 1 does not use it, and a
  rebuild of its scene is unchanged on its roads).
- **The Bullsmoor Lane lights**, turning right on to Hertford Road north, the car's corner caught the kerb where the
  two halves join: the line moved 1 m left there (`shifts`).
- **Eleanor Cross Road past the Britannia Road lights** narrows to one eastbound lane whose middle lies up to 2 m north
  of the planned line: the line moved on to it (`shifts`, measured against both kerbs).
- **The Britannia Road crossing** stands just past the junction's stop line; the car waits at the line.

### Drives (route 2)

`ROUTES=enfield-innova-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the
way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead). With
traffic, pattern 14 first had a car meet the car head on at the corner into Berwick Close: the loop from the pull-up to
Queen's Drive is kept clear of background traffic (`quietUntil`).

## Bullsmoor Lane, Hoe Lane and Green Street (route 3, scene `enfield-innova-route-3`, 10.7 km)

The roads routepov's traces use most, in a loop west and south: right out of the test centre on to Solar Way, the first
exit at the Solar Way roundabout, Mollison Avenue west, ahead at the Hertford Road lights into Bullsmoor Lane, left at
the A10 lights, the A10 (Great Cambridge Road) south, left into Hoe Lane, Hoe Lane east (pulling up and moving off),
right on to Hertford Road, ahead at the Carterhatch Lane mini-roundabout, left at the Green Street lights, Green Street
east over its zebra and through the Goldsdown Road mini-roundabout, left at the Mollison Avenue lights, Mollison Avenue
north past the Ordnance Road lights, and the first exit at the Solar Way roundabout into Solar Way.

**Departure**: the service road, as routes 1 and 2 (the car starts at 51.677840, -0.019180 and waits at the edge of
Solar Way at 51.677846, -0.020651). **Return**: down Solar Way from the roundabout, left into the service road, as
routes 1 and 2, ending at 51.677899, -0.019683.
Route map: `content/sources/pass2/enfield-innova/enfield-innova-route-3.png`.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Solar Way (51.677846, -0.020651) | A white van coming down Solar Way from the roundabout, on the right, in the near lane | Signal right, look right, give way; look right and left, go | s4: Solar Way 19 of 20 |
| 2 | Traffic lights, ahead | Mollison Avenue at the Hertford Road lights, into Bullsmoor Lane (51.679786, -0.033736) | Red, then green | Interior mirror, slow, no signal; wait; on green, look both ways, go | s1 (known lights); s4: Bullsmoor Lane 16 of 20 |
| 3 | Pulling up on the left | Hoe Lane, west of Mapleton Crescent (51.666381, -0.048827) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s1, s5 (Hoe Lane) |
| 4 | Moving off | Hoe Lane, from the kerb (51.666381, -0.048827) | A silver car coming along from behind | Mirror and blind spot, wait; again, go | s1, s5 |
| 5 | Emerging, right turn | Hoe Lane, right on to Hertford Road (51.666400, -0.043143) | A blue car coming up Hertford Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s1, s4: Hertford Road 16 of 20 |
| 6 | Mini-roundabout, ahead | Hertford Road at the Carterhatch Lane mini-roundabout (51.659970, -0.046664) | A red car coming along Carterhatch Lane, on the right, round on to Hertford Road south | Interior mirror, no signal; look right, give way; look right again, go | s3 (confirmed); s4: Carterhatch Lane 9 of 20 |
| 7 | Zebra crossing | Green Street, by Mayfield Road (51.655935, -0.039380) | A pedestrian crossing from the car's left | Interior mirror, slow; wait; look both ways along it, go | s1 (Green Street) |
| 8 | Roundabout, first exit | Mollison Avenue at the Solar Way roundabout, into Solar Way (51.679136, -0.019429) | A black car coming round from Mollison Avenue's west arm, on the right, and off into Solar Way | Mirrors, signal left; look right, give way; look right again, go | s1 (known roundabout), s4 |

**The mix** (rule 4): traffic lights (2), a roundabout (8), a mini-roundabout (6), emerging right (1, 5), a zebra (7)
and the pull-up and move-off pair (3, 4). Not on this route: emerging left (route 2's challenge 7) and a right turn
across oncoming traffic (route 1's challenge 3, at the Ordnance Road lights).

**Known junctions** (rule 3): 3 of 8: the Hertford Road / Bullsmoor Lane / Mollison Avenue lights (2), the Hertford Road
double mini-roundabout (6: the map has only the Carterhatch Lane one of the pair) and the Mollison Avenue / Solar Way
roundabout (8). Driven, not challenges: the A10 lights (left turn), the Green Street and Mollison Avenue lights (left
turns), the Goldsdown Road mini-roundabout (ahead) and the Ordnance Road lights (ahead).

**Overlap** (rule 3): 95% of 10.7 km on confirmed or likely roads (Mollison Avenue 3.8 km, the A10 1.6 km, Green Street
1.3 km, Bullsmoor Lane 1.2 km, Hertford Road 1.1 km, Hoe Lane 1.0 km).

**Different from routes 1 and 2** (the owner's rule on shared roads). Shared: Solar Way and its roundabout (every route,
the only way in and out); route 3 leaves right with a van from the right (route 1 leaves left, route 2 right with a car
from the left) and joins the roundabout from Mollison Avenue's south arm for the first exit (route 1 from the west arm for
the second). Mollison Avenue west to the Hertford Road lights is route 2's way out too, in the same direction: route 2
turns right at those lights on to Hertford Road, route 3 goes ahead into Bullsmoor Lane. Mollison Avenue past the
Ordnance Road lights is route 1's road: route 1 turns right there, route 3 drives through northbound without a
decision. Bullsmoor Lane, the A10, Hoe Lane, Hertford Road south of Hoe Lane and Green Street are route 3's alone.

### Checker (route 3)

`node tools/centres/check_route.mjs enfield-innova-3`: 10.7 km, 99% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met (the emerging right at Hertford Road is 308 m after the move-off); notes: no emerging left, no
right turn (above).

### Choices (route 3)

- **A new scene.** Routes 1 and 2's scenes stop short of the A10 and Green Street, so route 3 has its own, 3.3 km square
  centred at 51.6678, -0.0405 (`HOW_WE_BUILT_IT.md`).
- **The way back in** is down Solar Way from the roundabout and left into the service road, as routes 1 and 2: coming up
  Solar Way from Innova Way, the planner will not make the right turn into the service road.
- **The pull-up** is on Hoe Lane between the last car parked on the left (70 m behind) and Mapleton Crescent (60 m
  ahead).
- **The mini-roundabout.** s3's "double mini-roundabout" on Hertford Road is mapped as one, at Carterhatch Lane; the
  junction with Carterhatch Road 45 m north is a plain junction in the map. Route 3 goes ahead through the mapped one.
- **The black car at the roundabout** comes the long way round from the west arm, as route 1's car goes, to pass the car's
  entry; the way out to Solar Way is the next on the left.

### Drives (route 3)

`CENTRE=enfield-innova ROUTES=enfield-innova-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed
(13 December, run in parts): the rules; the path and every actor clear of the parked cars; driven with the right answers
with no traffic (780 s), with traffic patterns 4 (1363 s; closest 0.48 m, longest stand 13.2 s) and 14 (1378 s; closest
0.41 m, longest stand 24.8 s), and with Skip ahead (7 skips). Fixed on the way: the left turn from Hertford Road into
Green Street and the turn from Solar Way into the centre's service road taken wider of their inside kerbs (the planned
way cut both corners' pavement), and Hoe Lane along the cars parked on the car's side kept clear of oncoming traffic
while the emerge is in hand (one crept past the car 0.19 m away).

### Examiner sentences (route 3)

No new sentences: every instruction is already recorded. "When you're ready, drive out of the test centre and turn
right, please.", "At the traffic lights, follow the road ahead, please.", "Pull up on the left at a convenient place,
please.", "Move off when you're ready, please.", "At the end of the road, turn right, please.", "At the mini-roundabout,
follow the road ahead, please.", "Follow the road ahead, please.", "At the roundabout, take the first exit, please."

## Green Street, Carterhatch Road and Ordnance Road (route 4, scene `enfield-innova-route-4`, 11.0 km)

South and back, through the two mini-roundabouts the evidence names: right out of the test centre on to Solar Way, the
second exit at the Solar Way roundabout, Mollison Avenue south past the Ordnance Road lights, right at the Green Street
lights, Green Street west through the Goldsdown Road mini-roundabout, right at the Hertford Road lights, Hertford Road
north through the Carterhatch Lane mini-roundabout, right into Carterhatch Road (pulling up and moving off), left on to
Brimsdown Avenue, Bell Lane and Eastfield Road west, Hertford Road north, right into Ordnance Road, left at the Mollison
Avenue lights, Mollison Avenue north, left into Innova Way, round its roundabout, and up Solar Way, right into the
service road.

**Departure**: the service road, as the other routes (the car starts at 51.677840, -0.019180 and waits at the edge of
Solar Way at 51.677850, -0.020656). **Return**: up Solar Way from Innova Way, right into the service road, ending at
51.677899, -0.019691. Route map: `content/sources/pass2/enfield-innova/enfield-innova-route-4.png`.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Solar Way (51.677850, -0.020656) | A white van coming up Solar Way from the left, in the lane the car joins | Look both ways, signal right, give way; look right and left, go | s4: Solar Way 19 of 20 |
| 2 | Traffic lights, right turn | Mollison Avenue at the Green Street lights, into Green Street (51.656429, -0.029491) | Red, then green | Mirrors, signal right; wait; on green, look across the junction, turn | s1 (Green Street); s4: Mollison Avenue 20 of 20 |
| 3 | Mini-roundabout, ahead | Green Street at the Goldsdown Road mini-roundabout (51.654846, -0.034219) | A red car coming down Goldsdown Road, on the right, round in front and off west | Interior mirror, no signal; look right, give way; look right again, go | s1 (Napier Road / Alma Road / Green Street mini-roundabouts) |
| 4 | Mini-roundabout, ahead | Hertford Road at the Carterhatch Lane mini-roundabout, from the south (51.659799, -0.046775) | A grey car coming down Hertford Road, turning right into Carterhatch Lane round in front of the car | Interior mirror, no signal; look right, give way; look right again, go | s3 (confirmed); s4: Carterhatch Lane 9 of 20 |
| 5 | Pulling up on the left | Carterhatch Road, between The Hatch and The Sunny Road (51.659926, -0.038713) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Map only |
| 6 | Moving off | Carterhatch Road, from the kerb (51.659926, -0.038713) | A silver car coming along from behind | Mirror and blind spot, wait; again, go | Map only |
| 7 | Emerging, left turn | Carterhatch Road, left on to Brimsdown Avenue (51.657857, -0.031270) | A blue car coming up Brimsdown Avenue from the right | Mirrors, signal left; look right, give way; look right and left, go | Map only |
| 8 | Traffic lights, left turn | Ordnance Road at the Mollison Avenue lights (51.670810, -0.019846) | Red, then green | Mirrors, signal left, slow; wait; on green, look, turn | s1 (known lights) |

**The mix** (rule 4): traffic lights (2, 8), a right turn (2), mini-roundabouts (3, 4), emerging right (1) and left (7),
and the pull-up and move-off pair (5, 6). Not on this route: a roundabout and a pedestrian crossing (route 3 has both).

**Known junctions** (rule 3): 3 of 8: the Green Street mini-roundabout at Goldsdown Road (3; s1's "Napier Road / Alma
Road / Green Street mini-roundabouts"), the Hertford Road double mini-roundabout (4; the map has only the Carterhatch Lane
one) and the Ordnance Road / Mollison Avenue lights (8). Driven, not challenges: the Solar Way roundabout (270 m from the
start), the Hertford Road lights at Green Street, and the Hertford Road / Ordnance Road junction (in the map, its lights
have no stop line on Hertford Road's southern arm, so the right turn into Ordnance Road there is not set as a lights
challenge; *to check on the ground*).

**Overlap** (rule 3): 75% of 11.0 km on confirmed or likely roads (Mollison Avenue 3.4 km, Ordnance Road 1.4 km, Green
Street 1.3 km, Hertford Road 0.9 km). Not named by any source: Carterhatch Road, Brimsdown Avenue, Bell Lane, Eastfield
Road.

**Different from routes 1 to 3** (the owner's rule on shared roads). Green Street and Hertford Road between Green Street
and the Carterhatch Lane mini-roundabout are route 3's, the other way: route 3 crosses the Goldsdown Road mini-roundabout
eastbound without a decision and goes ahead at the Carterhatch Lane one from the north, giving way to a car from
Carterhatch Lane; route 4 comes to both from the other side, with a different car each (from Goldsdown Road; turning out
of Hertford Road into Carterhatch Lane). Ordnance Road is route 1's, the other way: route 1 turns right into it from
Mollison Avenue and stops at its zebra; route 4 drives it east and turns left on to Mollison Avenue. Mollison Avenue
north from Ordnance Road to Innova Way is driven by route 3 in the same direction, without a decision (the only way
back to the centre from the south); route 4 then turns into Innova Way, which route 1 leaves by. Carterhatch Road,
Brimsdown Avenue, Bell Lane and Eastfield Road are route 4's alone.

### Checker (route 4)

`node tools/centres/check_route.mjs enfield-innova-4`: 11.0 km, 81% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met; notes: no roundabout, no crossing (above).

### Choices (route 4)

- **Length.** The planner looks 12 km ahead: a first plan out to Southbury Road and the A10 came to 12.3 km and could not
  be planned; route 4 keeps to the roads between Green Street and Ordnance Road.
- **A new scene** 4.1 km square centred at 51.6623, -0.0390, from one download that reaches from the Solar Way
  roundabout to Green Street (`HOW_WE_BUILT_IT.md`).
- **The way back in** is up Solar Way from Innova Way and right into the service road (the planner takes it).
- **The pull-up** is on Carterhatch Road between The Hatch (100 m behind) and The Sunny Road (110 m ahead): no cars parked
  along it.
- **Brimsdown Avenue** north of Carterhatch Road ends at Bell Lane, with no way through to Mollison Avenue: the route goes
  west by Bell Lane and Eastfield Road to Hertford Road.

### Drives (route 4)

`CENTRE=enfield-innova ROUTES=enfield-innova-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed
(13 December, run in parts): the rules; the path and every actor clear of the parked cars; driven with the right answers
with no traffic (1451 s), with traffic patterns 4 (2670 s; closest 0.50 m, longest stand 24.8 s) and 14 (2761 s; closest
0.51 m, longest stand 31.9 s), and with Skip ahead (6 skips, 658 s). **Run time:** each traffic pattern runs past the
test's 2400 s budget on a 4-core container (the drive completes; a pattern run alone with the budget raised locally, as
the owner's coordinator agreed). The route is 11.0 km and its scene, 4.1 km square, has 1,553 roads (routes 1 and 2: 324
and 258), so each step costs more. Fixed on the way: the Mollison Avenue slip lane and the Innova Way and Solar Way
corners (shifts), the white van out round the cars parked on Solar Way, and the Green Street lights kept clear on the
car's way across rather than over Mollison Avenue northbound, where its traffic waits at a light with no stop line.

### Examiner sentences (route 4)

No new sentences: every instruction is already recorded. "When you're ready, drive out of the test centre and turn
right, please.", "At the traffic lights, turn right, please.", "At the mini-roundabout, follow the road ahead, please."
(twice), "Pull up on the left at a convenient place, please.", "Move off when you're ready, please.", "At the end of the
road, turn left, please.", "At the traffic lights, turn left, please."

## Open items

- The address on gov.uk's centre finder, and where tests start and finish within the site.
- A second, first-hand source (instructor video, learner account) to confirm the roads beyond Hertford Road; and the
  route list's date.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
