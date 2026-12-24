# Barrow In Furness decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 186) from the Barrow In Furness test centre,
Trinity Enterprise Centre, Unit 11 Ironworks Road, Barrow-In-Furness, LA14 2PN (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/barrow-in-furness-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 10 recorded traces (Ironworks Road 10, Walney Road 10, Abbey Road 8, Hindpool Road 7, North Road 7, Park Road 7, Devonshire Road 4, Duke Street 4; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Abbey Road and Walney Road (scene `barrow-in-furness-route-1`, 5.0 km)

Barrow In Furness, Abbey Road and Walney Road: eight challenges on a loop from the test centre on Ironworks Road: left at the lights on to Walney Road, right into Wilkie Road across oncoming traffic, the Schneider Road roundabout, pulling up and moving off on Devonshire Road, right at the lights on to Abbey Road, a signal crossing, and a zebra crossing at Ramsden Square.
Departure 54.11837, -3.24104; return 54.11726, -3.24138.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Ironworks Road on to Walney Road (54.11962, -3.23846) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Right turn across oncoming traffic: Walney Road into Wilkie Road (54.12340, -3.23824) | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Roundabout, ahead: Devonshire Road at the Schneider Road roundabout (54.12454, -3.23007) | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Devonshire Road (54.12615, -3.22726) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off (54.12616, -3.22722) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights, right: Cheltenham Street on to Abbey Road (54.12117, -3.22007) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 7 | Pedestrian crossing (lights): Abbey Road (54.11879, -3.22285) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Zebra crossing: Abbey Road (54.11432, -3.23093) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix.** Traffic lights turning left and right (1, 6), a right turn across traffic (2), a large roundabout (3), the pull-up and move-off pair (4, 5), a signal crossing (7) and a zebra crossing (8). Not here: a mini-roundabout (none on the way) and emerging left or right (the turns between main roads here are at lights or roundabouts). 

### Checker

`node tools/centres/check_route.mjs barrow-in-furness-1`: 5.0 km; **72%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/barrow-in-furness/barrow-in-furness-route-1.png`.
