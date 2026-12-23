# Nelson decision route

**Evidence weak (54% on traced roads).** One "Decisions only" practice route (the build-all order, 22 December 2026,
row 97) from the Nelson test centre, Ground Floor Units 103, 104, 105, Pendle Business Centre, Commercial Road, Nelson
BB9 9BT (gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/nelson-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 34 recorded traces (Hibson Road 28 of 34, Netherfield Road 27,
Burnley Road and Colne Road 25, Manchester Road 21, Briercliffe Road 20, Holme Street and Lomeshaye Road 19; the page
lists only these eight). Every road is *likely*, none *confirmed*. Lomeshaye Road is counted by name on both sides of
Manchester Road; the page does not say which part the traces use. fskdriving.co.uk has no page for this centre (404,
22 December 2026); YouTube was not searched.

## Netherfield Road and Manchester Road (scene `nelson-route-1`, 2.7 km)

South down Commercial Road, Yorkshire Street and Brunswick Street, left along Netherfield Road and Hibson Road, right at
the mini-roundabout along Lomeshaye Road, left at the lights on Manchester Road, right up Hargreaves Street and round by
School Street to Lomeshaye Road's western arm, left at the same lights along Manchester Road and Broadway, right down
Railway Street, left at the mini-roundabout along Netherfield Road, right into Brunswick Street and back by Yorkshire
Street to Commercial Road. Departure 53.83443, -2.21065 (Commercial Road, by the business centre); return 53.83457,
-2.21086 (Commercial Road, 20 m north of the start: the route ends at the centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Brunswick Street on to Netherfield Road (53.83487, -2.21243) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Mini-roundabout, right: Hibson Road into Lomeshaye Road (53.83242, -2.21738) | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Traffic lights, left: Lomeshaye Road on to Manchester Road, heading south-west (53.83348, -2.22042) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 4 | Pedestrian stepping out: Hargreaves Street (53.83317, -2.22366) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Traffic lights, left: Lomeshaye Road's western arm on to Manchester Road, heading north-east (53.83366, -2.22077) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 6 | Right turn across oncoming traffic: Broadway into Railway Street (53.83565, -2.21450) | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pull up on Brunswick Street (53.83438, -2.21180) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging left (1), a mini-roundabout (2), lights (3, 5), a pedestrian stepping out (4), a right turn across
traffic (6), the pull-up and move-off pair (7, 8). **Not here: a roundabout, emerging right and a pedestrian crossing
challenge.** Challenges 3 and 5 are at the same lights, from Lomeshaye Road's two arms: both turn left, on to opposite
halves of Manchester Road. The Netherfield Road zebra and the Railway Street mini-roundabout are driven twice with no
challenge (each is within 100 m of another challenge).

**Routed round (known engine limit):** the small roundabout where Netherfield Road meets Sagar Street, 50 m from Brook
Street, which is the short way between the centre and Netherfield Road. The planned way round it runs over its
splitter-island bollards in every direction (roundabout lane path), so the route leaves and returns by Yorkshire Street
and Brunswick Street instead.

### Map fix (`osm-patches.json`)

Lomeshaye Road's western arm meets Manchester Road at a point 7 m from the lights' own, so the scene gave that arm no
stop line. A point on its straight last stretch is moved to 9 m before the junction and carries the arm's signal; the
road's shape is unchanged.

### Checker

`node tools/centres/check_route.mjs nelson-1`: 2.7 km; **54%** on likely roads (Manchester Road, Lomeshaye Road,
Netherfield Road, Hibson Road); 3 of 8 at known junctions (2 at the Hibson Road and Lomeshaye Road mini-roundabout, 3
and 5 at the Lomeshaye Road and Manchester Road lights); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=nelson-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** No new examiner sentences.

Route map: `content/sources/pass2/nelson/nelson-route-1.png`.

**Changed after review (22 December 2026):** the pull-up on Brunswick Street moved 22 m back, 14 m from the Audley Court bus stop and 12 m from Audley Close (it was at the stop). Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
