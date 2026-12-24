# Hereford decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 158) from the Hereford test centre,
Driving Test Centre Hereford, 1, Faraday Rd Westfield Trading Estate, Hereford, HR4 9NS (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/hereford-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 25 recorded traces (Faraday Road 25, Grandstand Road 25, Roman Road 20, Aylestone Hill 18, Blue School Street 17, Commercial Road 17, Newmarket Street 16, Newtown Road 16; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Grandstand Road and Roman Road (scene `hereford-route-1`, 5.6 km)

Hereford, Grandstand Road and Roman Road: eight challenges on a loop from the test centre on Faraday Road: right on to Grandstand Road, pulling up and moving off, right on to Holmer Road, left at the Roman Road roundabout, a signal crossing on Roman Road, the Yazor Road mini-roundabout, and right into Faraday Road across oncoming traffic.
Departure 52.06610, -2.72844; return 52.06614, -2.72785.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Faraday Road on to Grandstand Road (52.06709, -2.72895) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Grandstand Road (52.06568, -2.72348) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off (52.06566, -2.72346) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Perseverance Road on to Holmer Road (52.06889, -2.72188) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Roundabout, left: Holmer Road at the Roman Road roundabout (52.07493, -2.72215) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pedestrian crossing (lights): Roman Road (52.07579, -2.73029) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Mini-roundabout, ahead: Grandstand Road at the Yazor Road mini-roundabout (52.06765, -2.73376) | A red car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Grandstand Road into Faraday Road (52.06719, -2.72903) | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Emerging right (1, 4), the pull-up and move-off pair (2, 3), a large roundabout (5), a signal crossing (6), a mini-roundabout (7) and a right turn across traffic (8). Not here: emerging left, and traffic lights as a challenge (the lights on Roman Road are straight after the crossing). 

### Checker

`node tools/centres/check_route.mjs hereford-1`: 5.6 km; **68%** on traced roads; 4 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/hereford/hereford-route-1.png`.
