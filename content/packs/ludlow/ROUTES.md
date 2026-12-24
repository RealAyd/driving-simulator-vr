# Ludlow decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 152) from the Ludlow test centre, Unit
1, The Business Quarter, Eco Park Road, Ludlow SY8 1FD (gov.uk's Find a driving test centre, read 22 December 2026).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/ludlow-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 10 recorded traces (Eco Park Road 10, Sheet
Road 10, Ludlow Bypass 7, Ludlow Road 7, Temeside 6, Bull Ring 5, Caynham Road 5, Corve Street 5; the page lists only
these eight). Every road is *likely*, none *confirmed*. Older route lists for this centre leave from an old site and
are not used (named in the evidence file). fskdriving.co.uk could not be read from this machine (22 December 2026);
YouTube was not searched.

## Sheet Road and Temeside (scene `ludlow-route-1`, 3.7 km)

Out of Eco Park Road, right along Sheet Road and over the A49 roundabout, left down Weeping Cross Lane, left along
Temeside, right on to Steventon Road, left along Foldgate Lane, right along Sheet Road, over the roundabout and left
into Eco Park Road. Departure 52.36640, -2.69241; return 52.36515, -2.69331 (Eco Park Road, 170 m short of the centre:
the planner's last junction is the turn into it, and it runs on 80 m).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Eco Park Road on to Sheet Road (52.36450, -2.69329) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Zebra crossing: Sheet Road (52.36482, -2.69653) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Sheet Road (52.36565, -2.70348) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (52.36567, -2.70352) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Temeside (52.36468, -2.70814) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Temeside on to Steventon Road (52.36303, -2.70260) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Foldgate Lane (52.36210, -2.70007) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, ahead: Sheet Road at the Ludlow Bypass roundabout (52.36471, -2.69502) | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |

**The mix**: emerging right (1, 6), a zebra (2), the pull-up and move-off pair (3, 4), pedestrians stepping out (5,
7), a roundabout (8). **Not here: lights, a mini-roundabout, emerging left and a right turn across traffic as
challenges.** The nearest lights are at Old Street and Ludford Bridge, 800 m further into the town. The Foldgate Lane
mini-roundabout is driven with no challenge (it is 150 m from the roundabout).

Priority at the end of Weeping Cross Lane is not clear from the map, so the left turn there is not a challenge. That
Temeside gives way at Steventon Road (6) is our reading of the map, not confirmed.

### Checker

`node tools/centres/check_route.mjs ludlow-1`: 3.7 km; **66%** on likely roads; 3 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=ludlow-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/ludlow/ludlow-route-1.png`.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: traffic is held clear of the cyclist's way on Sheet Road, and off the bends at Weeping Cross Lane, Steventon Road and Foldgate Lane.
