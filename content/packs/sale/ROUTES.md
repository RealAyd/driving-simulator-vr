# Sale (Manchester) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 36) from the Sale test centre,
36 - 38 Poplar Grove, Sale M33 7ER (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/sale-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 39 recorded traces (routepov.com). Roads used most: Marsland Road 38 of 39, Poplar Grove 34, Northenden Road 29, Washway Road 25, Hope Road 24, Manchester Road 23, Wythenshawe Road 22, Altrincham Road 19. So every road is *likely*, none *confirmed*.

## Poplar Grove and Marsland Road (scene `sale-route-1`, 2.8 km) — listed

West along Poplar Grove, left on to Hope Road, left at the lights on to Marsland Road, east to the Derbyshire Road mini-roundabout, north up Derbyshire Road, left on to Northenden Road, left at the lights down Wardle Road and right back into Poplar Grove.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Poplar Grove on to Hope Road | A car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, left: Hope Road, left at the lights on to Marsland Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Zebra crossing: Marsland Road | A pedestrian crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pedestrian stepping out: Derbyshire Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pull up on Derbyshire Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, left: Northenden Road, left at the lights on to Wardle Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Pedestrian stepping out: Wardle Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

Not on this route: a roundabout (none on the loop), a mini-roundabout (the car goes through the Derbyshire Road one but it is not a challenge: no template for it was at hand), emerging right, a right turn across oncoming traffic (tried at Wardle Road into Poplar Grove: cars parked on Wardle Road's northbound kerb leave no room for an oncoming car to pass the waiting car).

### Checker

`node tools/centres/check_route.mjs sale-1`: 2.8 km; **60%** on likely roads (Marsland Road 962 m, Wardle Road 548 m, Derbyshire Road 529 m, Hope Road 283 m, Poplar Grove 261 m, Northenden Road 202 m); 2 of 8 at known junctions (Poplar Grove at Hope Road, Hope Road at Marsland Road); spacing met. All rules met.

### Drive

`ROUTES=sale-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed** (button in `sim/index.html`).

Fixed on the way: the Wardle Road lights' pause moved to the real stop line (the car stopped 6 m short of it and the moment never came); the left turn there put a wheel on the pavement on the inside of the turn (about 334, -451): the way is moved 0.6 m to the right (`shifts`); the right turn into Poplar Grove replaced by someone stepping out on Wardle Road (see above).
