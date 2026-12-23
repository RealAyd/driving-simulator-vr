# Canterbury decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 159) from the Canterbury test centre,
25 New Dover Road, Canterbury, CT1 3AS (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/canterbury-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 30 recorded traces (New Dover Road 30, St. George's Place 25, Rhodaus Town 22, Pin Hill 20, Upper Bridge Street 20, Rheims Way 19, Broad Street 16, Military Road 16; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Castle Street and New Dover Road (scene `canterbury-route-1`, 4.0 km)

Canterbury, Castle Street and New Dover Road: eight challenges on a loop from the test centre on New Dover Road: the lights at St George's Place, a zebra crossing on Watling Street, left on to Pin Hill, the Rhodaus Town roundabout, a signal crossing, pulling up and moving off on New Dover Road, and a pedestrian stepping out.
Departure 51.27466, 1.08813; return 51.27387, 1.08916.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, ahead: New Dover Road at St. George's Place (51.27537, 1.08671) | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 2 | Zebra crossing: Watling Street (51.27605, 1.08032) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Emerging left: Castle Row on to Pin Hill (51.27497, 1.07566) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Roundabout, ahead: Rhodaus Town at the Rhodaus Town roundabout (51.27559, 1.08082) | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pedestrian crossing (lights): St. George's Place (51.27610, 1.08559) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Pull up on New Dover Road (51.27209, 1.09133) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off (51.27207, 1.09136) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Pedestrian stepping out: New Dover Road (51.27150, 1.09198) | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix.** Traffic lights ahead (1), a zebra crossing (2), emerging left (3), a large roundabout (4), a signal crossing (5), the pull-up and move-off pair (6, 7) and a pedestrian stepping out (8). Not here: a right turn across traffic (the loop round the ring road has none with a two-way road beyond it), emerging right, and a mini-roundabout as a challenge. The one at Marlowe Avenue is driven, but no road user there crosses the car's way. 

### Checker

`node tools/centres/check_route.mjs canterbury-1`: 4.0 km; **78%** on traced roads; 3 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/canterbury/canterbury-route-1.png`.
