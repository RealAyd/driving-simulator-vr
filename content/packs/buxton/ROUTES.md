# Buxton decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 155) from the Buxton test centre,
The Dairy, 7 Green Lane, Buxton, SK17 9DS (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/buxton-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 16 recorded traces (Green Lane 16, London Road 14, Ashbourne Road 12, Bakewell Road 10, Macclesfield Road 10, West Road 10, Burlow Road 8, Duke's Drive 8; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## London Road and Duke's Drive (scene `buxton-route-1`, 4.9 km)

Buxton, London Road and Duke's Drive: eight challenges on a loop from the test centre on Green Lane: right into Robertson Road across oncoming traffic, left at the lights on to West Road, right on to High Street, a signal crossing, pulling up and moving off on London Road, left on to the A6, and left at the lights back on to Green Lane.
Departure 53.25292, -1.91509; return 53.25269, -1.91529.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Green Lane into Robertson Road (53.25053, -1.91727) | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Traffic lights, left: Green Lane on to West Road (53.25320, -1.91486) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Emerging right: Bath Road on to High Street (53.25415, -1.91547) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pedestrian crossing (lights): London Road (53.25180, -1.91197) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Pull up on London Road (53.24846, -1.90982) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off (53.24843, -1.90979) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging left: Duke's Drive on to the A6 (53.25348, -1.90424) | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, left: Dale Road on to Green Lane (53.25335, -1.91451) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix.** A right turn across traffic (1), traffic lights turning left (2, 8), emerging right and left (3, 7), a signal crossing (4) and the pull-up and move-off pair (5, 6). Not here: a roundabout as a challenge. The one where Duke's Drive meets the A6 and Dale Road is driven, but it comes 20 m after the give way line of challenge 7, too soon for its own. Also not here: a mini-roundabout (the one on the traces' Bakewell Road needs a way out and back). 

### Checker

`node tools/centres/check_route.mjs buxton-1`: 4.9 km; **66%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/buxton/buxton-route-1.png`.
