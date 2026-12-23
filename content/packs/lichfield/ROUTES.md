# Lichfield decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 52) from the Lichfield test centre,
Lower Sandford Street, Lichfield WS13 6RB (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/lichfield-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 14 recorded traces (Lower Sandford Street, Swan Road and The
Friary 14, St John Street and Western By-Pass 12, Friary Road 11, Falkland Road and Station Road 10). So every road is
*likely*, none *confirmed*.

## The Friary and St John Street (scene `lichfield-route-1`, 2.7 km)

South-west down Lower Sandford Street, right on to Walsall Road and left on to the Western By-Pass, round The Friary
(the inner ring) to the Birmingham Road roundabout, up Birmingham Road, left at the St John Street lights, the first
exit at the Swan Road roundabout, back along The Friary, the by-pass north-west, right into Walsall Road and left up
Lower Sandford Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Lower Sandford Street on to Walsall Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Signal crossing: The Friary | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 3 | Pull up on Birmingham Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, left: Birmingham Road into St John Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 6 | Roundabout, ahead: The Friary at Swan Road (not counted by number: the way in to Lichfield College, which the scene leaves out, comes before the car's exit) | A white car coming round from the right | Interior mirror, no signal; look right, give way; go |
| 7 | Pedestrian stepping out: The Friary | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn: Western By-Pass into Walsall Road | An oncoming white car | Mirrors, signal right, position; wait; look into Walsall Road, go |

**The mix**: emerging right (1), a signal crossing (2), the pull-up and move-off pair (3, 4), lights (5), a roundabout
(6), someone stepping out (7), a right turn (8). **Not here: a mini-roundabout (none on the inner ring) and emerging
left.**

**Known junctions**: Lower Sandford Street at Walsall Road, by the Western By-Pass (1 and 8) and The Friary at Swan
Road (6), where traced roads meet.

### Checker

`node tools/centres/check_route.mjs lichfield-1`: 2.7 km; **76%** on likely roads (The Friary 1174 m, Lower Sandford
Street 329 m, St John Street 276 m, Western By-Pass 264 m); 3 of 8 at known junctions; spacing met (closest 300 m, the
pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=lichfield-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the cyclist eased further out round the car pulled up on Birmingham Road (it
passed 1.6 m off), and the car's way held 0.9 m to the left where the by-pass joins The Friary (the lane path put a
wheel on the pavement on the bend).
