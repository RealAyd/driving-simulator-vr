# Haddington decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 182) from the Haddington test centre,
Herdmanflatt, Haddington, EH41 3NG (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/haddington-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Haldane Avenue 15, Herdmanflat 15, Dunbar Road 14, Court Street 13, Florabank Road 13, Hospital Road 13, Aberlady Road 11, Glebe Terrace 11; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Court Street and Dunbar Road (scene `haddington-route-1`, 4.9 km)

Haddington, Court Street and Dunbar Road: eight challenges on a loop from the test centre by Herdmanflat: right on to Hope Park, pulling up and moving off on Aberlady Road, a zebra crossing on Hospital Road, right into Beechwood Road across oncoming traffic, a signal crossing on Court Street, left at the lights on to Dunbar Road, and left at the A199 roundabout.
Departure 55.96005, -2.78382; return 55.96016, -2.78260.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Lydgait on to Hope Park (55.95742, -2.78479) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Aberlady Road (55.96012, -2.78856) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off (55.96014, -2.78859) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Zebra crossing: Hospital Road (55.95758, -2.79599) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Right turn across oncoming traffic: Hopetoun Drive into Beechwood Road (55.95675, -2.78757) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian crossing (lights): Court Street (55.95557, -2.78031) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Traffic lights, left: Market Street on to Dunbar Road (55.95600, -2.77526) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Roundabout, left: Dunbar Road at the A199 roundabout (55.96186, -2.77285) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |

**The mix.** Emerging right (1), the pull-up and move-off pair (2, 3), a zebra crossing (4), a right turn across traffic (5), a signal crossing (6), traffic lights turning left (7) and a large roundabout (8). Not here: a mini-roundabout (none on the way) and emerging left. 

### Checker

`node tools/centres/check_route.mjs haddington-1`: 4.9 km; **61%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/haddington/haddington-route-1.png`.
