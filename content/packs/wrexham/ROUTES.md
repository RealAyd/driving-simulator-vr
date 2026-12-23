# Wrexham decision route

One "Decisions only" practice route (the build-all order, row 143) from the Wrexham test centre, Ground Floor, 1
Birchall House, Wrexham Technology Park, Wrexham LL13 7YP (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/wrexham-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (Croesnewydd Road 21, Ruthin Road 20, Croesnewydd Road Roundabout 19,
Bradley Road 18, Watery Road 18, Wrexham Road 16, Berse Road 14, Mold Road 13 (of 24)). The page of traces is the only
source that names roads near the centre, so every road is *likely*, none *confirmed*.

## Croesnewydd Road, Bradley Road and Ruthin Road (scene `wrexham-route-1`, 3.3 km)

Along Croesnewydd Road, right at the Rhyd Broughton Lane roundabout and on down Croesnewydd Road over its signal
crossing to Watery Road, right by Llys David Lord and Villiers Street, right on to Bradley Road, right at the lights
on to Ruthin Road, right into Croesnewydd Road and back through the Western Gateway lights to the centre.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Roundabout, turn right (second exit): Croesnewydd Road at the Rhyd Broughton Lane roundabout, right on along Croesnewydd Road | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 53.04932, -3.01363 |
| 2 | Pedestrian crossing: Croesnewydd Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 53.04691, -3.00711 |
| 3 | Emerging, right turn: The end of Villiers Street, right on to Bradley Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go | 53.04457, -3.00221 |
| 4 | Traffic lights, ahead: Ruthin Road, the Centenary Road lights, ahead | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 53.04336, -3.00791 |
| 5 | Pulling up on the left: Ruthin Road, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 53.04348, -3.01300 |
| 6 | Moving off: Ruthin Road, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 53.04348, -3.01337 |
| 7 | Right turn across oncoming traffic: Ruthin Road, right into Croesnewydd Road | A black car coming towards the car | Mirrors, signal right; wait; check the side road, go | 53.04375, -3.01918 |
| 8 | Traffic lights, ahead: Croesnewydd Road, the Western Gateway lights, ahead | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 53.04640, -3.01588 |

Starts at 53.04890, -3.01543, ends at 53.04913, -3.01639. It ends in the centre's way in by Birchall House.

**The mix**: a roundabout (1), a signal crossing (2), emerging right (3), two sets of lights ahead (4, 8), the pull-up
and move-off pair (5, 6) and a right turn across traffic (7). **Not here: a mini-roundabout or emerging left**: the
loop turns right all the way round.

**Speed limits**: 20 mph on every road of the loop (Wales's default limit).

**Known junctions** (4 of 8): Croesnewydd Road roundabout at Rhyd Broughton Lane (1); Croesnewydd Road signal crossing
(2); Ruthin Road and Centenary Road lights (4); Ruthin Road at Croesnewydd Road (7).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs wrexham-1`: 3.3 km; **88%** on traced roads (the eight the traces use most), 88% on those and the published route sheets' roads; 4 of 8 at known junctions. All rules met. Roads: Croesnewydd Road 1404 m, Ruthin Road 1122 m, Llys David Lord 182 m, Bradley Road 182 m, Watery Road 158 m, Villiers Street 110 m, Driving Test Centre 78 m, Croesnewydd Road Roundabout 45 m.

### Drive

`ROUTES=wrexham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the car's line moved 0.6 m away from the outer kerb leaving the Croesnewydd Road roundabout, where a
wheel touched the pavement (1 m touched the splitter bollard); a quiet circle where Llys David Lord meets Villiers
Street (with Skip ahead, a car waiting there touched the car turning). The camera at the give way lines is turned
further right than on earlier routes, so the car waited for is in the picture. After review: the car at the end of
Villiers Street is met closer in, and the camera there no longer looks into a wall.
