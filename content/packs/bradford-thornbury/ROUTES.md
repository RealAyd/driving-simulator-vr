# Bradford (Thornbury) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 77) from the Bradford (Thornbury) test
centre, The Courtyard, Midpoint, Thornbury, Bradford BD3 7AY (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bradford-thornbury-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** The Courtyard is a service road off the Mid Point roundabout; Mid Point's only way out is the lights on
Dick Lane. The drive starts on Mid Point's way out, 40 m west of the roundabout (53.79828, -1.70428), and ends on Mid
Point's way in, short of the roundabout (53.79836, -1.70428).

**Evidence.** One source names roads: routepov.com's 13 recorded traces (Dick Lane 13, Mid Point 13, Leeds Road 12,
Bradford Road 7, Gipsy Street 7, Carr Road 6, Gain Lane 6, Harrogate Road 6), counted by name on the centre page; the
traces themselves were not opened. So every road is *likely*, none *confirmed*. fskdriving.co.uk could not be reached
from this machine (*to recheck*). YouTube lists Bradford Thornbury test route videos; only their titles were read, and
they name areas, not roads (Stanningley, Pudsey, Eccleshill, Calverley, Fagley, Otley Road, the ring road in BD5).

*Our reading*: Gipsy Street is the only way north out of Mid Point and is on 7 of 13 traces, so about half the traces
leave south down Dick Lane, as this route does (the ring road video's title agrees). Which stretch of Leeds Road the
traces use is not recorded: the name covers the A647 south-west of the Thornbury junction, which this route drives, and
parts of the junction itself.

## Dick Lane and Leeds Road (scene `bradford-thornbury-route-1`, 2.5 km)

Out of Mid Point, left at the lights down Dick Lane, over the zebra, right into Nottingham Street, left on to Derby
Road, right into Thornbury Street, right on to Leeds Road, north-east along Leeds Road, right into Lower Rushton Road,
left on to Dick Lane, north up Dick Lane, and right at the lights back into Mid Point.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left turn: Mid Point on to Dick Lane | The lights, red then green | Mirrors, signal left; wait at red; look right and left, go on green |
| 2 | Zebra crossing: Dick Lane, south of Rowan Avenue | A pedestrian crossing from the left | Interior mirror, slow down; wait; look both ways, go |
| 3 | Right turn across oncoming traffic: Dick Lane into Nottingham Street | A red car coming up Dick Lane | Mirrors, signal right; wait; check in, go |
| 4 | Emerging right: Thornbury Street on to Leeds Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Right turn across oncoming traffic: Leeds Road into Lower Rushton Road | A cyclist coming along Leeds Road | Mirrors, signal right; wait; check in, go |
| 6 | Emerging left: Lower Rushton Road on to Dick Lane | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pull up on Dick Lane, past Rowan Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: lights (1), a pedestrian crossing (2), right turns across oncoming traffic (3: a car, off Dick Lane; 5: a
cyclist, off the A647), emerging right (4) and left (6), the pull-up and move-off pair (7, 8). **Not here: a roundabout
and a mini-roundabout.** The scene's two mini-roundabouts are on Maple Avenue and in the retail park, off the traced
roads; the Mid Point roundabout is 75 m from the lights, so it cannot be a challenge 300 m from them, and its other
arms are service roads; the only other roundabout-like place is the signalled Thornbury junction (below).

**Left out: the Thornbury junction** (Leeds Road, Bradford Road, Gipsy Street and Dick Lane, a signalled one-way
system) and everything beyond it (Bradford Road, Gain Lane, Carr Road, Harrogate Road). It is where most of the traces'
other roads lead, and the place a learner here most needs; earlier builds could not drive signalled gyratories as
depicted. For a later route, once the engine can.

**Examiner wording.** "Take the next road on the right" for Nottingham Street is said just past Lower Rushton Road's
end, 55 m before the turn (the 300 m spacing from the zebra leaves no earlier place); for Lower Rushton Road it is said
just past Garibaldi Street's end, 47 m before the turn. Both are close for 30 mph: an owner's review may prefer "the
second road on the right" said earlier (a new sentence).

**The lights back into Mid Point** (right off Dick Lane, across its southbound side) are driven, not assessed: they are
within 300 m of the pull-up. On the map Dick Lane southbound has no stop line at these lights (the scene's lights stop
Mid Point's way out and the northbound side only).

**Known junctions** (5 of 8, all *our reading*: the source names roads, not junctions): the Mid Point lights, where the
two roads on every trace meet (1); Nottingham Street's end on Dick Lane (3); Thornbury Street's end on Leeds Road (4);
Lower Rushton Road's end on Leeds Road (5); Lower Rushton Road's end on Dick Lane (6). Only the first is where two
traced roads meet; the others are side roads' ends on a traced road.

### Checker

`node tools/centres/check_route.mjs bradford-thornbury-1`: 2.5 km; **63%** on likely roads (Dick Lane 1038 m, Leeds Road
302 m, Mid Point 172 m, Gipsy Street 41 m); 5 of 8 at known junctions (our reading, above); spacing met (closest
301 m, the pull-up and move-off pair aside); the review checks (next-road order, gaps, the road user waited for) met.
All rules met.

### Drive

`ROUTES=bradford-thornbury-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (22 December 2026): **6 of 6** at
the first drive (the authoring rules; the way clear of parked cars; the right answers with no traffic; traffic patterns
4 and 14; Skip ahead). **Listed.**

Set before driving (in the route): the oncoming car on Dick Lane and the oncoming cyclist on Leeds Road keep to the
left of their lanes (they pass the car waiting to turn right 2.9 m and 3.3 m from its middle, not 2.5 m and 2.3 m); the cyclist passing the car at
the kerb rides 2.6 m from its middle; quiet circles on the lights' junction and on Dick Lane's southbound approach to
it, which has no stop line on the map.
