# Hinckley decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 154) from the Hinckley test centre,
33 Brookside, Hinckley, LE10 2TG (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/hinckley-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Brookside 15, Rugby Road 15, Burbage Road 10, Coventry Road 8, Hinckley Road 8, Leicester Road 8, Watling Street 7, Mansion Street 6; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Rugby Road and Sketchley Road (scene `hinckley-route-1`, 5.1 km)

Hinckley, Rugby Road and Sketchley Road: eight challenges on a loop from the test centre on Brookside: right at the lights on to Rugby Road, a signal crossing, left at the Sketchley Road mini-roundabout, right into Pyeharps Road across oncoming traffic, right on to Coventry Road, pulling up and moving off on Rugby Road, and right at the lights back into Brookside.
Departure 52.53368, -1.37009; return 52.53402, -1.36926.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Brookside on to Rugby Road (52.53260, -1.37299) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Rugby Road (52.53376, -1.37443) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Mini-roundabout, left: Rugby Road at the Sketchley Road mini-roundabout (52.52595, -1.36865) | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Right turn across oncoming traffic: Sketchley Road into Pyeharps Road (52.52642, -1.36195) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging right: Pyeharps Road on to Coventry Road (52.52398, -1.36056) | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pull up on Rugby Road (52.52435, -1.36697) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off (52.52437, -1.36700) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Traffic lights, right: Rugby Road on to Brookside (52.53243, -1.37318) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix.** Traffic lights turning right (1, 8), a signal crossing (2), a mini-roundabout (3), a right turn across traffic (4), emerging right (5), and the pull-up and move-off pair (6, 7). Not here: a large roundabout as a challenge (the Brookside gyratory on Rugby Road is driven, but the map has it as one-way streets with signal crossings) and emerging left. 

### Checker

`node tools/centres/check_route.mjs hinckley-1`: 5.1 km; **73%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/hinckley/hinckley-route-1.png`.
