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
