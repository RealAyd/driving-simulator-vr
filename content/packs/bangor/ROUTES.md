# Bangor decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 157) from the Bangor test centre,
Llandegai Industrial Estate, Llandygai, Bangor, LL57 4YH (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/bangor-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 19 recorded traces (Ffordd Llandegai 18, Lon Glan Mor / Beach Road 15, High Street 13, Garth Road 12, Ffordd Deiniol 11, Ffordd Hendrewen 11, Ffordd Caernarfon 10, Lôn Glan Môr 10; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Ffordd Llandegai and Lôn Glan Môr (scene `bangor-route-1`, 5.1 km)

Bangor, Ffordd Llandegai and Lôn Glan Môr: eight challenges on a loop from the test centre on Llandygai Industrial Estate: left at the roundabout on to Ffordd Llandegai, pulling up and moving off by the shore road, right into Fairview Road across oncoming traffic, right on to Lôn Glan Môr, left on to High Street, a pedestrian stepping out, and right at the roundabout back to the estate.
Departure 53.21736, -4.11005; return 53.21838, -4.10537.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, left: the estate road at the estate roundabout (53.21904, -4.10528) | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pull up on Lon Glan Mor (53.23126, -4.11552) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off (53.23128, -4.11555) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Right turn across oncoming traffic: Stryd Ambrose into Fairview Road (53.23101, -4.11923) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging right: Orme Road on to Lôn Glan Môr (53.23305, -4.11953) | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Emerging left: Strand Street on to High Street (53.23044, -4.11712) | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Lon Glan Mor (53.23092, -4.11294) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, right: Ffordd Llandegai at the estate roundabout (53.21927, -4.10514) | A black car from the right | Mirrors, signal right; look right, give way; look right, go |

**The mix.** A large roundabout turning left and right (1, 8), the pull-up and move-off pair (2, 3), a right turn across traffic (4), emerging right and left (5, 6) and a pedestrian stepping out (7). Not here: traffic lights, a mini-roundabout and a pedestrian crossing as a challenge. The one crossing on the way, on Lôn Glan Môr, is too soon after the turn out of Orme Road; the lights and the mini-roundabout are further into the town, and the centre is already 2 km out. The way passes the estate roundabout going out and coming back.

### Checker

`node tools/centres/check_route.mjs bangor-1`: 5.1 km; **64%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/bangor/bangor-route-1.png`.
