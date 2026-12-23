# Kendal (Oxenholme Road) decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 178) from the Kendal (Oxenholme Road) test centre,
Lake District National Park Authority, Murley Moss, Oxenholme Road, Kendal, LA9 7RL (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/kendal-oxenholme-road-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Burton Road 15, Oxenholme Road 15, Lound Road 14, Sandes Avenue 14, Parkside Road 13, Castle Green Lane 12, New Road 12, Sedbergh Road 12; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Burton Road and Oxenholme Road (scene `kendal-oxenholme-road-route-1`, 4.2 km)

Kendal, Burton Road and Oxenholme Road: eight challenges on a loop from the test centre on Oxenholme Road: right at the lights on to Burton Road, a zebra crossing, pulling up and moving off on Burton Road, the mini-roundabout on Oxenholme Road, right into Hayclose Crescent across oncoming traffic, left back on to Hayclose Road, and right on to Oxenholme Road.
Departure 54.31182, -2.73429; return 54.31110, -2.73305.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Oxenholme Road on to Burton Road (54.31234, -2.73570) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Zebra crossing: Burton Road (54.31522, -2.73930) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Burton Road (54.31585, -2.74021) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (54.31583, -2.74018) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Mini-roundabout, ahead: Oxenholme Road at the Whinlatter Drive mini-roundabout (54.30952, -2.72978) | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Right turn across oncoming traffic: Hayclose Road into Hayclose Crescent (54.30771, -2.72546) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Emerging left: Hayclose Crescent on to Hayclose Road (54.30976, -2.72601) | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Emerging right: Hayclose Road on to Oxenholme Road (54.30625, -2.72482) | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix.** Traffic lights turning right (1), a zebra crossing (2), the pull-up and move-off pair (3, 4), a mini-roundabout (5), a right turn across traffic (6), and emerging left and right (7, 8). Not here: a large roundabout as a challenge. The way goes right round the one on Burton Road to turn back, which would be an odd thing to ask. Seven of the eight listed roads are on the map near the centre; Sandes Avenue is further out than the map kept for this check.

### Checker

`node tools/centres/check_route.mjs kendal-oxenholme-road-1`: 4.2 km; **74%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/kendal-oxenholme-road/kendal-oxenholme-road-route-1.png`.
