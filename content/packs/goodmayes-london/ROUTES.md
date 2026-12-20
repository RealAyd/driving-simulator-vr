# Goodmayes (London) decision routes

One "Decisions only" practice route (route 1; route 2 later, by the owner's rule) from the Goodmayes test centre,
Kildowan Road, Goodmayes, Ilford IG3 9UZ (DVSA's postcode; gov.uk could not be opened from this machine: *to recheck
on the gov.uk centre finder*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/goodmayes-london-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Alongside the free drive.** The app already has Goodmayes as a bundled free-drive and mock-test place
(`content/locations/goodmayes.json`). This route has its own scene (`goodmayes-london-route-1`) and id
(`goodmayes-london-1`); nothing of the free drive is changed.

**Start and finish.** OpenStreetMap has the centre's way in off Kildowan Road (way 1149812223, no name; named "Driving
Test Centre" in our copy so the planner can turn into it, the owner's rule). Every listed route leaves and returns by
Kildowan Road, so this one starts on that way, facing Kildowan Road, and ends back on it. *To confirm: where tests
start and finish within the site.*

**Evidence.** One undated nine-route list (drivingtesttips.biz) names every road and junction; the other free pages
are templates or a general guide naming no roads, so nothing is confirmed. 50 likely roads, 6 likely junctions.

## High Road and Felbrigge Road (scene `goodmayes-london-route-1`, 2.3 km)

Out of the test centre, right on to Kildowan Road, left at its end on to Goodmayes Road, left at the High Road lights,
along High Road over the pedestrian crossing by Goodmayes Avenue, left at the Seven Kings lights into Seven Kings Road,
left into Felbrigge Road, pulling up and moving off there, left at its end on to Granton Road, right into Kildowan Road
and right back into the test centre (list route 1's start and end).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: right on to Kildowan Road | A white car coming along Kildowan Road from the right | Look right, signal right, give way; look right and left, go |
| 2 | Traffic lights and pedestrian crossing, left turn: Goodmayes Road on to High Road | Red; a pedestrian on the crossing | Mirrors, signal left, slow down, wait at the line; check, go on green |
| 3 | Pedestrian crossing at the traffic lights: High Road by Goodmayes Avenue, ahead | Red; a pedestrian crossing | Interior mirror, stop; interior mirror, go on green |
| 4 | Traffic lights, left turn: High Road into Seven Kings Road | Green; no one crossing | Mirrors, signal left, look left, **turn without stopping** (waiting is the fault) |
| 5 | Pull up on Felbrigge Road | A cyclist behind | Mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Every mirror and blind spot, wait; again, go |
| 7 | Emerging, turn left: Felbrigge Road on to Granton Road | A red car coming up Granton Road from the right | Look right, signal left, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Kildowan Road into the test centre | A black car coming along Kildowan Road | Mirrors, signal, position; wait; look into the way in, go |

**Going is right** at 4 (green, no one crossing), and at the second decision of 1, 2, 3, 6, 7 and 8 once the way is
clear. Waiting is right at the first decision of 1, 2, 3, 6, 7 and 8.

**The mix** (rule 4): traffic lights (2, 4), pedestrian crossings (2, 3), emerging left (7) and right (1), a right turn
across oncoming traffic (8) and the pull-up and move-off pair (5, 6). **No roundabout or mini-roundabout**: there is
none on this loop (the High Road at Seven Kings is a signal gyratory); the Goodmayes Lane mini-roundabout and the Green
Lane lights south of the centre are for route 2.

**Pull-up.** Felbrigge Road has cars parked along the side the car pulls in to; the stop is in a 46 m gap between two
of them, and `tools/centres/pull_up_junctions.mjs` finds no side road on the left before it.

## Checker

`node tools/centres/check_route.mjs goodmayes-london-1`: 2.3 km; **95%** on likely roads (High Road 981 m,
Felbrigge Road 608 m, Goodmayes Road 275 m, Kildowan Road 170 m, Seven Kings Road 117 m); **5 of 8 at known
junctions** (1, 2, 4, 7, 8); spacing met (closest 304 m, the pull-up and move-off pair aside); the mix lacks the
roundabouts (above). All rules met.

## Drives

`ROUTES=goodmayes-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6 pass** (the authoring
rules; the planned way clear of parked cars; the right answers driven to a pass; with background traffic, patterns 4
and 14; with Skip ahead pressed whenever offered). The tuning it took is in `HOW_WE_BUILT_IT.md`.

## For route 2 (variety, ROUTE_TEMPLATE_RULES section 5)

Route 1 already tests: the way out (right, car from the right); the High Road lights from Goodmayes Road (red,
crossing, left); the High Road crossing by Goodmayes Avenue; the Seven Kings lights (green, left); Felbrigge Road
(pull-up, cyclist); Felbrigge Road on to Granton Road (left, car from the right); the way in (right, oncoming car).
Route 2 should go south: left out of the centre, Granton Road to Green Lane, the Green Lane lights and Goodmayes Lane
to the Breamore Road mini-roundabout, and back by Green Lane.
