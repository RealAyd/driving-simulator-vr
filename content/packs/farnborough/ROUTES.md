# Farnborough decision routes

Two "Decisions only" practice routes from the Farnborough test centre, 35 Hercules Way, Aerospace Boulevard, Unit C1,
Cirrus, Farnborough GU14 6UU (gov.uk's Find a driving test centre, searched for GU14 6UU on 12 December 2026: car,
motorcycle module 1 and 2, ADI part 3 tests). A requested centre (Premium, 12 December 2026), built on 12 December 2026
to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`; both routes also meet the 80% and 4 of 8 bar set earlier that day), from OpenStreetMap data and the published evidence in
`content/sources/pass2/farnborough-evidence.json`. Practice routes, not confirmed test routes. How they were chosen and
built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/farnborough/farnborough-route-1.png` and
`farnborough-route-2.png`.

**The address.** gov.uk, routepov.com, testroutes.uk and Drive Johnson's give 35 Hercules Way. postcodes.io puts GU14 6UU
at gov.uk's pin, within 5 m. Not moved: drivingtesttips.biz's lists start on Hawley Lane, about 4 km north (an older
site), and count only for roads further out.

**Start and finish.** gov.uk's map pin (51.274337, -0.771914) falls on the offices on the west side of Hercules Way.
OpenStreetMap maps a car park named "Driving Test Centre Parking" (way 727832195) and a driver training area (way
1325487625, the motorcycle manoeuvring area, our reading) on the east side, 30 to 60 m south-east of the pin, with its
own service road out to Hercules Way (way 28048900). Hercules Way is a cul-de-sac off Aerospace Boulevard, so every test
leaves and comes back by Aerospace Boulevard and Government House Road (26 of 26 recorded tests, routepov.com).

- **Departure** (both routes): the car park's aisle (way 1325487623) and its service road, left on to Hercules Way at
  51.273836, -0.771392, then left at the end of Hercules Way on to Aerospace Boulevard (51.273217, -0.771286). The car
  starts on the aisle at 51.274106, -0.770898, facing the service road.
- **Return** (both routes): Aerospace Boulevard west, right into Hercules Way, right into the same service road, ending on
  the aisle at 51.274293, -0.770925.

`osm-patches.json` names the service road and the two aisles "Driving Test Centre" so the planner can use them. No
street imagery or instructor footage could be viewed here (YouTube answers this machine with its sign-in): *which door,
and where the cars wait to leave, are to confirm on site.*

## Evidence (the owner's standard, point 1)

- **routepov.com/centres/farnborough**: 26 GPS traces recorded on real tests from the centre (8.2 to 18 miles; routes
  last updated 3 August 2026), all from Hercules Way. The roads they use most: Aerospace Boulevard, Farnborough Road and
  Government House Road 26 of 26, Queen's Roundabout 23, Hercules Way 21, Pinehurst Roundabout 19, Elles Road 17, Meudon
  Avenue 16. The individual route pages were not read.
- **fskdriving.co.uk/test-routes/farnborough**: no page (404).
- **testroutes.uk/farnborough** and its videos (one publisher, counted once): ten practice routes, about 12.6
  roundabouts each. Hercules Way, Aerospace Boulevard, Farnborough Road, Meudon Avenue, Elles Road and Government House
  Road on at least half; Queens Gate Road and Meadow Gate Avenue on a few; a sample route by Lynchford Road and Queen's
  Avenue. steerclear, "Farnborough Test Routes: How to Take Every Exit on 4 Roundabouts" (November 2026): Queen's,
  Pinehurst, Meadowgate and Sulzers Roundabouts, then traffic lights. Testroute, "Farnborough Driving Test Route:
  Aldershot" and "Rafborough" (4K POV, November 2026): chapters Hercules Way, Aerospace Boulevard, Government House Road,
  Farnborough Road roundabout.
