# Nottingham (Chilwell) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 32) from the Nottingham (Chilwell) test centre,
Unit 24, Eldon Business Park, Eldon Road, Beeston, Nottingham NG9 6DZ (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/nottingham-chilwell-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 25 recorded traces (routepov.com). Roads used most: Eldon Road and Nottingham Road 25 of 25, Derby Road 21, High Road 20, Bramcote Lane and Toton Lane 17, Stapleford Lane 16, Bramcote Avenue 15. So every road is *likely*, none *confirmed*.

## Nottingham Road and High Road (scene `nottingham-chilwell-route-1`, 3.9 km) — unlisted

North up Eldon Road, left at the lights along Nottingham Road, right at the High Road lights, up High Road and Stapleford Lane, right at the lights on to Swiney Way, and back along Ranson Road and across Nottingham Road into Eldon Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, ahead: Nottingham Road, the lights at Barton Lane | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 2 | Traffic lights, right: Nottingham Road, right at the lights on to High Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Pedestrian stepping out: High Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Traffic lights, right: Stapleford Lane, right at the lights on to Swiney Way | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Pull up on Swiney Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Ranson Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, ahead: Ranson Road, the Nottingham Road lights into Eldon Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

### Checker

`node tools/centres/check_route.mjs nottingham-chilwell-1`: 3.9 km; **50%** on likely roads (Swiney Way 1382 m, Nottingham Road 950 m, Ranson Road 521 m, High Road 427 m, Stapleford Lane 420 m, Eldon Road 177 m, Barton Lane 7 m, Portland Road 4 m); 2 of 8 at known junctions;
spacing met. All rules met.

### Drive

`ROUTES=nottingham-chilwell-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. **Unlisted** (no button).

- The car stops at the Nottingham Road and High Road lights (about -366.3, 430.8) and never makes the right turn: every drive stands there to the time limit (2,400 s), so none finishes.

Notes: Nottingham Road's eastbound link north of Eldon Road is missing in OpenStreetMap (its carriageway ends about 17 m short of the junction), so a loop by Barratt Lane and Attenborough Lane could not be planned. At 50% on traced roads the route is just at the bar.
