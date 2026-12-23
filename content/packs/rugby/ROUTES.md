# Rugby decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 75) from the Rugby test centre, Aspect
House, 66B Somers Road, Rugby CV22 7DH (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data
and the published evidence in `content/sources/pass2/rugby-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 28 recorded traces (Addison Road, Lawford Road and Somers Road 28,
Western Relief Road 18, Bilton Road 16, Hillmorton Road, Lawrence Sheriff Street and Rugby Road 15). So every road is
*likely*, none *confirmed*. Hillmorton Road and Lawrence Sheriff Street are in the town centre, outside the scene.

## Addison Road and Bilton Road (scene `rugby-route-1`, 4.4 km)

Round the west side of the Somers Road estate loop and out along Somers Road, right down Addison Road, left at the
lights on to Bilton Road, left by Bloxam Gardens and Seabroke Avenue, left along Lawford Road, left at the
mini-roundabout down Addison Road, right into Somers Road and round the east side of the loop to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Somers Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Emerging right: Somers Road on to Addison Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pedestrian stepping out: Addison Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pull up on Addison Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Bilton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging left: Seabroke Avenue on to Lawford Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Right turn across traffic: Addison Road into Somers Road | An oncoming black car | Mirrors, signal right; wait for the black car; check Somers Road, turn |

**The mix**: emerging right (2), emerging left (7), a right turn across oncoming traffic (8), pedestrians stepping
out (1, 3, 6), the pull-up and move-off pair (4, 5). **Not here: a lights challenge, a mini-roundabout challenge and
a pedestrian crossing; the area on this route has no roundabout.** The Bilton Road lights, the Lawford Road crossings
and the Lawford Road mini-roundabout are driven with no challenge at them: those scenarios are not in this batch's
tools. A second route (Lawford Road and the Western Relief Road) should carry them.

### Checker

`node tools/centres/check_route.mjs rugby-1`: 4.4 km; **87%** on likely roads (Somers Road, Addison Road, Bilton Road,
Lawford Road); 2 of 8 at known junctions (2 and 8 at Addison Road and Somers Road); spacing met; the review checks met.
All rules met.

### Drive

`ROUTES=rugby-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

The pull-up is 13 m past the Gilbert Avenue bus stop and 19 m short of Gilbert Avenue.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
