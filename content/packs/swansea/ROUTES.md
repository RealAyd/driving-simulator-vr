# Swansea decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 31) from the Swansea test centre,
Burrows Road, off Langdon Road, Kings Dock, St Thomas, Swansea SA1 8QY (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/swansea-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 26 recorded traces (routepov.com). Roads used most: Langdon Road and Quay Parade 26 of 26, East Bank Way and King's Road 22, Fabian Way and New Cut Road 20, Oystermouth Road and Victoria Road 19. So every road is *likely*, none *confirmed*.

## Langdon Road and Fabian Way (scene `swansea-route-1`, 3.5 km) — unlisted

Right out on to Langdon Road, east to its roundabout and the lights on to Fabian Way, west along Fabian Way to the King's Road lights, down King's Road to its roundabout and back east along Langdon Road, right into the test centre's road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Leaving the test centre: right on to Langdon Road | A car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, ahead: The Langdon Road roundabout, the lights on to Fabian Way | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 3 | Traffic lights, ahead: Fabian Way, the lights at the Langdon Road link | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Traffic lights, left: Fabian Way, left at the lights on to King's Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Pedestrian stepping out: Langdon Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pull up on Langdon Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Langdon Road into the test centre's road | An oncoming car | Mirrors, signal right; wait; check the side road, turn |

### Checker

`node tools/centres/check_route.mjs swansea-1`: 3.5 km; **93%** on likely roads (Fabian Way 1568 m, Langdon Road 1410 m, King's Road 263 m, unclassified-13860645 127 m, unclassified-363743699 46 m, tertiary-10304643 21 m, tertiary-160132546 14 m, tertiary-160132548 11 m); 2 of 8 at known junctions;
spacing met. All rules met.

### Drive

`ROUTES=swansea-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. **Unlisted** (no button).

- At the last challenge, waiting to turn right off Langdon Road into the test centre's road, the grey car coming the other way passes 1.2 m from the car (about 656.2, -99.2; the limit is 2.2 m): the planned way starts its turn before the waiting point, so the car waits across the centre line. Moving the waiting point back 13 m was not enough.
- Tried (21 December 2026): the grey car's path moved to the middle of its lane (1.5 m left) from the King's Road end of Langdon Road to the test centre's road. Both traffic patterns then passed (3 of 6), but its path ran within reach of the cars parked on its kerb at about (647, -99), (667, -89) and (704, -69): those parked cars are why its lane path hugs the centre line there. It was put back. Behind the close pass were two more failures: in the right-answers drive a wheel on the pavement at about (958, -125), turning at the Fabian Way east lights (the planned lane), and with Skip ahead a background car in the Fabian Way lights' quiet circle (about -86, -296). Needs the scene's parked cars kept off that stretch of Langdon Road and the lane path at the Fabian Way east lights (engine).

Fixed on the way: quiet circles on Langdon Road by the King's Road roundabout and after the pull-up, where background traffic jammed.
