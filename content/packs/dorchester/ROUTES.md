# Dorchester decision route

**Evidence weak: 50% of the route is on traced roads** (49.9% before rounding; the bar is 50%; under 60% is said
here).

One "Decisions only" practice route (the build-all order, row 137) from the Dorchester test centre, 66 Peverell Avenue
West, Poundbury, Dorchester DT1 3SU (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and
the published evidence in `content/sources/pass2/dorchester-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (Bridport Road 30, Peverell Avenue West 28, Dorchester Bypass 22, London
Road 17, Damers Road 16, High East Street 16, High West Street 16, Monkey's Jump Roundabout 16 (of 30));
drivingtesttips.biz (free route sheets; intensivelessons.co.uk repeats them, counted once). The route sheets start
from the older Athelstan Road site, so they count only for roads well away from the present one (Windsor, Cambridge,
Marie and Gloucester Roads); the traces cover the rest.

## Bridport Road and Damers Road (scene `dorchester-route-1`, 4.0 km)

South-west down Peverell Avenue West and left at the roundabout on to Bridport Road, east along it past Middle Farm
Way to Damers Road, right into Windsor Road, round by Cambridge Road, Marie Road and Gloucester Road, right on to
Bridport Road, back by Poundbury Crescent, Wessex Road and Whitfield Road, right at the Middle Farm Way roundabout and
along Peverell Avenue East and West to the centre.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Roundabout, turn left (first exit): Peverell Avenue West at the Bridport Road roundabout, left on to Bridport Road | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 50.71238, -2.47094 |
| 2 | Pedestrian crossing: Bridport Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 50.71237, -2.45743 |
| 3 | Right turn across oncoming traffic: Damers Road, right into Windsor Road | A blue car coming towards the car | Mirrors, signal right; wait; check the side road, go | 50.71218, -2.45183 |
| 4 | Emerging, right turn: The end of Gloucester Road, right on to Bridport Road | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go | 50.71317, -2.45065 |
| 5 | Emerging, left turn: The end of Wessex Road, left on to Whitfield Road | A green car from the right | Mirrors, signal left; look right, give way; look right and left, go | 50.71315, -2.45658 |
| 6 | Roundabout, turn right (third exit): Bridport Road at the Middle Farm Way roundabout, right on to Peverell Avenue East | An orange car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 50.71225, -2.45894 |
| 7 | Pulling up on the left: Peverell Avenue East, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 50.71454, -2.46358 |
| 8 | Moving off: Peverell Avenue East, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 50.71467, -2.46387 |

Starts at 50.71308, -2.47109, ends at 50.71326, -2.47115. It ends in the centre's car park off Peverell Avenue West.

**The mix**: two roundabouts (1, 6), a signal crossing (2), a right turn across traffic (3), emerging right (4) and
left (5), the pull-up and move-off pair (7, 8). **Not here: a mini-roundabout or a lights-controlled junction**: the
map has none within reach (two signal crossings are the only lights).

**Speed limits**: 20 mph on Bridport Road through Poundbury, 30 mph on Peverell Avenue; the scene has no posted limit
on Damers Road and the streets off it (30 mph by default).

**Known junctions** (5 of 8): Bridport Road roundabout at Peverell Avenue West (1); Bridport Road signal crossing (2);
Damers Road at Windsor Road (3); Bridport Road at Gloucester Road (4); Bridport Road roundabout at Middle Farm Way and
Peverell Avenue East (6).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs dorchester-1`: 4.0 km; **50%** on traced roads (the eight the traces use most), 74% on those and the published route sheets' roads; 5 of 8 at known junctions. All rules met. Roads: Bridport Road 1404 m, Peverell Avenue East 535 m, Peverell Avenue West 381 m, Wessex Road 328 m, Poundbury Crescent 227 m, Damers Road 217 m, Windsor Road 179 m, Marie Road 171 m.

### Drive

`ROUTES=dorchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: a quiet circle where Marie Road meets Damers Road opposite Gloucester Road (both traffic patterns
had a car waiting there touch the car turning right). The camera at the give way lines is turned further right than on
earlier routes, so the car waited for is in the picture. After review: the car at the Middle Farm Way roundabout is
met closer in, 3.5 s away rather than 5. **Timing matters here:** the first committed version, with the crossing stop
and two roundabout clear points 1 to 17 m elsewhere, failed traffic pattern 4 (a car came within 0.09 m at the loop
round the Buttermarket on Bridport Road). The present positions pass all six, but nothing keeps that loop clear of
traffic, so run all six again after any change to this route.
