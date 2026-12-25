# Skegness decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 181) from the Skegness test centre,
MKM Stadium, Skegness Town Football Club, Wainfleet Road, Skegness, PE25 2EL (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/skegness-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 29 recorded traces (Wainfleet Road 29, Lincoln Road 27, Queens Road 26, Roman Bank 24, Heath Road 19, Beacon Way 16, Burgh Old Road 16, Burgh Road 14; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Roman Bank and Burgh Road (scene `skegness-route-1`, 4.5 km)

Skegness, Roman Bank and Burgh Road: eight challenges on a loop from the test centre off Wainfleet Road: left on to Wainfleet Road, a signal crossing, a zebra crossing on Berry Way, left at the lights on to Burgh Road, pulling up and moving off, left on to Lincoln Road, and right into Grantham Drive across oncoming traffic.
Departure 53.14483, 0.32329; return 53.14496, 0.32327.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Queens Road on to Wainfleet Road (53.14432, 0.32322) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Wainfleet Road (53.14426, 0.33161) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Zebra crossing, left turn: Lincoln Road on to Roman Bank (53.14455, 0.33627) | A pedestrian on the crossing | Mirrors, signal left; wait; look both ways, go |
| 4 | Traffic lights, left: Roman Bank on to Burgh Road (53.14936, 0.33952) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Pull up on Burgh Road (53.15105, 0.33540) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off (53.15107, 0.33536) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging left: Lyndhurst Avenue on to Lincoln Road (53.14968, 0.32452) | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Lincoln Road into Grantham Drive (53.14666, 0.33216) | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Emerging left (1, 7), a signal crossing (2), a zebra crossing (3), traffic lights turning left (4), the pull-up and move-off pair (5, 6) and a right turn across traffic (8). Not here: a roundabout or a mini-roundabout (none on the way), and emerging right. 

### Checker

`node tools/centres/check_route.mjs skegness-1`: 4.5 km; **74%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/skegness/skegness-route-1.png`.
