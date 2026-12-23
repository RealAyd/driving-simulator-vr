# Ashford (Kent) decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 153) from the Ashford (Kent) test centre,
International House, Dover Place, Ashford, TN23 1HU (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/ashford-kent-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 10 recorded traces (Magazine Road 10, Station Approach 10, Station Road 10, Wellesley Road 10, Avenue Jacques Faucheux 9, Canterbury Road 9, Chart Road 9, Hythe Road 9; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. **gov.uk still to update:** it gives this address but still says the centre is moving to a new one. An MSA GB notice of 15 November 2025 gave International House as the new site from 17 November 2025; traces recorded before then would start from Tannery Lane.

## Magazine Road and Chart Road (scene `ashford-kent-route-1`, 5.2 km)

Ashford, Magazine Road and Chart Road: eight challenges on a loop from the test centre by the station: right at the lights on to Station Road, a signal crossing, pulling up and moving off on Canterbury Road, the Magazine Road roundabout, left at the Chart Road lights, right into Albert Road across oncoming traffic, and right on to Canterbury Road.
Departure 51.14433, 0.87591; return 51.14441, 0.87571.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Station Approach on to Station Road (51.14461, 0.87440) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Wellesley Road (51.14888, 0.87573) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Canterbury Road (51.15359, 0.87393) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.15362, 0.87394) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, ahead: Magazine Road at the Chart Road roundabout (51.15187, 0.86731) | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Traffic lights, left: Chart Road on to Maidstone Road (51.15280, 0.86323) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Right turn across oncoming traffic: Magazine Road into Albert Road (51.15299, 0.86900) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Emerging right: Albert Road on to Canterbury Road (51.15165, 0.87351) | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix.** Traffic lights turning right and left (1, 6), a signal crossing (2), the pull-up and move-off pair (3, 4), a large roundabout (5), a right turn across traffic (7) and emerging right (8). Not here: emerging left, and a mini-roundabout as a challenge (the one on the map by the station has no loop through it). The way crosses the Chart Road roundabout twice, going out and coming back.

### Checker

`node tools/centres/check_route.mjs ashford-kent-1`: 5.2 km; **73%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/ashford-kent/ashford-kent-route-1.png`.
