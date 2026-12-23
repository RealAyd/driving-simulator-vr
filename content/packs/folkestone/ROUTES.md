# Folkestone decision route

One "Decisions only" practice route (the build-all order, row 141) from the Folkestone test centre, Palting House,
Trinity Road, Folkestone CT20 2TS (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and
the published evidence in `content/sources/pass2/folkestone-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (Palting Way 18, Shorncliffe Road 18, Cheriton Road 17, Jointon Road 17,
Canterbury Road 14, Radnor Park Road 14, Black Bull Road 12, Cheriton High Street 11 (of 20)); drivingtesttips.biz
(free route sheets; intensivelessons.co.uk repeats them, counted once). Every source is about the present site.

## Castle Hill Avenue, Cheriton Road and Shorncliffe Road (scene `folkestone-route-1`, 3.8 km)

Down Trinity Road, left on to Bouverie Road West, left at the first Castle Hill Avenue roundabout and right at the
second on to Shorncliffe Road, by Cheriton Road over its signal crossing to the Beachborough Road lights, left there
and left again on to Shorncliffe Road, right into Earls Avenue, left into Jointon Road and right on to Trinity Road,
back to Palting Way.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Emerging, left turn: The end of Trinity Road, left on to Bouverie Road West | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go | 51.07796, 1.16699 |
| 2 | Roundabout, turn left (first exit): Bouverie Road West at the Castle Hill Avenue roundabout, left on to Castle Hill Avenue | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 51.07810, 1.17129 |
| 3 | Roundabout, turn right (third exit): Castle Hill Avenue at the Shorncliffe Road roundabout, right on to Shorncliffe Road | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 51.08100, 1.16990 |
| 4 | Pedestrian crossing: Cheriton Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 51.08478, 1.16121 |
| 5 | Traffic lights, left turn: Cheriton Road, left at the lights on to Beachborough Road | Red lights, then green | Mirrors, signal left; stop at the line; look right and left, go | 51.08586, 1.15580 |
| 6 | Pulling up on the left: Shorncliffe Road, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 51.08221, 1.15786 |
| 7 | Moving off: Shorncliffe Road, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 51.08204, 1.15810 |
| 8 | Right turn across oncoming traffic: Shorncliffe Road, right into Earls Avenue | A green car coming towards the car | Mirrors, signal right; wait; check the side road, go | 51.08110, 1.16472 |

Starts at 51.07901, 1.16676, ends at 51.07894, 1.16774. It ends in Palting Way, the centre's own road.

**The mix**: emerging left (1), two roundabouts (2, 3), a signal crossing (4), a left turn at lights (5), the pull-up
and move-off pair (6, 7) and a right turn across traffic (8). **Not here: a mini-roundabout or emerging right** (the
only mini-roundabout on the map is off the traced roads).

**Speed limits**: 30 mph throughout.

**Known junctions** (6 of 8): Trinity Road at Bouverie Road West (1); Castle Hill Avenue roundabout at Bouverie Road
West (2); Castle Hill Avenue roundabout at Shorncliffe Road (3); Cheriton Road signal crossing (4); Cheriton Road and
Beachborough Road lights (5); Shorncliffe Road at Earls Avenue (8).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs folkestone-1`: 3.8 km; **65%** on traced roads (the eight the traces use most), 96% on those and the published route sheets' roads; 6 of 8 at known junctions. All rules met. Roads: Cheriton Road 1369 m, Shorncliffe Road 918 m, Castle Hill Avenue 343 m, Bouverie Road West 307 m, Beachborough Road 229 m, Trinity Road 200 m, Earls Avenue 192 m, Jointon Road 101 m.

### Drive

`ROUTES=folkestone-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the car's line moved 0.6 m at the entry to the first roundabout, where a wheel touched the pavement;
the roundabouts' quiet circles drawn inside the ring; at the Beachborough Road lights the decision is taken a little
nearer the line and the quiet circle is smaller (in traffic pattern 14 a car just ahead, turning left as well, was
still in the junction). The camera at the give way lines is turned further right than on earlier routes, so the car
waited for is in the picture.
