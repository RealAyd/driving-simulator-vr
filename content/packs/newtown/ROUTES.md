# Newtown decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 185) from the Newtown test centre,
Ladywell House, Newtown, SY16 1JB (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/newtown-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 17 recorded traces (New Road 16, Pool Road 15, Canal Road 12, Back Lane 11, Lower Canal Road 11, Park Street 11, Severn Place 11, Commercial Street 10; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Canal Road and Pool Road (scene `newtown-route-1`, 4.4 km)

Newtown, Canal Road and Pool Road: eight challenges on a loop from the test centre by Park Street: right on to New Church Street, the lights on New Road, a zebra crossing, right into Chapel Street across oncoming traffic, pulling up and moving off on Canal Road, a pedestrian stepping out, and right at the lights on to Pool Road.
Departure 52.51334, -3.31636; return 52.51339, -3.31630.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Park Street on to New Church Street (52.51392, -3.31572) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, ahead: New Road at Pool Road (52.51387, -3.31189) | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 3 | Zebra crossing: Canal Road (52.51687, -3.31137) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Right turn across oncoming traffic: Frankwell Street into Chapel Street (52.51773, -3.31599) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Pull up on Canal Road (52.51870, -3.30537) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off (52.51872, -3.30535) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Canal Road (52.51954, -3.30440) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, right: Cambrian Way on to Pool Road (52.51429, -3.30913) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix.** Emerging right (1), traffic lights ahead and turning right (2, 8), a zebra crossing (3), a right turn across traffic (4), the pull-up and move-off pair (5, 6) and a pedestrian stepping out (7). Not here: a roundabout or a mini-roundabout (none on the way) and emerging left. 

**Not Butterfly Lane.** Its Ladywell Lane end is closed (OpenStreetMap: noexit, and a wall across it), so the way out and back keeps to New Church Street and its lights on New Road.

### Checker

`node tools/centres/check_route.mjs newtown-1`: 4.4 km; **79%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/newtown/newtown-route-1.png`.
