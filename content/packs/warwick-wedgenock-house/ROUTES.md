# Warwick (Wedgenock House) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 27) from the Warwick test centre,
Wedgnock House, Wedgnock Lane, Warwick CV34 5AP (gov.uk's centre finder could not be opened from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/warwick-wedgenock-house-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence: thin.** One source names roads: routepov.com's 10 recorded traces, all starting at 4 Rothwell Road, off
Wedgnock Lane (Wedgnock Lane 10, Primrose Hill 8, Birmingham Road and Cape Road 6, Coventry Road 5, Bowling Green Street,
Emscote Road and North Rock 4). DVSA's own position for the centre is about 900 m south-west, near the town centre; the
traces are taken as the site. Every road is *likely*, none *confirmed*.

## Wedgnock Lane and Cape Road (scene `warwick-wedgenock-house-route-1`, 3.4 km)

West along Rothwell Road, left down Wedgnock Lane, left along Cape Road to North Rock, back up Saltisford and Birmingham
Road, right at the lights up Wedgnock Lane and right into Rothwell Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Rothwell Road on to Wedgnock Lane | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Cape Road, by Wedgnock Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Cape Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, ahead: Saltisford at Ansell Way | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 6 | Traffic lights, right: Birmingham Road on to Wedgnock Lane | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 7 | Pedestrian stepping out: Wedgnock Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Wedgnock Lane into Rothwell Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging left (1), pedestrians stepping out (2, 7), the pull-up and move-off pair (3, 4), lights (5, 6), a
right turn across traffic (8). **Not here: a roundabout or mini-roundabout challenge, emerging right and a pedestrian
crossing** (the North Rock roundabout is driven but carries no challenge; no mini-roundabout in the area).

### Checker

`node tools/centres/check_route.mjs warwick-wedgenock-house-1`: 3.4 km; **75%** on likely roads (Cape Road, Wedgnock
Lane, Birmingham Road, North Rock); 2 of 8 at known junctions (2 at Wedgnock Lane and Cape Road, 6 at Birmingham Road
and Wedgnock Lane); spacing met. All rules met.

### Drive

`ROUTES=warwick-wedgenock-house-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**
