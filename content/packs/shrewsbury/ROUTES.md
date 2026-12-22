# Shrewsbury decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 113) from the Shrewsbury test centre,
Stafford Drive, Battlefield Enterprise Park, Shrewsbury SY1 3BF (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/shrewsbury-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces (Knights Way 30, Stafford Drive 30, Battlefield Way 29, Ellesmere Road 26, Battlefield Link Road 25, Battlefield Roundabout 21, Ellesmere Road Roundabout 18, Heathgates 15). So every road is *likely*,
none *confirmed*. Battlefield Roundabout (21 of 30) and Heathgates (15) are outside the scene; Battlefield Link Road (25) is a 60 mph road round the north of the park.

## Battlefield Way and Knights Way (scene `shrewsbury-route-1`, 2.4 km)

East along Stafford Drive, left at the Knights Way roundabout down Knights Way, right at the Battlefield Way roundabout (the third exit) down Battlefield Way, right on to Harlescott Lane, right on to Ellesmere Road, right at the Ellesmere Road Roundabout (the fourth exit) along Knights Way, ahead at the Archers Way roundabout and left at the Knights Way roundabout back into Stafford Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Stafford Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, right (third exit): Knights Way on to Battlefield Way | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Emerging right: Battlefield Way on to Harlescott Lane | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on Harlescott Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, turn right (fourth exit): Ellesmere Road on to Knights Way | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Roundabout, ahead (second exit): Knights Way on to Knights Way | A silver car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Pedestrian stepping out: Knights Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: someone stepping out (1, 8), a roundabout three times (2 right, the third exit; 6 right, the fourth exit; 7 ahead, the second exit), emerging right (3) and the pull-up and move-off pair (4, 5). **Not here: lights, a mini-roundabout, a pedestrian crossing and a right turn across traffic**: the scene's one set of lights and its signal crossing are on Whitchurch Road at its south-east corner, and its mini-roundabouts are on Lancaster Road and Harlescott Lane's eastern part, all off the traced roads; the business park's junctions are roundabouts. The checker types challenge 1 as a roundabout (it is given beside the Knights Way roundabout): it is a pedestrian.

**Known junctions** (4 of 8): Stafford Drive at the Knights Way roundabout (1), the Battlefield Way roundabout (2), the Ellesmere Road Roundabout (6, named on 18 of 30 traces) and the Archers Way roundabout on Knights Way (7). *Our reading* but for the Ellesmere Road Roundabout.

The route ends on Stafford Drive, about 45 m from where it starts. Harlescott Lane (0.7 km) is not on the traces' list of most-used roads.

### Checker

`node tools/centres/check_route.mjs shrewsbury-1`: 2.4 km; **69%** on likely roads (Knights Way 882 m, Harlescott Lane 713 m, Battlefield Way 348 m, Stafford Drive 244 m, Ellesmere Road Roundabout 92 m, Ellesmere Road 85 m, Battlefield Link Road 3 m, Vanguard Way 3 m); 4 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=shrewsbury-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (22 December 2026, after the last change). **Listed.**

## Review corrections (22 December 2026)

Challenge 2: Battlefield Way is the third exit and lies about 65 degrees to the right (Vanguard Way is ahead), so the right answer is now a right signal.

The drive test now stands the parked cars where the app does (it had another set). The car met at the Archers Way roundabout drives out round two cars parked on its way there.
