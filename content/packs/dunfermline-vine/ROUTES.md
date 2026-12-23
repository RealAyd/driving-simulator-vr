# Dunfermline (Vine) decision route

One "Decisions only" practice route (the build-all order, row 140) from the Dunfermline (Vine) test centre, Vine
Conference Centre, 131 Garvock Hill, Dunfermline KY11 4JU (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/dunfermline-vine-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (Garvock Bank 23, Garvock Hill 21, Halbeath Road 20, Halbeath Drive 19,
Linburn Road 15, Queensferry Road 13, Appin Crescent 12, Bothwell Gardens Roundabout 12 (of 23)); drivingtesttips.biz
(free route sheets; intensivelessons.co.uk repeats them, counted once). The route sheets start from the older
Pitreavie Way site, so they are not used for the roads round the present one.

## Garvock Hill and Halbeath Road (scene `dunfermline-vine-route-1`, 3.3 km)

West along Garvock Hill, ahead at the Scotland Drive and Old Kirk Road mini-roundabouts, right at the Appin Crescent
mini-roundabout, back east along Halbeath Road past its signal crossings, right at the lights into Halbeath Drive,
right on to Garvock Bank and Garvock Hill to the centre.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Mini-roundabout, ahead: Garvock Hill at the Scotland Drive mini-roundabout, ahead | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 56.07521, -3.42946 |
| 2 | Mini-roundabout, ahead: Garvock Hill at the Old Kirk Road mini-roundabout, ahead | A blue car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 56.07416, -3.43382 |
| 3 | Pulling up on the left: Garvock Hill, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 56.07375, -3.43782 |
| 4 | Moving off: Garvock Hill, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 56.07368, -3.43821 |
| 5 | Mini-roundabout, right turn: Garvock Hill at the Appin Crescent mini-roundabout, right on to Appin Crescent | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 56.07390, -3.44511 |
| 6 | Pedestrian crossing: Halbeath Road, the signal crossing by Scobie Place | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 56.07663, -3.43569 |
| 7 | Traffic lights, right turn: Halbeath Road, right at the lights on to Halbeath Drive | Red lights, then green | Mirrors, signal right; stop at the line; look right and left, go | 56.07823, -3.42327 |
| 8 | Emerging, right turn: The end of Halbeath Drive, right on to Garvock Bank | A green car from the right | Mirrors, signal right; look right, give way; look right and left, go | 56.07582, -3.42253 |

Starts at 56.07543, -3.42603, ends at 56.07560, -3.42571. It ends in the Vine Conference Centre's way in off Garvock
Hill.

**The mix**: three mini-roundabouts (1 and 2 ahead, 5 right), the pull-up and move-off pair (3, 4), a signal crossing
(6), a right turn at lights (7) and emerging right (8). **Not here: a larger roundabout, a right turn across traffic
away from lights, or emerging left**: the loop turns right all the way round, and the traced roundabouts (Bothwell
Gardens, Halbeath) are further out.

**Speed limits**: 20 mph on Garvock Hill and Garvock Bank, 30 mph on Appin Crescent, Halbeath Road and Halbeath Drive.

**Known junctions** (5 of 8): Garvock Hill at Scotland Drive mini-roundabout (1); Garvock Hill at Old Kirk Road
mini-roundabout (2); Appin Crescent at Garvock Hill mini-roundabout (5); Halbeath Road signal crossing by Scobie Place
(6); Halbeath Road at Halbeath Drive lights (7).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs dunfermline-vine-1`: 3.3 km; **96%** on traced roads (the eight the traces use most), 96% on those and the published route sheets' roads; 5 of 8 at known junctions. All rules met. Roads: Halbeath Road 1366 m, Garvock Hill 1303 m, Halbeath Drive 276 m, Garvock Bank 139 m, Strathmore Drive 54 m, Appin Crescent 47 m, Cherrybank 24 m, Driving Test Centre 19 m.

### Drive

`ROUTES=dunfermline-vine-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the pull-up moved clear of the parked cars on Garvock Hill; the car's line moved 0.6 m out at the
turn into the centre, where a wheel touched the pavement; the route ends in the way in, short of the car park's
one-way loop, which is too tight for the car. The camera at the give way lines is turned further right than on earlier
routes, so the car waited for is in the picture. At the first two mini-roundabouts it looks ahead, where the car comes
from. After review: the car stops 0.3 m from the kerb on Garvock Hill (it was 0.8 m), 8 m further on, clear of where
the app parks its cars (practising the move-off alone, the car stood against one and could not move), and the car at
the Old Kirk Road mini-roundabout is met closer in, 3 s away rather than 4.
