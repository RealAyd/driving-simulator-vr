# Oswestry decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 187) from the Oswestry test centre,
Mile Oak Industrial Estate, Maesbury Road, Oswestry, SY10 8GA (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/oswestry-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 26 recorded traces (Maesbury Road 26, Salop Road 19, Shrewsbury Road 16, Whittington Road 16, Mile End Roundabout 15, Weston Road 14, Gobowen Road 13, Morda Road 12; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Maesbury Road and Salop Road (scene `oswestry-route-1`, 3.9 km)

Oswestry, Maesbury Road and Salop Road: eight challenges on a loop from the test centre on Maesbury Road: pulling up and moving off, right on to Shrewsbury Road, a signal crossing, right out of Roft Street, right at the Leg Street mini-roundabout, a pedestrian stepping out on Salop Road, and right into Maesbury Road across oncoming traffic.
Departure 52.84504, -3.04053; return 52.85230, -3.04656.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Maesbury Road (52.84919, -3.04312) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off (52.84921, -3.04315) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Emerging right: Maesbury Road on to Shrewsbury Road (52.85292, -3.04672) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pedestrian crossing (lights): Shrewsbury Road (52.85257, -3.04576) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Right turn across oncoming traffic: Roft Street into Smithfield Road (52.85721, -3.05415) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Mini-roundabout, right: English Walls at the Leg Street mini-roundabout (52.85910, -3.05337) | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Pedestrian stepping out: Salop Road (52.85638, -3.05030) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Shrewsbury Road into Maesbury Road (52.85310, -3.04682) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** The pull-up and move-off pair (1, 2), emerging right (3, 5), a signal crossing (4), a mini-roundabout (6), a pedestrian stepping out (7) and a right turn across traffic (8). Not here: traffic lights and a large roundabout as challenges (the Mile End Roundabout on the A5 is on the traces, but no loop through it fits with the town), and emerging left. 

### Checker

`node tools/centres/check_route.mjs oswestry-1`: 3.9 km; **86%** on traced roads; 3 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/oswestry/oswestry-route-1.png`.
