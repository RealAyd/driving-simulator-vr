# York decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 76) from the York test centre,
Arabesque House (Unit 2), Monks Cross Drive, Huntington, York YO32 9GW (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/york-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 27 recorded traces (Jockey Lane and Monks Cross Drive 27, Malton
Road 23, New Lane 20, Ring Road 18, Huntington Road and Monks Cross Link 15, Heworth Green 12). So every road is
*likely*, none *confirmed*.

## Jockey Lane and New Lane (scene `york-route-1`, 3.7 km)

South down Monks Cross Drive, right at the Jockey Lane roundabout, west along Jockey Lane, left at the New Lane
mini-roundabout, south down New Lane, left at the lights on to Malton Road, left at the Malton Road
roundabout on to Jockey Lane, north up Jockey Lane, and ahead at the Jockey Lane roundabout back on to Monks Cross
Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, turn right: Monks Cross Drive on to Jockey Lane | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 2 | Pedestrian stepping out: Jockey Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Mini-roundabout, turn left: Jockey Lane on to New Lane | A red car coming down New Lane from the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on New Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights, left turn: New Lane on to Malton Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Roundabout, turn left: Malton Road on to Jockey Lane (not counted by number: the way in to Martello Way, which the scene leaves out, comes first) | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Signal crossing: Monks Cross Drive | A pedestrian crossing | Slow, stop at the line; go once clear and green |

**The Jockey Lane roundabout (1)** is named by its road, not counted: the scene leaves out two one-way service exits that
are there on the road (an unnamed one, OSM way 10829787, and Julia Avenue, way 146221159), and Jockey Lane leaves it both
ways. New examiner sentence (needs a voice clip): "At the roundabout, turn right into Jockey Lane, please."

**The mix**: a roundabout turning right (1) and left (7), a pedestrian stepping out (2), a
mini-roundabout (3), the pull-up and move-off pair (4, 5), lights (6) and a pedestrian crossing (8). **Not here:
emerging left, emerging right and a right turn across oncoming traffic**: every junction on the traced roads round
Monks Cross is a roundabout, a mini-roundabout or lights; the give way junctions are the ends of residential closes
off New Lane, which no trace uses.

**Known junctions** (5 of 8, all *our reading* of where the traced roads meet): the Jockey Lane roundabout (1, and 8
beside it), the New Lane mini-roundabout (3), the lights where New Lane meets Malton Road (6) and the Malton Road
roundabout (7).

**The start.** The test centre's car park opens on to the small roundabout at the north end of Monks Cross Drive by an
unnamed service road. The drive starts and ends on Monks Cross Drive just south of that roundabout, so the first
challenge is the Jockey Lane roundabout, not leaving the centre.

### Checker

`node tools/centres/check_route.mjs york-1`: 3.7 km; **92%** on likely roads (Jockey Lane 1507 m, New Lane 1094 m,
Malton Road 440 m, Monks Cross Drive 415 m; the rest is the roundabouts' own carriageways); 5 of 8 at known junctions;
spacing met (closest 315 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=york-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route):

- The stops at the New Lane lights and the Monks Cross Drive crossing sat 2.7 m short of the stop line, half a metre
  past where the car stops for a red light, so the moment never came (every drive stood at the lights). Now 3.8 m
  short, and each challenge's lights are its own lane's stop.
- The cyclist passed 1.8 m from the car at the kerb; its way now eases out 1.85 m (2.4 m clear).
- Traffic pattern 14 and Skip ahead: a background car led the car on to the Malton Road roundabout, the car stopped
  just short of its line for it, and the blue car, coming round at 8 m/s, ran 3 to 5 m past its point before the
  moment came. The blue car now comes round at 6 m/s from the Malton Road arm's entry (a shorter way to its point),
  and the direction is given 30 m sooner.

**New examiner sentences**: none (all seven directions have clips).

**For a later route**: the Jockey Lane lights by Kathryn Avenue, the lights on Jockey Lane's dual carriageway, New
Lane north to Huntington Road, North Lane and Monks Cross Link.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
