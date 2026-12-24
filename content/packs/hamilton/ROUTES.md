# Hamilton decision route

**Evidence weak (57% on traced roads).** One "Decisions only" practice route (the build-all order, 22 December 2026,
row 118) from the Hamilton test centre, 30 Selkirk Street, South, Hamilton ML3 6RQ (gov.uk's Find a driving test centre,
read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hamilton-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Tuphall Road 25 of 25, Wellhall Road 23, Kemp
Street 21, Hillhouse Road 19, Burnbank Road, Graham Street and Union Street 18, Auchincampbell Road 17; the page lists
only these eight). Every road is *likely*, none *confirmed*. The way back (Chantinghall Road, Bent Road, Glebe Street,
Burns Street, South Park Road; 1.7 km) is not on a trace. fskdriving.co.uk has no page for this centre (404, 22
December 2026); YouTube was not searched.

## Union Street and Wellhall Road (scene `hamilton-route-1`, 4.1 km)

West along Selkirk Street, right up Tuphall Road, the second exit at the Quarry Street mini-roundabout into Graham
Street, left along Kemp Street, right up Auchincampbell Road, left at the lights along Union Street, left at the lights
into Wellhall Road, left at the mini-roundabout down Chantinghall Road, left at the roundabout along Bent Road, right at
the lights into Glebe Street, Burns Street and South Park Road, left along Tuphall Road and right into Selkirk Street.
Departure 55.76973, -4.04170 (Selkirk Street, by the centre); return 55.76969, -4.04136 (Selkirk Street: the route
ends at the centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, second exit: Tuphall Road at the Quarry Street mini-roundabout, into Graham Street (55.77145, -4.04031) | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 2 | Emerging right: Kemp Street on to Auchincampbell Road (55.77293, -4.04605) | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pedestrian stepping out: Union Street (55.77489, -4.04591) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Traffic lights, left: Union Street on to Wellhall Road (55.77764, -4.05334) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Mini-roundabout, left: Wellhall Road into Chantinghall Road (55.77547, -4.06058) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pull up on Chantinghall Road (55.77272, -4.05918) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Traffic lights, right: Bent Road into Glebe Street (55.77138, -4.04756) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: two mini-roundabouts (1, 5), emerging right (2), a pedestrian stepping out (3), lights with a left turn
(4) and with a right turn (8), the pull-up and move-off pair (6, 7). **Not here: a roundabout challenge, emerging left
and a pedestrian crossing challenge** (the small Chantinghall Road and Bent Road roundabout is driven 360 m after the
move-off, with no challenge; the signal crossings on the route are all at the junctions' lights). The left turn at the
Auchincampbell Road and Union Street lights is driven with no challenge (it is 170 m after challenge 2).

Exits are counted on the real roads: at the Quarry Street mini-roundabout from Tuphall Road, Quarry Street (west) is the
first exit, Graham Street the second, Quarry Street (north-east) the third and Burnside Lane the fourth, so the
direction is "take the second exit".

### Checker

`node tools/centres/check_route.mjs hamilton-1`: 4.1 km; **57%** on likely roads (Union Street, Wellhall Road, Tuphall
Road, Kemp Street, Auchincampbell Road, Graham Street); 4 of 8 at known junctions (1 at the Tuphall Road and Graham
Street mini-roundabout, 2 at Kemp Street and Auchincampbell Road, 3 by the Auchincampbell Road and Union Street lights,
4 at the Union Street and Wellhall Road lights); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=hamilton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** No new examiner sentences.

Route map: `content/sources/pass2/hamilton/hamilton-route-1.png`.

**Changed after review (22 December 2026):** the pull-up on Chantinghall Road moved 15 m back, 16 m short of the mouth of Cameron Crescent (it was 1 m), and the direction at the Glebe Street lights is given 130 m earlier, so a car waiting at red on Dixon Street has gone before the scene stops. Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
