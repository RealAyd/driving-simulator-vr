# Eastbourne decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 117) from the Eastbourne test centre,
1 Coastguard Cottages, 84 Wartling Road, Eastbourne BN22 7PT (gov.uk's Find a driving test centre, read 22 December
2026). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/eastbourne-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 41 recorded traces (Wartling Road 41 of 41, Sovereign Roundabout
39, Lottbridge Drove 38, Royal Parade 27, Lottbridge Roundabout 25, Highfield Link, Seaside and Willingdon Road 22; the
page lists only these eight). Every road is *likely*, none *confirmed*. fskdriving.co.uk has no page for this centre (404, 22 December 2026); YouTube was not searched.

## Royal Parade and Seaside (scene `eastbourne-route-1`, 4.0 km)

East along Wartling Road, the fourth exit at the Sovereign Roundabout on to Royal Parade, along the seafront, right into
Beamsley Road, right at the lights on to Seaside, up Seaside to the Seaside Roundabout, the third exit on to Lottbridge
Drove, back to the Sovereign Roundabout and round to Wartling Road. Departure 50.78237, 0.30977 (Wartling Road, by the
centre); return 50.78244, 0.31036 (Wartling Road, about 40 m east of the start: the route ends on the centre's road).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, right (fourth exit): Wartling Road at the Sovereign Roundabout, on to Royal Parade (50.78291, 0.31237) | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Zebra crossing: Royal Parade (50.78012, 0.31043) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Royal Parade (50.77844, 0.30754) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, right: Beamsley Road on to Seaside (50.77672, 0.29813) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 6 | Pedestrian crossing (lights): Seaside, by Wartling Road (50.78069, 0.30111) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Roundabout, right (third exit): Seaside at the Seaside Roundabout, on to Lottbridge Drove (50.78583, 0.30652) | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Pedestrian stepping out: Lottbridge Drove (50.78466, 0.30949) | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: two roundabouts (1, 7), a zebra (2), the pull-up and move-off pair (3, 4), lights with a right turn (5), a
signal crossing (6), a pedestrian stepping out (8). **Not here: a mini-roundabout, emerging left or right, and a right
turn across oncoming traffic** (the only mini-roundabout in the area is off the route, on St. Philip's Avenue; the loop
meets no give way line; the right turn from Royal Parade into Beamsley Road sits on a small triangle of ways the engine
does not read as one junction, so the right turn is the one at the Seaside lights).

Exits are counted on the real roads: at the Sovereign Roundabout from Wartling Road, Lottbridge Drove is the first,
Princes Road the second, Prince William Parade the third and Royal Parade the fourth; at the Seaside Roundabout from
Seaside (from the town), Lottbridge Drove (north-west) is the first, Seaside (north-east) the second and Lottbridge
Drove (south-east) the third.

### Checker

`node tools/centres/check_route.mjs eastbourne-1`: 4.0 km; **81%** on likely roads (Royal Parade, Seaside, Lottbridge
Drove, Wartling Road); 3 of 8 at known junctions (1 at the Sovereign Roundabout, 6 at Wartling Road and Seaside, 7 at
the Seaside Roundabout); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=eastbourne-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** No new examiner sentences.

Route map: `content/sources/pass2/eastbourne/eastbourne-route-1.png`.

**Changed after review (22 December 2026):** the pull-up on Royal Parade moved 26 m back, 17 m short of the mouth of Channel View Road (it stopped opposite it). Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: background traffic is kept off the four-way junction after the move-off (it jammed there), and off the side road
before the Seaside Roundabout (cars pulled out ahead there and were still going round as the car came to its line).
