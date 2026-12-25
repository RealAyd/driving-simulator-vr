# Southport (Liverpool) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 74) from the Southport (Liverpool) test
centre, Eastbank House, Eastbank Street, Southport PR8 1HE (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/southport-liverpool-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Eastbank Street 24, Lord Street 18, Part
Street 16, Marine Drive 14, Portland Street and Scarisbrick New Road 13, Cemetery Road 12, Esplanade 10). So every road
is *likely*, none *confirmed*.

## Scarisbrick New Road and Portland Street (scene `southport-liverpool-route-1`, 3.7 km)

South-east down Eastbank Street, over the roundabout on to Scarisbrick New Road, right at the lights into Cemetery
Road, right on to Portland Street and north-west along it past the mini-roundabout and across Part Street, left by
Princes Street and Duke Street, round by Railway Terrace and Cross Street, right on to Part Street and left on to
Eastbank Street by the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Eastbank Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pedestrian stepping out: Scarisbrick New Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Right turn across oncoming traffic: Cemetery Road into Portland Street (the map does not say who has priority at this crossroads: this is right whoever has) | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Pull up on Portland Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Portland Street, past Part Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Cross Street on to Part Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Emerging left: Part Street on to Eastbank Street | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: emerging right (3, 7), emerging left (8), pedestrians stepping out (1, 2, 6), the pull-up and move-off
pair (4, 5). **Not here: a lights challenge, a roundabout or mini-roundabout challenge, a right turn across traffic
and a pedestrian crossing.** The Eastbank Street lights, the Scarisbrick New Road roundabout and zebra, the Cemetery
Road lights and the Portland Street mini-roundabout are driven with no challenge at them: those scenarios are not in
this batch's tools. A second route (Lord Street and the seafront: Marine Drive, the Esplanade) should carry them.

**Why the route leaves Portland Street by Princes Street.** The planner turns only where one road ends on another. Part
Street and Portland Street cross as two through roads on the map, so the right turn from Portland Street into Part
Street cannot be planned; the route goes round the block (Princes Street, Duke Street, Railway Terrace, Cross Street)
and joins Part Street from Cross Street. Recorded for the engine: a turn at a crossroads of two through ways.

### Checker

`node tools/centres/check_route.mjs southport-liverpool-1`: 3.7 km; **73%** on likely roads (Portland Street 1056 m,
Scarisbrick New Road 545 m, Cemetery Road 400 m, Eastbank Street 377 m, Part Street 346 m); 2 of 8 at known junctions
(3 at Cemetery Road and Portland Street, 8 at Eastbank Street and Part Street); spacing met; the review checks met.
All rules met.

### Drive

`ROUTES=southport-liverpool-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of
6**. **Listed.**

Fixed on the way (in the route): the start point put on the planned way's own first point (given a few metres off it,
the car was taken to be at the route's end, which passes the test centre again, and stood for a minute).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the crossroads by Cemetery Road kept clear of traffic until the car has turned.
