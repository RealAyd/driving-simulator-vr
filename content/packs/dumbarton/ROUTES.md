# Dumbarton decision route

**Under 60%: 59% of this route is on traced roads** (the bar is 50%).

One "Decisions only" practice route (the build-all order, 23 December 2026, row 184) from the Dumbarton test centre,
Strathleven House Suite A4, Vale of Leven Industrial Estate, Dumbarton, G82 3PD (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/dumbarton-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 15 recorded traces (Main Street 14, Stirling Road 14, Bridge Street 13, Renton Road 11, Lomond Gate 10, Glasgow Road 9, Luss Road 9, Turnbull Crescent 9; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Stirling Road and Main Street (scene `dumbarton-route-1`, 4.4 km)

Dumbarton, Stirling Road and Main Street: eight challenges on a loop from the test centre on the Vale of Leven Industrial Estate: pulling up and moving off on Strathleven Drive, a pedestrian stepping out on Main Street, right into Croft Street across oncoming traffic, left out of Campbell Street, right on to the A813, a signal crossing on Stirling Road, and the Stirling Road roundabout.
Departure 55.97036, -4.57023; return 55.97403, -4.56896.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Strathleven Drive (55.97363, -4.56877) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off (55.97360, -4.56876) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Main Street (55.97661, -4.56965) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Right turn across oncoming traffic: Main Street into Croft Street (55.98078, -4.57319) | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging left: Campbell Street on to Main Street (55.98214, -4.57300) | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Emerging right: Main Street on to the A813 (55.98374, -4.57231) | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian crossing (lights): Stirling Road (55.97837, -4.56825) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Roundabout, right: Stirling Road at the Strathleven Park roundabout (55.97379, -4.56702) | A red car from the right | Mirrors, signal right; look right, give way; look right, go |

**The mix.** The pull-up and move-off pair (1, 2), a pedestrian stepping out (3), a right turn across traffic (4), emerging left and right (5, 6), a signal crossing (7) and a large roundabout (8). Not here: traffic lights at a junction and a mini-roundabout (none on the way). 

### Checker

`node tools/centres/check_route.mjs dumbarton-1`: 4.4 km; **59%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

After the last change, on 23 December 2026: the four drives (right answers alone, traffic patterns 4 and 14, Skip ahead), each challenge on its own, and the pull-up check all pass. **Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/dumbarton/dumbarton-route-1.png`.
