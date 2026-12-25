# Ayr decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 180) from the Ayr test centre,
40 Boundary Road, Heathfield Industrial Estate, Ayr, KA8 9DJ (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/ayr-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Boundary Road 15, Forbes Drive 15, Heathfield Road 15, Prestwick Road 15, East Road 14, Hunter's Avenue 14, Whitletts Road 14, Northfield Avenue 12; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Heathfield Road and Prestwick Road (scene `ayr-route-1`, 4.0 km)

Ayr, Heathfield Road and Prestwick Road: eight challenges on a loop from the test centre on Boundary Road: right on to Heathfield Road, a signal crossing, right into Woodfield Avenue across oncoming traffic, the lights at Prestwick Road, pulling up and moving off, the Heathfield roundabout, and right into Boundary Road.
Departure 55.48148, -4.60259; return 55.48004, -4.60364.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Boundary Road on to Heathfield Road (55.47944, -4.60404) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Heathfield Road (55.48182, -4.61248) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Right turn across oncoming traffic: Prestwick Road into Woodfield Avenue (55.48203, -4.61899) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Traffic lights, ahead: Marchfield Road at Heathfield Road (55.48332, -4.61841) | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pull up on Heathfield Road (55.48120, -4.61049) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off (55.48119, -4.61045) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Roundabout, left (first exit): Heathfield Road at the Heathfield roundabout (55.47829, -4.59949) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Heathfield Road into Boundary Road (55.47934, -4.60404) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Emerging right (1), a signal crossing (2), right turns across traffic (3, 8), traffic lights ahead (4), the pull-up and move-off pair (5, 6) and a large roundabout (7). Not here: a mini-roundabout (none on the way) and emerging left. The way goes round Liberator Roundabout to turn back, so it passes the Heathfield roundabout twice.

### Checker

`node tools/centres/check_route.mjs ayr-1`: 4.0 km; **81%** on traced roads; 3 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/ayr/ayr-route-1.png`.
