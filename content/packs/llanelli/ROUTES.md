# Llanelli decision route

**Under 60%: 54% of this route is on traced roads** (the bar is 50%).

One "Decisions only" practice route (the build-all order, 23 December 2026, row 156) from the Llanelli test centre,
Toft Place, Llanerch, Llanelli, SA15 3SB (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/llanelli-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 30 recorded traces (Corporation Avenue 24, Toft Place 21, Trostre Roundabout 21, West End 19, Farmers Row 18, Old Castle Road 18, Pembrey Road 18, Traeth Ffordd 18; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Corporation Avenue and Pembrey Road (scene `llanelli-route-1`, 5.1 km)

Llanelli, Corporation Avenue and Pembrey Road: eight challenges on a loop from the test centre on Toft Place: left on to Corporation Avenue, left at the Heol Goffa mini-roundabout, pulling up and moving off, right into Toft Place across oncoming traffic, right at the lights on to Hall Street, a signal crossing on Pembrey Road, and left at the lights on to Thomas Street.
Departure 51.68596, -4.15553; return 51.68595, -4.15568.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Toft Place on to Corporation Avenue (51.68589, -4.15487) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Mini-roundabout, left: Heol Nant y Felin at the Heol Goffa mini-roundabout (51.68855, -4.14998) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Pull up on Corporation Avenue (51.68964, -4.15109) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.68961, -4.15111) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Corporation Avenue into Toft Place (51.68609, -4.15454) | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Traffic lights, right: Gelli Onn on to Hall Street (51.68400, -4.16235) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 7 | Pedestrian crossing (lights): Pembrey Road (51.68451, -4.16837) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Traffic lights, left: Gelli Onn on to Thomas Street (51.68436, -4.16122) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix.** Emerging left (1), a mini-roundabout (2), the pull-up and move-off pair (3, 4), a right turn across traffic (5), traffic lights turning right and left (6, 8) and a signal crossing (7). Not here: a large roundabout as a challenge. The way goes right round Sandy Roundabout to turn back, which would be an odd thing to ask. Also not here: emerging right. 

### Checker

`node tools/centres/check_route.mjs llanelli-1`: 5.1 km; **54%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/llanelli/llanelli-route-1.png`.
