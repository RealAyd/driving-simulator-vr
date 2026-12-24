# Carmarthen decision route

**Under 60%: 58% of this route is on traced roads** (the bar is 50%).

One "Decisions only" practice route (the build-all order, 23 December 2026, row 179) from the Carmarthen test centre,
Ty Myrddin, Crown Building, Old Station Road, Carmarthen, SA31 1LP (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/carmarthen-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 16 recorded traces (Old Station Road 16, Heol Llangynnwr 14, Coracle Way 8, Priory Street 7, Blue Street 6, Abbey Mead 5, Bronwydd Road 5, Church Street 5; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Priory Street and Bronwydd Road (scene `carmarthen-route-1`, 5.4 km)

Carmarthen, Priory Street and Bronwydd Road: eight challenges on a loop from the test centre on Old Station Road: left at the lights on to Carmarthen Bridge, a signal crossing on Priory Street, pulling up and moving off on Abbey Mead, left at the Abergwili Road roundabout, right on to Bronwydd Road, back through the roundabout, and a signal crossing on Spilman Street.
Departure 51.85597, -4.30227; return 51.85540, -4.30363.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Old Station Road on to Carmarthen Bridge (51.85517, -4.30423) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Priory Street (51.85911, -4.30089) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Abbey Mead (51.86297, -4.29408) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.86299, -4.29405) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, left: Tanerdy at the Abergwili Road roundabout (51.86573, -4.28994) | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Emerging right: Hafod Cwnin on to Bronwydd Road (51.86851, -4.28694) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Roundabout, ahead: Bronwydd Road at the Abergwili Road roundabout (51.86589, -4.28958) | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Pedestrian crossing (lights): Spilman Street (51.85649, -4.30425) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix.** Lights turning left (1), signal crossings (2, 8), the pull-up and move-off pair (3, 4), a large roundabout turning left (5) and again coming back (7), and emerging right (6). Not here: a right turn across traffic, emerging left, and a mini-roundabout as a challenge (the two on Priory Street are driven, but no road user there crosses the way of the car). 

### Checker

`node tools/centres/check_route.mjs carmarthen-1`: 5.4 km; **58%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/carmarthen/carmarthen-route-1.png`.