- **YouTube, instructors' videos** (titles, descriptions and chapters from the search page; the video pages need a
  sign-in here):
  - ClubDrive Driving, "Farnborough Driving Test Route Help" (2023 to 2025), single junctions: Queen's Roundabout from
    the A325 (third exit, Government House Road), from Government House Road (third exit, A325 towards Farnham), from
    Lynchford Road (second exit, Government House Road); Pinehurst Roundabout from the A327 and the A325; Sulzers
    Roundabout to and from Pinehurst Road; Victoria Road and Kingsmead's zebra to Pinehurst; St Albans Roundabout from
    Alexandra Road (third exit, towards Queen's Roundabout), from Queen's Avenue and from Lynchford Road; the Clockhouse
    roundabouts.
  - Grow with TML, "Most Common Farnborough Driving Test Route (2026) Part I": leaving the test-centre area, Queens
    Roundabout (first exit), the bus lane and Pinehurst (first exit), Sulzers Roundabout (second exit), Meadowgate
    Roundabout (fourth exit), a run of mini-roundabouts. Others: routes 9 (Pinehurst), 12 ("Bradfords Roundabout"), 23
    (Ively Road), 27 (Queens Roundabout).
  - Think Driving School, Road Savvy, GR8 Drivers, Smart Move, Gop's Learner Driving: Queen's Roundabout; Road Savvy:
    Pinehurst Roundabout on the way back to the test area.
- **Drive Johnson's Farnborough page**: an instructor's tip that the Queens spiral roundabout comes in the first five
  minutes of the test and again in the last five.
- **drivingtesttips.biz**: lists from Hawley Lane (an older site): Farnborough Road, Lynchford Road, Alexandra Road and
  Victoria Road further out.

What this means for the routes: every test leaves by Hercules Way, Aerospace Boulevard and Government House Road, and
most go through Queen's Roundabout on to Farnborough Road. From there the evidence splits two ways: north-west by
Pinehurst, Meudon Avenue, Sulzers, Elles Road and Meadowgate (route 2), and east by Alexandra Road, St Albans Roundabout
and Lynchford Road (route 1).

**Queen's Roundabout** is signal-controlled on every way in and round its ring. Both routes drive through it; neither
makes it a challenge, because its lights run round a multi-lane ring the engine does not model as a decision (our
judgement, as for Leicester's Pork Pie Roundabout).

## Route 1: Farnborough Road and Alexandra Road (scene `farnborough-route-1`, 5.0 km)

East and back: left out of the test centre on to Hercules Way, left on to Aerospace Boulevard, ahead at its roundabout,
over its zebra crossing, Government House Road east through the Queens Gate Road lights, Queen's Roundabout (second exit
on the map, Farnborough Road north), Farnborough Road north, right into Church Road West, right on to Alexandra Road,
Alexandra Road south (pulling up and moving off) to St Albans Roundabout (third exit), Lynchford Road west, Queen's
Roundabout (Government House Road), Government House Road and Aerospace Boulevard west, right into Hercules Way and
right into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Hercules Way (51.273831, -0.771290) | A white car coming down Hercules Way from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (the centre); s1: every recorded test starts here |
| 2 | Zebra crossing | Aerospace Boulevard, east of its roundabout (51.273802, -0.766310) | A pedestrian stepping on from the car's left | Interior mirror, slow down; wait; look both ways along it, go | Aerospace Boulevard: 26 of 26 tests (s1); s2 |
| 3 | Traffic lights, ahead | Government House Road at the Queens Gate Road lights (51.273958, -0.760050) | Red, then green | Interior mirror, stop; on green, interior mirror, go | s2: Queens Gate Road; Government House Road 26 of 26 (s1) |
| 4 | Emerging, right turn | The end of Church Road West, right on to Alexandra Road (51.282603, -0.750833) | A red car coming up Alexandra Road from the right | Mirrors, signal right; look right, give way; look right and left, go | Alexandra Road (s3, s7) |
| 5 | Pulling up on the left | Alexandra Road, south of Cross Street (51.277779, -0.750043) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Alexandra Road (s3, s7) |
| 6 | Moving off | Alexandra Road, from the kerb (51.277779, -0.750043) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Alexandra Road (s3, s7) |
| 7 | Roundabout, right turn (third exit) | Alexandra Road at St Albans Roundabout (51.274402, -0.749492) | A green car coming round from Lynchford Road, on the right | Mirrors, signal right; look right, give way; look right again, go | s3: "St Albans Roundabout, Alexandra Rd, to Queens Roundabout", the third exit |
| 8 | Right turn across oncoming traffic | Aerospace Boulevard, right into Hercules Way (51.273211, -0.771156) | A silver car coming along Aerospace Boulevard from its west end | Mirrors, signal right; wait; look into Hercules Way, go | s1: Hercules Way 21 and Aerospace Boulevard 26 of 26; s2: in that order |

**The mix** (rule 4): traffic lights (3), a roundabout (7), a zebra crossing (2), emerging left (1) and right (4), a
right turn across oncoming traffic (8) and the pull-up and move-off pair (5, 6). No mini-roundabout: none on this side
of the town on the evidence's roads; route 2 has one (Arrow Road).

**Known junctions** (rule 3): 4 of 8: the centre's way out (1), the Queens Gate Road lights (3), St Albans Roundabout
(7) and the end of Hercules Way on Aerospace Boulevard (8).

**Overlap** (rule 3): 96% of 5.0 km on confirmed or likely roads (Farnborough Road 1.00 km, Government House Road 0.96
km, Aerospace Boulevard 0.93 km, Alexandra Road 0.90 km, Lynchford Road and its A3011 carriageway 0.38 km). Not named by
any source: Church Road West (0.15 km).

### Checker

`node tools/centres/check_route.mjs farnborough-1` (point 7 as the owner set it on 12 December 2026): 5.0 km, 96% on confirmed or likely
roads, 4 of 8 at known junctions, spacing met. One note: no mini-roundabout (route 2 has one). Passes.

### Choices

- **Why this route.** Hercules Way, Aerospace Boulevard, Government House Road and Farnborough Road are on (nearly)
  every recorded test. ClubDrive's clips take Alexandra Road and St Albans Roundabout back to Queen's Roundabout by
  Lynchford Road; testroutes.uk's sample route uses Lynchford Road and Queen's Avenue.
- **Alexandra Road from Farnborough Road.** At the Boundary Road lights the planner will not turn right off the A325
  northbound (only straight on there, on the map: restriction relations 12102825 and 21132729), so the route takes the right turn before them, into Church Road West,
  and the decision is at its end, right on to Alexandra Road, a crossroads (Church Road West goes on opposite).
- **The zebra on Aerospace Boulevard** is the one on the eastbound carriageway, 120 m past the roundabout. The
  pedestrian crosses from the car's left to the central reservation.
- **The Queens Gate Road lights** are 320 m before Queen's Roundabout. Going ahead, no signal; red, then green.
- **The pull-up** is on Alexandra Road 50 m south of Cross Street (which comes in from the right) and 75 m past Wetherby
  Gardens (on the left), 100 m short of the next signal crossing. No car is parked at the left kerb along there.
- **St Albans Roundabout** from Alexandra Road: Lynchford Road east (first exit), Queen's Avenue (second), Lynchford Road
  west (third). The road coming in from the north-east is one way into the ring, not an exit. The instruction gives the
  real exit number, as ClubDrive's clip has it. A zebra crosses the way in 10 m before the give way line.
- **Hercules Way from Aerospace Boulevard**: "the next road on the right" is said after the roundabout, 290 m before it.
  The silver car waits at the west end of Aerospace Boulevard, 80 m beyond Hercules Way, and is set going close in.
- **Queen's Roundabout** is driven through twice (signals round the ring), and Farnborough Road's Boundary Road lights
  once on the way north.

### Drives

`CENTRE=farnborough ROUTES=farnborough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (12 December 2026, after merging the owner's evidence bar): the decision rules, the planned way clear of
the cars parked at the kerbs, the right answers driven to a pass with every pause as depicted and nothing hit, with
background traffic (patterns 4 and 14), and with Skip ahead pressed whenever offered.

## Route 2: Pinehurst, Sulzers and Meadowgate (scene `farnborough-route-2`, 10.2 km)

North-west and back: out of the test centre on to Hercules Way, left at its end on to Aerospace Boulevard, Government
House Road east, Queen's Roundabout, Farnborough Road north to Pinehurst Roundabout (first exit, Meudon Avenue), Meudon
Avenue west to Sulzers Roundabout (second exit, Elles Road), Elles Road south-west to Meadowgate Roundabout (fourth exit,
Arrow Road), Arrow Road north over the Eelmoor Road mini-roundabout, Cody Road, round Beverley Crescent (pulling up and
moving off), back down Cody Road and Arrow Road, Elles Road, Meudon Avenue, Farnborough Road south, Queen's Roundabout,
Government House Road and Aerospace Boulevard west over its zebra crossing, right into Hercules Way and the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Emerging, left turn | The end of Hercules Way, left on to Aerospace Boulevard (51.273285, -0.771279) | A silver car coming along Aerospace Boulevard from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (the centre); s1: Hercules Way 21, Aerospace Boulevard 26 of 26 |
| 2 | Roundabout, left turn (first exit) | Farnborough Road at Pinehurst Roundabout (51.288651, -0.753401) | A red car coming round the ring from the right | Mirrors, signal left; look right, give way; look right again, go | s1: Pinehurst 19; s3; s4: "Pinehurst (first exit)" |
| 3 | Roundabout, ahead (second exit) | Meudon Avenue at Sulzers Roundabout (51.288654, -0.758576) | A blue car coming round from the right | Interior mirror, no signal on the approach; look right, give way; look right again, go | s2, s3; s4: "Sulzers Roundabout (second exit)" |
| 4 | Roundabout, right turn (fourth exit) | Elles Road at Meadowgate Roundabout (51.283949, -0.770692) | A green car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | s2; s4: "Meadowgate Roundabout (fourth exit)" |
| 5 | Mini-roundabout, ahead | Arrow Road at Eelmoor Road (51.285233, -0.771670) | A white car coming in from Eelmoor Road, on the right | Interior mirror, slow; look right, give way; look right again, go | s4: "a run of mini-roundabouts" after Meadowgate |
| 6 | Pulling up on the left | Beverley Crescent, north side (51.287941, -0.773103) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | None (a quiet residential street near s4's run) |
| 7 | Moving off | Beverley Crescent, from the kerb (51.287941, -0.773103) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 6 |
| 8 | Zebra crossing | Aerospace Boulevard, westbound (51.273857, -0.765581) | A pedestrian stepping on from the car's left | Interior mirror, slow down; wait; look both ways along it, go | Aerospace Boulevard: 26 of 26 tests (s1); s2 |

**The mix** (rule 4): three roundabouts (left, ahead, right: 2, 3, 4), a mini-roundabout (5), a zebra crossing (8),
emerging left (1) and the pull-up and move-off pair (6, 7). No traffic lights, emerging right or right turn across
traffic: route 1 has all three.

**Known junctions** (rule 3): 4 of 8: the end of Hercules Way (1), Pinehurst Roundabout's way in from Farnborough Road
(2), Sulzers Roundabout (3) and Meadowgate Roundabout (4).

**Overlap** (rule 3): 88% of 10.2 km on confirmed or likely roads (Farnborough Road 3.38 km, Elles Road 1.79 km,
Government House Road 0.96 km, Aerospace Boulevard 0.93 km, Meudon Avenue 0.66 km, and the roundabouts). Not named by
any source: Arrow Road (0.44 km), Cody Road (0.28 km) and Beverley Crescent (0.28 km), the "run of mini-roundabouts" in
Grow with TML's video is our reading of where it goes.

### Checker

`node tools/centres/check_route.mjs farnborough-2`: 10.2 km, 88% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met. One note: no lights, emerging right or right turn (route 1 has them). Passes.

### Choices

- **Why this route.** It is the run of Grow with TML's "Most Common Farnborough Driving Test Route (2026)" and
  steerclear's four roundabouts: Queen's, Pinehurst (first exit), Sulzers (second exit), Meadowgate (fourth exit); Elles
  Road and Meudon Avenue are on 17 and 16 of 26 recorded tests.
- **Pinehurst Roundabout** has two lanes round a large ring; the red car comes round the ring's south-east arc on a path
  laid along its centre line (the planner does not take that arc).
- **Meadowgate Roundabout**: the scene keeps the service road on its west side (ways 348869838 and 348869841), so the
  fourth exit counted is the one on the road.
- **The pull-up** is on Beverley Crescent's north side, clear of parked cars; the cyclist comes along the crescent behind.
- **The zebra** is the westbound one on Aerospace Boulevard, near the end of the drive: route 1 has the eastbound one.

### Drives

`CENTRE=farnborough ROUTES=farnborough-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (13 December 2026): the decision rules, the planned way clear of the cars parked at the kerbs, the right
answers driven to a pass with every pause as depicted and nothing hit, with background traffic (patterns 4 and 14), and
with Skip ahead pressed whenever offered.

## Route 3: Pinehurst and Church Circle (scene `farnborough-route-3`, 7.4 km)

**Not offered yet (20 December 2026): the drive test fails 1 of 6 passing.** Left out of the route list, the app and
`centre-routes.json` until fixed. Open faults: round the Aerospace Boulevard roundabout eastbound the car touches the
bollard on the splitter at the way off (about -189, 843 in the scene), and the car leaving along Hercules Way (route 1's,
moved here) runs through cars parked in this scene; it needs replanning on this scene's roads. Earlier runs also ran a
red at the Boundary Road lights going north, which is now a challenge (lights held), not yet confirmed by a passing run.

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of the test centre on to Hercules Way, Aerospace Boulevard
ahead through its roundabout, Government House Road, Queen's Roundabout, Farnborough Road north through the Boundary Road lights to Pinehurst
Roundabout and all the way round (fourth exit), back down Farnborough Road, left into Boundary Road, right
at its end on to Canterbury Road, Church Road East (pulling up and moving off), past Church Circle, Church Road West and
left at its end on to Farnborough Road, back by Queen's Roundabout, Government House Road and Aerospace Boulevard.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre on to Hercules Way | 51.273831, -0.771290 | As route 1 | As route 1 |
| 2 | Aerospace Boulevard at its roundabout, ahead | 51.273407, -0.767960 | Nothing coming round | Interior mirror, no signal, look right, go without stopping |
| 3 | Farnborough Road at the Boundary Road lights, ahead | 51.284761, -0.752765 | Red, then green | Interior mirror, slow down, no signal; wait; look both ways, go |
| 4 | Pinehurst Roundabout, fourth exit back down Farnborough Road | 51.288690, -0.753392 | Nothing coming round | Mirrors, signal right, look right, go without stopping |
| 5 | Boundary Road, right at its end on to Canterbury Road | 51.285315, -0.744535 | A red car coming up Canterbury Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pull up on Church Road East | 51.282930, -0.744778 | The side road behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | 51.282930, -0.744778 | A cyclist coming along Church Road East from behind | Mirror and blind spot, wait; again, go |
| 8 | Church Road West, left at its end on to Farnborough Road | 51.282497, -0.752821 | A blue car coming down Farnborough Road from the right | Mirrors, signal left; look right, give way; look right and left, go |

New examiner sentences: none ("At the roundabout, take the fourth exit, please." and "At the roundabout, follow the
road ahead, please." are recorded for other routes). Different from routes 1 and 2: Pinehurst all the way round (route 2
takes its first exit), Boundary Road, Canterbury Road and Church Road East, which neither drives, and Church Road West
the other way from route 1 (route 1 turns right into it from Farnborough Road; route 3 comes out of it and turns left).
The way out and back by Hercules Way, Aerospace Boulevard, Government House Road and Queen's Roundabout is every
Farnborough test's (the evidence above); route 3 makes the Aerospace Boulevard roundabout a challenge, which routes 1 and
2 drive through. Mix: no mini-roundabout and no right turn across traffic (routes 1 and 2 have them). The map has no
right turn from Farnborough Road north into Boundary Road, so the route goes round Pinehurst first. Map:
`content/sources/pass2/farnborough/farnborough-route-3.png`. Checker: passes (7.4 km, 78% on confirmed or likely roads, 2
of 8 at known junctions).
