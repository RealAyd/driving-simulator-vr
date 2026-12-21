# Gosforth decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 35) from the Gosforth test centre,
Sandy Lane, Gosforth, Newcastle upon Tyne NE3 5HB (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/gosforth-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 6 recorded traces (routepov.com). Roads used most: Great North Road, Killingworth Way and Sandy Lane 6 of 6, Great Lime Road and Station Road 4, Church Avenue, Church Road and Front Street 3. So every road is *likely*, none *confirmed*.

## Sandy Lane and Great North Road (scene `gosforth-route-1`, 3.4 km) — listed

Left out of the test centre on to Sandy Lane, west to the Great North Road lights, right up Great North Road, right into Havannah Drive and round its loop, left back on to Great North Road, left by the slip road on to Sandy Lane and east back towards the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: leaving the test centre on to Sandy Lane | A car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Signal crossing: Sandy Lane | A pedestrian crossing | Interior mirror, slow; wait at the line; look both ways, go |
| 3 | Traffic lights, right: Sandy Lane, right at the lights on to Great North Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Right turn across oncoming traffic: Great North Road into Havannah Drive | An oncoming car | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging left: Havannah Drive on to Great North Road | A car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Signal crossing, left turn: the slip road from Great North Road to Sandy Lane | A pedestrian crossing | Mirrors, signal left, slow; wait at the line; look both ways, go |
| 7 | Pull up on Sandy Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

Not on this route: a roundabout (Sandy Lane's roundabout with Killingworth Way and Great Lime Road is signalled and large, and roundabout lane paths are a known engine limit), a mini-roundabout (none near), emerging right.

### Checker

`node tools/centres/check_route.mjs gosforth-1`: 3.4 km; **81%** on likely roads (Sandy Lane 1624 m, Great North Road 1131 m, Havannah Drive 483 m); 2 of 8 at known junctions (both at Sandy Lane and Great North Road: the right turn there, and the slip road back); spacing met. All rules met.

### Drive

`ROUTES=gosforth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed** (button in `sim/index.html`).

Fixed on the way: the right turn at the Great North Road lights put a wheel on the pavement on the inside of the turn (about -809, 220): the way there is moved 0.8 m to the left (`shifts`); and the slip road's pedestrian is set going when the car is about 26 m from the moment (from the instruction, they had crossed before the car came with Skip ahead).
