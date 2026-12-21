# Birmingham (Kingstanding) decision routes

One "Decisions only" practice route (route 1; route 2 later, by the owner's rule) from the Birmingham (Kingstanding)
test centre, 205 Birdbrook Road, Kingstanding, Birmingham B44 9UL (DVSA's address as quoted on a centre page updated
2 December 2026; gov.uk could not be opened from this machine: *to recheck on the gov.uk centre finder*). A Premium
request. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/birmingham-kingstanding-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Start and finish.** OpenStreetMap has the test centre (way 1122950385) at the position we were given, with a one-way
car park loop off Birdbrook Road and a way out (way 1349546738) to Rodlington Avenue. Every listed route leaves by
Rodlington Avenue, so this one does: it starts on that way out, facing Rodlington Avenue, and ends back on Rodlington
Avenue past the way in. *To confirm: where tests start and finish within the site.*

**Evidence.** One undated route list (drivingtesttips.biz, fifteen routes; intensivelessons.co.uk repeats it, counted
once) names every road and junction; routepov.com's fifteen recorded test traces (updated 2 December 2026) separately
name the eight roads tests use most, so Dyas Road, College Road, Kingstanding Road, Warren Farm Road, Birdbrook Road,
Brookvale Road, Moor Lane and Perry Common Road are confirmed. 8 confirmed and 85 likely roads, 11 likely junctions.
The centre has not moved, so the list's leaving and returning roads count.

## Dyas Road and Warren Farm Road (scene `birmingham-kingstanding-route-1`, 2.9 km)

Out of the test centre on to Rodlington Avenue, left at the end on to Birdbrook Road, first exit at the Dyas Road
roundabout, along Dyas Road and ahead at the Kingstanding Road lights into Hawthorn Road, left into Warren Farm Road,
right at the Cranbourne Road mini-roundabout into Dulwich Road, right at the Plumstead Road crossroads, right into
Chingford Road, pulling up and moving off on Chingford Road, left at its end on to Warren Farm Road, right at the
Hawthorn Road lights, ahead at the Kingstanding Road lights into Dyas Road, third exit at the Dyas Road roundabout on
to Birdbrook Road, and right into Rodlington Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: end of Rodlington Avenue, left on to Birdbrook Road | A white car coming down Birdbrook Road from the right | Look right, signal left, give way; look right and left, go |
| 2 | Pedestrian crossing at the traffic lights: Dyas Road at Kingstanding Road, ahead | Red; a pedestrian crossing Dyas Road at the stop line | Interior mirror, slow down, wait at the line; check both ways, go on green |
| 3 | Mini-roundabout, right turn: Warren Farm Road into Dulwich Road | Nothing from the right; a red car waiting at Cranbourne Road, on the left, that gives way to you | Mirrors, signal right, look right, **go without stopping** (giving way is the fault) |
| 4 | Right turn across oncoming traffic: Dulwich Road into Plumstead Road | A grey car coming along Dulwich Road, going straight on over the crossroads | Mirrors, signal, position; wait in the road; look into Plumstead Road, go |
| 5 | Pull up on Chingford Road | A cyclist behind | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, right turn: Warren Farm Road on to Hawthorn Road | Green for the car; a black car held at red on Hawthorn Road, on the left | Mirrors, signal right, look left, **turn without stopping** (waiting is the fault) |
| 8 | Roundabout, third exit (right): Dyas Road on to Birdbrook Road | A blue car coming round from Birdbrook Road, from the right | Mirrors, signal right; look right, give way; look right again, go |

**Going is right** at 3 (a car waiting that gives way to you) and 7 (green, the crossing traffic held at red), and at
the second decision of 1, 2, 4, 6 and 8 once the way is clear: hesitating is the fault there. Waiting is right at the
first decision of 1, 2, 4, 6 and 8, including 4, where the oncoming car is going straight ahead and has priority.

**The mix** (rule 4): traffic lights (2, 7), a roundabout (8), a mini-roundabout (3), emerging left (1), a right turn
across oncoming traffic (4), a pedestrian crossing (2, the signal crossing at the Dyas Road stop line) and the pull-up
and move-off pair (5, 6). **No emerging right turn**: the loop's T-junctions turn left (Rodlington Avenue, Chingford
Road into Warren Farm Road), and the one emerging right in reach without leaving the evidence's roads would put a
fourth challenge inside 300 m of another. Route 2 should carry it (the end of Rodlington Avenue turning right is the
listed routes' other way out).

**The Kingstanding Road lights twice.** Challenges 2 and 7 are at the one signal junction (Dyas Road, Kingstanding
Road, Hawthorn Road and Warren Farm Road), from different arms with different decisions: 2 is red with someone on the
crossing at the Dyas Road stop line (wait, then go); 7 is the Warren Farm Road arm's stop line, green, turning right
with the traffic from the left held (go). It is the junction the evidence names most.

## Checker

`node tools/centres/check_route.mjs birmingham-kingstanding-1`: 2.9 km; **71%** on confirmed or likely roads (Dyas
Road 868 m, Dulwich Road 513 m, Warren Farm Road 308 m, Birdbrook Road 159 m, Rodlington Avenue, Hawthorn Road;
Chingford Road 606 m and Plumstead Road 127 m are named by no source); **5 of 8 at known junctions** (1, 2, 3, 7, 8);
spacing met (closest 330 m, the pull-up and move-off pair aside); the mix lacks only emerging right (above). All rules
met; no shortfall to note.

## Drives

`CENTRE=birmingham-kingstanding ROUTES=birmingham-kingstanding-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`:
**6 of 6 pass**
(the authoring rules; the planned way clear of parked cars; the right answers driven to a pass; with background traffic,
patterns 4 and 14; with Skip ahead pressed whenever offered). The tuning it took is in `HOW_WE_BUILT_IT.md`.

## For route 2 (variety, ROUTE_TEMPLATE_RULES section 5)

Route 1 already tests: the Rodlington Avenue exit (left, give way to a car from the right); the Dyas Road lights from
Dyas Road (red, crossing) and from Warren Farm Road (green, right turn, go); the Warren Farm Road mini-roundabout
(right, go: a car waiting on the left gives way); Dulwich Road at Plumstead Road (right turn, oncoming car straight
ahead); Chingford Road (pull-up, cyclist); the Dyas Road roundabout from the east (third exit, car from the right).
Route 2 should go north or west (Oscott School Lane and its Shady Lane mini-roundabout, the Kings Road lights, the
Kingstanding Circle, or the Old Oscott Lane roundabout), leave by the right turn at the end of Rodlington Avenue, and
where it shares a place, test something new there.

## Route 2: Old Oscott Lane and Aldridge Road (scene `birmingham-kingstanding-route-2`, 3.1 km)

Added 18 December 2026. Out of the test centre on to Rodlington Avenue, right at the end on to Birdbrook Road, left
at its end on to Old Oscott Lane, ahead at the Dyas Road roundabout, right at the Aldridge Road lights, right off Aldridge Road
into Dyas Road, pulling up and moving off on Dyas Road, left at the Dyas Road roundabout back up Old Oscott Lane, right
on to Birdbrook Road and left into Rodlington Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: end of Rodlington Avenue, right on to Birdbrook Road (emerging right) | A white car coming up Birdbrook Road from the left | Mirrors, signal right; look both ways, give way; look both ways, go |
| 2 | Emerging left: end of Birdbrook Road on to Old Oscott Lane, someone crossing it | A pedestrian crossing the mouth of Old Oscott Lane | Mirrors, signal left; wait for them; look right and left, go |
| 3 | Roundabout, ahead (second exit): Old Oscott Lane at Dyas Road | A red car coming round from Dyas Road, from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Traffic lights, right turn: Old Oscott Lane on to Aldridge Road | Red on the approach | Mirrors, signal right, stop; on green, right mirror, continue |
| 5 | Right turn across oncoming traffic: Aldridge Road into Dyas Road | A grey car coming down Aldridge Road, turning left into Dyas Road | Mirrors, signal; wait in the road; look into Dyas Road, go |
| 6 | Pull up on Dyas Road | A car behind | Mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The black car coming past | Mirror and blind spot, wait; again, go |
| 8 | Left turn into Rodlington Avenue | A blue car coming the other way, waiting to turn right into it | Mirrors, signal left, look in, **turn without stopping** (it gives way to you; waiting is the fault) |

**What differs from route 1.** Other roads (Old Oscott Lane, Aldridge Road, Dyas Road west of Birdbrook Road), another
signal junction, another roundabout, a right turn where the oncoming car turns left (not straight on), a car rather
than a cyclist at the move-off. The one shared place is the end of Rodlington Avenue: turning right out of it at the
start (a car from the left, not the right), and turning left into it at the end, with the right-turner giving way.

**The mix.** Traffic lights (4), a roundabout (3), emerging right (1), a right turn across oncoming traffic (5), the
pull-up and move-off pair (6, 7). Route 1 carries the mini-roundabout, emerging left and the pedestrian crossing.
The Birdbrook Road roundabout was planned as the eighth challenge, from Dyas Road; its west entry is too tight for the
drive (a splitter island and a bollard 2.3 m apart), so the route comes back up Old Oscott Lane instead.

**Checker** (`node tools/centres/check_route.mjs birmingham-kingstanding-2`): 3.1 km; **97%** on confirmed or likely
roads (Old Oscott Lane, Dyas Road, Aldridge Road, Birdbrook Road); **5 of 8 at known junctions** (1, 2, 3, 4, 8);
spacing met. All rules met. The Aldridge Road lights were added to the evidence file as a known junction (the route
list's directions name them).

## Route 3: Old Oscott Hill and Shady Lane (scene `birmingham-kingstanding-route-3`, 3.3 km)

Added 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of the test centre on to Rodlington Avenue, right at the end
on to Birdbrook Road, right at the crossroads on to Old Oscott Hill, left at its end on to Kingstanding Road, over the
signal crossing, first exit at Kingstanding Circle on to Kings Road, left at the Shady Lane lights, pulling up and moving
off on Shady Lane, left at the Oscott School Lane mini-roundabout, and down Oscott School Lane over the crossroads on to
Birdbrook Road, finishing on it short of Rodlington Avenue.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: end of Rodlington Avenue, right on to Birdbrook Road | 52.544380, -1.890770 | A white car coming down Birdbrook Road from the left (as route 2) | As route 2 |
| 2 | Birdbrook Road at the crossroads, right on to Old Oscott Hill | 52.546867, -1.893276 | A red car coming down Old Oscott Hill from the right, into Old Oscott Lane | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Old Oscott Hill, left at its end on to Kingstanding Road | 52.549496, -1.884297 | A blue car coming up Kingstanding Road's northbound carriageway from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Kingstanding Road, the signal crossing before Kingstanding Circle | 52.552369, -1.884733 | Red; a pedestrian crossing from the central reservation into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 5 | Kings Road at the Shady Lane lights, left into Shady Lane | 52.554416, -1.891547 | Red, then green | Mirrors, signal left, slow down; wait; look, go |
| 6 | Pull up on Shady Lane, south-west of Dunedin Road | 52.552546, -1.893923 | The junction behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | 52.552546, -1.893923 | A cyclist coming along Shady Lane from behind, past the car | Mirror and blind spot, wait; again, go |
| 8 | Shady Lane at the Oscott School Lane mini-roundabout, left into Oscott School Lane | 52.551086, -1.897823 | Nothing from the right; a black car waiting at Oscott School Lane, on the left, that gives way to you | Mirrors, signal left, look right, go without stopping |

New examiner sentences: none. Kingstanding Circle (first exit) is driven but not a challenge: the crossing is 36 m
before it, too close for both. Different from routes 1 and 2: north of the centre, where neither goes (Old Oscott Hill,
Kingstanding Road north, Kings Road, Shady Lane, Oscott School Lane); five of its eight challenges are at junctions the
evidence names. Shared: the way out (route 2 turns right there too) and the crossroads, where route 2 turns left into
Old Oscott Lane and route 3 right on to Old Oscott Hill. Mix: no roundabout challenge and no right turn across traffic
(routes 1, 2 and 4 have them). Map: `content/sources/pass2/birmingham-kingstanding/birmingham-kingstanding-route-3.png`.

## Route 4: Warren Road and College Road (scene `birmingham-kingstanding-route-4`, 3.1 km)

Added 20 December 2026. Out of the test centre on to Rodlington Avenue, left at the end on to Birdbrook Road, first exit
at the Dyas Road roundabout, pulling up and moving off on Dyas Road, ahead at the Kingstanding Road lights into Hawthorn
Road, right into Warren Road, first exit at the College Road roundabout, left at the Perry Common Road lights into
Hawthorn Road, over the Warren Farm Road crossing, and ahead at the Kingstanding Road lights into Dyas Road, finishing on
it.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: end of Rodlington Avenue, left on to Birdbrook Road | 52.544368, -1.890769 | A white car coming down Birdbrook Road from the right (as route 1) | As route 1 |
| 2 | Pull up on Dyas Road | 52.542207, -1.887998 | The side roads behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | 52.542207, -1.887998 | A cyclist coming along Dyas Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 4 | Hawthorn Road, right into Warren Road | 52.538268, -1.880137 | A grey car coming along Hawthorn Road towards the car | Mirrors, signal, position; wait; look into Warren Road, go |
| 5 | Warren Road at the College Road roundabout, first exit | 52.533804, -1.880745 | A black car coming round from College Road, on the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | College Road at the Perry Common Road lights, left into Hawthorn Road | 52.535437, -1.875631 | Red, then green | Mirrors, signal left, slow down; wait; look, go |
| 7 | Hawthorn Road, the signal crossing at Warren Farm Road | 52.538692, -1.880865 | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 8 | Hawthorn Road at the Kingstanding Road lights, ahead into Dyas Road | 52.541038, -1.884550 | Red, then green | Interior mirror, slow down, no signal; wait; look both ways, go |

New examiner sentences: none ("At the traffic lights, follow the road ahead, please." is recorded for other routes).
Different from routes 1 to 3: south-east, on Warren Road and College Road (confirmed), which no other route drives.
Shared: the way out as route 1; Dyas Road east and Hawthorn Road out of the Kingstanding Road lights, as route 1's
first challenge, which is the crossing there, while route 4 pulls up on Dyas Road before it and goes through the lights
without a challenge; Hawthorn Road back north-west, as route 1, which turns on to it from Warren Farm Road at the
crossing's lights, while route 4 comes through them ahead; and back into Dyas Road through the Kingstanding Road lights,
driven by route 1 with no challenge there. Mix: no mini-roundabout and no emerging right (routes 1 to 3 have them). The
map has no right turn from Dyas Road on to Kingstanding Road south (the planner finds none), so the route goes round by
Hawthorn Road. Map: `content/sources/pass2/birmingham-kingstanding/birmingham-kingstanding-route-4.png`.

**Evidence for routes 3 and 4 (20 December 2026).** The evidence file's sources (above) still stand: routepov's fifteen
traces confirm Kingstanding Road, Warren Farm Road, College Road and Birdbrook Road, and the route list names Old Oscott
Hill, Shady Lane, Oscott School Lane, Kings Road, Warren Road and Hawthorn Road. fskdriving.co.uk has no Kingstanding
page (FSK teaches in Greater Manchester). YouTube test-route videos: not searched this pass.

**Checker** (20 December 2026): `birmingham-kingstanding-3` passes (3.3 km, 98% on confirmed or likely roads, 5 of 8 at
known junctions); `birmingham-kingstanding-4` passes (3.1 km, 98%, 3 of 8).
