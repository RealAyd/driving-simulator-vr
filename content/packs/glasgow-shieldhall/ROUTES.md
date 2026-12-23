# Glasgow (Shieldhall) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 87) from the Glasgow (Shieldhall) test centre,
Bogmoor Road, Shieldhall West, Glasgow G51 4TH (gov.uk's Find a driving test centre, checked 22 December 2026: Bogmoor Road, Shieldhall West, Glasgow, G51 4TH, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/glasgow-shieldhall-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (routes last updated 2 December 2026). Its page lists
the eight roads used most, with the number of traces on each: Bogmoor Road 15, Renfrew Road 15, Paisley Road West 14, Govan Road 13, Shieldhall Road 13, Berryknowes Road 11, Broomloan Road 11, Edmiston Drive 11. So every road is *likely*, none *confirmed*.
Five are in the scene (Bogmoor Road, Renfrew Road, Shieldhall Road, Govan Road, Berryknowes Road); the route uses the first three. Paisley Road West, Broomloan Road and Edmiston Drive are south and east of the scene and were not placed. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (55.86344, -4.34870) is on the east side of Bogmoor Road, a dead-end road whose one way out is on to Renfrew Road. The drive starts and ends on Bogmoor Road beside the centre (55.86347, -4.34922). Not checked on imagery from this machine.

## Renfrew Road and Shieldhall Road (scene `glasgow-shieldhall-route-1`, 3.3 km)

Up Bogmoor Road, right on to Renfrew Road and along it past the Hospital Boulevard lights, right at the lights into Langlands Drive, round to Hardgate Road, right at the lights on to Shieldhall Road, round the King's Inch Drive roundabout (third exit) back on to Renfrew Road, and right into Bogmoor Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Bogmoor Road on to Renfrew Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Renfrew Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, right turn: Renfrew Road on to Langlands Drive | The lights at red, then green | Mirrors, signal right; wait at the line; look right and left, go on green |
| 5 | Zebra crossing: Langlands Drive | A pedestrian stepping on to the crossing | Interior mirror, slow down; wait; look both ways along the crossing, go |
| 6 | Traffic lights, right turn: Hardgate Road on to Shieldhall Road | The lights at red, then green | Mirrors, signal right; wait at the line; look right and left, go on green |
| 7 | Roundabout, turn right (third exit): Shieldhall Road at the King's Inch Drive roundabout | A grey car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Right turn across oncoming traffic: Renfrew Road into Bogmoor Road | An oncoming blue car | Mirrors, signal right; wait for the oncoming car; check the side road, turn |

**The mix**: emerging right (1), the pull-up and move-off pair (2, 3), traffic lights with a right turn (4, 6), a zebra crossing (5), a roundabout (7), a right turn across oncoming traffic (8). **Not here: a mini-roundabout and emerging left**: the loop has no mini-roundabout, and its one give-way junction is Bogmoor Road's end. A second route should carry an emerging left (Langlands Drive on to Hardgate Road is driven here without a challenge).

### Checker

`node tools/centres/check_route.mjs glasgow-shieldhall-1`: 3.3 km; **60%** on likely roads (Renfrew Road 1,110 m, Shieldhall Road 524 m, Bogmoor Road 359 m); 5 of 8 at
known junctions (1 and 8, where Bogmoor Road meets Renfrew Road, 4, the Renfrew Road and Langlands Drive lights, 6, the Shieldhall Road and Hardgate Road lights, and 7, the King's Inch Drive roundabout: all our reading of junctions on traced roads, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=glasgow-shieldhall-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Engine limits met (recorded, not changed): none met on this route; the King's Inch Drive roundabout is driven with no shift.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
