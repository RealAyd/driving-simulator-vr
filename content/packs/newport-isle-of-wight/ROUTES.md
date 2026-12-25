# Newport (Isle of Wight) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 145) from the Newport (Isle of Wight)
test centre, Innovation Centre, St Cross Business Park, Newport PO30 5WB (gov.uk's Find a driving test centre, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/newport-isle-of-wight-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 17 recorded traces (Dodnor Lane 17, Medina
Way 16, Monks Brook 16, Parkhurst Road 15, Daish Way 14, Carisbrooke Road 13, River Way 13, St Georges Way 13; the
page lists only these eight). Every road is *likely*, none *confirmed*. Two counts appear on the page: six traces are
shown, and the road counts are out of 17. fskdriving.co.uk could not be read from this machine (22 December 2026);
YouTube was not searched.

## Medina Way and River Way (scene `newport-isle-of-wight-route-1`, 3.2 km)

Out of the Innovation Centre's way in, right along Monks Brook, left down Dodnor Lane, over the small roundabout to
the Parkhurst Road lights, left down Medina Way (dual carriageway), off by the slip road to River Way, right along
River Way, left at the roundabout along Manners View and Daish Way, right at the mini-roundabout up Dodnor Lane, right
into Monks Brook and left into the centre. Departure 50.71293, -1.29595; return 50.71294, -1.29610 (the route ends in
the centre's way in).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Monks Brook on to Dodnor Lane (50.71186, -1.29677) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, left: Parkhurst Road on to Medina Way (50.70809, -1.29948) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Pedestrian stepping out: River Way, past the mini-roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pull up on River Way (50.70601, -1.29407) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off (50.70603, -1.29406) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Manners View (50.70924, -1.29429) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Mini-roundabout, right: Daish Way at the Dodnor Lane mini-roundabout (50.70956, -1.29827) | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Dodnor Lane into Monks Brook (50.71181, -1.29698) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging left (1), lights (2), a mini-roundabout (7), the pull-up and move-off pair (4, 5),
pedestrians stepping out (3, 6), a right turn across traffic (8). **Not here: a roundabout, emerging right and a
pedestrian crossing challenge.** Two small roundabouts are driven with no challenge (Dodnor Lane by the lights, and
River Way at Manners View): each is planned close to its splitter bollards, so the car's line is moved there. The room
there is tight: at the River Way roundabout's entry 0.02 m more or less leaves a wheel on the footway or a bollard
touched, so rerun the six drives after any change to the scene or the lane planner. No crossing is on the route.

Speed limits in the scene: 30 mph, except Parkhurst Road (40 mph) and Medina Way (70 mph on the map as far as the slip
road's approach, then 40).

### Map fixes (`osm-patches.json`)

The service road off Monks Brook to the Innovation Centre is named "Driving Test Centre", so the car can start and
finish there. The 28 m slip road off Medina Way to River Way, and the slip road left from Parkhurst Road to Medina Way (ways 1066131119 and 888274668), have no name on the map; the planner does not turn on to
an unnamed road under 40 m, so each is named: the first as the road it leaves, the second as the road it joins.

### Checker

`node tools/centres/check_route.mjs newport-isle-of-wight-1`: 3.2 km; **78%** on likely roads; 4 of 8 at known
junctions; the review checks pass. 3 and 4 are 174 m apart (below).

### Drive

`ROUTES=newport-isle-of-wight-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **5 of
6 when built, unlisted then** (see the release check below). With Skip ahead the car stands 90 s on Manners View (the test allows 47 s), held by a background car
that backs out of its way between parked cars. An earlier version with the pull-up instruction 3 m sooner drove 6 of 6
but had two challenges just under 300 m apart. The two small roundabouts leave almost no room either, so small changes
tip it. To list it: a way to keep traffic off Manners View from the move-off to the mini-roundabout, or a planner that
rounds small roundabouts clear of the splitter bollards. The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/newport-isle-of-wight/newport-isle-of-wight-route-1.png`.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: background traffic is kept off Bishops Way's end on Manners View (a car passed 0.16 m from the learner's). Skip ahead, which failed when the route was built, passes. **Listed.**

### After the review, 25 December 2026

Challenge 3 was the River Way mini-roundabout, with a car from the right that had to go straight on under the Medina Way bridge, through its walls. There is no other way in or out for a car the learner must give way to. The car still turns right there; the question is now someone stepping out on River Way after it. Its words come 174 m before those for pulling up (4), not 300: there is no more room between the mini-roundabout and that place.

At the Parkhurst Road lights (2) the car turned left from a lane marked ahead only. It now takes the slip road for left turns, and waits at its lights.
