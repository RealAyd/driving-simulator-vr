# Chingford (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 17) from the Chingford test centre,
Doric House, 128 Station Road, Chingford E4 6AD (gov.uk's centre finder could not be opened from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/chingford-london-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Station Road 25, Ranger's Road 20, Epping New
Road 18, High Road Woodford Green 17, Sewardstone Road 16, Hall Lane 14, King's Road and New Road 13). So every road is
*likely*, none *confirmed*.

## Station Road and King's Road (scene `chingford-london-route-1`, 3.1 km)

South-west down Station Road, left at the lights on to King's Road, ahead at the Four Wents mini-roundabout on to
Whitehall Road, left up Forest Side, left on to Ranger's Road and back along Station Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Zebra crossing: Station Road | A pedestrian on the zebra | Slow, stop at the line; go once across |
| 2 | Traffic lights, left turn: Station Road on to King's Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Mini-roundabout, ahead: King's Road on to Whitehall Road at the Four Wents | A white car from Friday Hill | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Zebra crossing: Whitehall Road | A pedestrian on the zebra | Slow, stop at the line; go once across |
| 5 | Pull up on Forest Side | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging left: Forest Side on to Ranger's Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Pedestrian stepping out: Station Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: zebras (1, 4), lights (2), a mini-roundabout (3), the pull-up and move-off pair (5, 6), emerging left (7),
a pedestrian stepping out (8). **Not here: a roundabout, emerging right and a right turn**: none on a loop of the usual
length from the centre on the traced roads.

**Known junctions** (2 of 8): the Station Road and King's Road lights (2), where two traced roads meet; the checker
also counts challenge 8, given on Station Road just past Ranger's Road, which the traces use (*our reading*).

### Checker

`node tools/centres/check_route.mjs chingford-london-1`: 3.1 km; **52%** on likely roads (Station Road 789 m, King's
Road 599 m, Ranger's Road 208 m); 2 of 8 at known junctions; spacing met (closest 310 m, the pull-up and move-off pair
aside). All rules met.

### Drive

`ROUTES=chingford-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the pull-up moved twice along Forest Side, first because the cyclist's way round the
car came within 2 m of a car parked at the far kerb, then because background traffic queuing for Woodedge Close stood
inside its quiet circle.
