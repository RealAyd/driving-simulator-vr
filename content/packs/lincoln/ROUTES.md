# Lincoln decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 98) from the Lincoln test centre,
Earlsfield Close, off Sadler Road, Lincoln LN6 3RT (gov.uk's Find a driving test centre, read 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/lincoln-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence: thin.** One source names roads: routepov.com's 15 recorded traces (Doddington Road, Earlsfield Close,
Kingsley Road and Sadler Road 15 of 15, Tritton Road 10, Skellingthorpe Roundabout 8, Doddington Roundabout and
Skellingthorpe Road 7; the page lists only these eight). Every road is *likely*, none *confirmed*. fskdriving.co.uk has
no page for this centre (404, 22 December 2026); YouTube was not searched.

## Doddington Road and Kingsley Road (scene `lincoln-route-1`, 4.0 km)

North up Earlsfield Close, right along Sadler Road and round to Doddington Road, right along Doddington Road, right at
the lights on to Whisby Road, west along Whisby Road, the third exit at the Kingsley Road roundabout, north up Kingsley
Road, right into Sadler Road and right into Earlsfield Close. Departure 53.20345, -0.61264 (Earlsfield Close, by the
centre); return 53.20365, -0.61248 (Earlsfield Close: the route ends at the centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Earlsfield Close on to Sadler Road (53.20426, -0.61214) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Emerging right: Sadler Road on to Doddington Road, 40 mph (53.20503, -0.60418) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, right: Doddington Road on to Whisby Road (53.20288, -0.59499) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Pedestrian crossing (lights): Whisby Road (53.20118, -0.60030) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Pull up on Whisby Road (53.20088, -0.60621) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Roundabout, right (third exit): Whisby Road at the Kingsley Road roundabout (53.20039, -0.61378) | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Pedestrian stepping out: Kingsley Road (53.20233, -0.61498) | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging right (1, 2), lights with a right turn (3), a signal crossing (4), the pull-up and move-off pair
(5, 6), a roundabout (7), a pedestrian stepping out (8). **Not here: a mini-roundabout and emerging left** (the two
mini-roundabouts in the area are on private service roads; the loop is driven with right turns, so no give way line is
left to turn left at). The small Whisby Road and Station Road roundabout is driven (second exit) but carries no
challenge. A right turn across oncoming traffic was tried twice and dropped: into Earlsfield Close the car's way is
eased out round parked cars to the centre line, 2.0 m from the oncoming car's (the drive check asks 2.2 m); into
Sadler Road from Kingsley Road cars are parked in the oncoming car's lane. Both turns are driven, with no challenge.

Exits are counted on the real roads: at the Kingsley Road roundabout from Whisby Road (from the east), Teal Park Road
is the first, Whisby Road (to the A46) the second and Kingsley Road the third.

### Checker

`node tools/centres/check_route.mjs lincoln-1`: 4.0 km; **63%** on likely roads (Sadler Road, Doddington Road,
Kingsley Road, Earlsfield Close; Whisby Road, 1.4 km, is not on a trace); 2 of 8 at known junctions (1 at Earlsfield
Close and Sadler Road, 2 at Sadler Road and Doddington Road); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=lincoln-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **5 of 6** with the app's parked cars (it was 6 of 6 with the earlier set): see `content/centres/CHECKS-STILL-NEEDED.md`.
**Listed.** No new examiner sentences.

Route map: `content/sources/pass2/lincoln/lincoln-route-1.png`.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
