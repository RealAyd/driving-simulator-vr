# Grimsby Coldwater decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 110) from the Grimsby Coldwater test centre,
Estate Road 1, South Humberside Trading Estate, Pyewipe, Grimsby DN31 2TB (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/grimsby-coldwater-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 39 recorded traces (Estate Road No 1 39, Moody Lane 29, West Coates Road 29, Great Coates Road 28, Westgate 25, Woad Lane 23, Bargate 20, Estate Road No 2 20). So every road is *likely*,
none *confirmed*. West Coates Road (29 of 39) and Westgate (25) are at the scene's eastern edge; Great Coates Road (28) and Bargate (20) are outside it.

## Moody Lane and Gilbey Road (scene `grimsby-coldwater-route-1`, 3.4 km)

Out of the test centre, right on to Estate Road No 1, right on to Woad Lane, right on to Moody Lane, east along Moody Lane, right at the Moody Lane roundabout down Gilbey Road, right at the Pyewipe roundabout (the fourth exit) back on to Estate Road No 1 and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Estate Road No 1 | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Emerging right: Estate Road No 1 on to Woad Lane | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Emerging right: Woad Lane on to Moody Lane | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on Moody Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, turn right (second exit): Moody Lane on to Gilbey Road | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Roundabout, turn right (fourth exit): Gilbey Road on to Estate Road No 1 | A silver car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Right turn across oncoming traffic: Estate Road No 1 into the test centre | A red car coming along Estate Road No 1 | Mirrors, signal right; wait; check in, go |

**The mix**: someone stepping out (1), emerging right (2, 3), the pull-up and move-off pair (4, 5), a roundabout twice (6 right, the second exit; 7 right, the fourth exit) and a right turn across oncoming traffic (8). **Not here: lights, a mini-roundabout, a pedestrian crossing and emerging left**: the scene's two sets of lights and its signal crossing are on Corporation Road, 1.5 km south-east of the loop, its zebra is on Gilbey Road's southern part, off the loop, and its two mini-roundabouts are on West Coates Road, which the loop does not reach; every junction the loop turns at is a right turn.

**Known junctions** (4 of 8): Estate Road No 1's end on Woad Lane (2), Woad Lane's end on Moody Lane (3), the Moody Lane roundabout (6) and the Pyewipe roundabout, where Estate Road No 1, Estate Road No 2 and the A180 meet (7). *Our reading*: the traces name roads, not junctions.

The route starts and ends on the test centre's way in from Estate Road No 1 (named "Driving Test Centre" in our copy of the map, `osm-patches.json`), about 38 m from where it starts. Gilbey Road (0.7 km) is not on the traces' list of most-used roads.

### Checker

`node tools/centres/check_route.mjs grimsby-coldwater-1`: 3.4 km; **67%** on likely roads (Moody Lane 1149 m, Estate Road No 1 849 m, Gilbey Road 687 m, Woad Lane 309 m, a180-148013068 156 m, Driving Test Centre 116 m, Athena Drive 102 m, tertiary-61696572 28 m); 4 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=grimsby-coldwater-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (22 December 2026, after the last change). **Listed.**

Fixed on the way (in the route): the car's way moved 0.6 m to the right for 12 m where it leaves the Moody Lane roundabout into Gilbey Road (a `shifts` entry of -0.6; the planned way put a wheel on the pavement at about 648, -532 in every drive). A small shift, to be taken out when the roundabout lane path is fixed.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
