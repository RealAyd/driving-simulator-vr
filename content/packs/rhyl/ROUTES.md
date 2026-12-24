# Rhyl decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 160) from the Rhyl test centre,
Victoria Road, Rhyl, LL18 2EL (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/rhyl-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Grange Road 15, Vale Road 15, Victoria Road 15, Dyserth Road 14, Trellewelyn Road 14, Brighton Road 13, Cefndy Road 13, Ffordd Las 13; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Vale Road and Trellewelyn Road (scene `rhyl-route-1`, 4.6 km)

Rhyl, Vale Road and Trellewelyn Road: eight challenges on a loop from the test centre on Victoria Road: right on to Ffordd Las, right at the lights on to Vale Road, a signal crossing, pulling up and moving off on Trellewelyn Road, a zebra crossing, right on to Rhuddlan Road, and right into Victoria Road across oncoming traffic.
Departure 53.31476, -3.48537; return 53.31447, -3.48582.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Victoria Road on to Ffordd Las (53.31398, -3.48652) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Marsh Road on to Vale Road (53.31803, -3.48640) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Pedestrian crossing (lights): Vale Road (53.31635, -3.47961) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pull up on Trellewelyn Road (53.31479, -3.47242) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off (53.31480, -3.47237) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Zebra crossing: Trellewelyn Road (53.31490, -3.46986) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Emerging right: Trellewelyn Road on to Rhuddlan Road (53.31460, -3.47395) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Ffordd Las into Victoria Road (53.31382, -3.48648) | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Emerging right (1, 7), traffic lights turning right (2), a signal crossing (3), the pull-up and move-off pair (4, 5), a zebra crossing (6) and a right turn across traffic (8). Not here: a roundabout as a challenge (the one in reach is at the end of Trellewelyn Road, where the way would come back out as it went in, which the planner does not do; it turns through Pendre Avenue, Hen Afon Road and Foel View Road instead), a mini-roundabout (none on the map in reach) and emerging left. 

### Checker

`node tools/centres/check_route.mjs rhyl-1`: 4.6 km; **74%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/rhyl/rhyl-route-1.png`.
