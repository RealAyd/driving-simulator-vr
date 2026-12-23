# Chorley decision route

**Evidence weak (53% on traced roads).** One "Decisions only" practice route (the build-all order, 22 December 2026,
row 120) from the Chorley test centre, Rossall Road, Chorley PR6 0BT (gov.uk's Find a driving test centre, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/chorley-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 44 recorded traces (Eaves Lane 44 of 44, Preston Road 38, Preston
Street 30, Euxton Lane and Harpers Lane 28, Clifford Street 25, Lyons Lane South 21; the page lists only eight names,
one of them cut to "Road"). Every road is *likely*, none *confirmed*. The share is counted by name: the A6 through the
town is traced as Preston Street, Clifford Street and Lyons Lane South, and the stretches of it the map names Water
Street, Bengal Street and Shepherds Way (0.8 km of the route) are not counted, nor is Lyons Lane (0.6 km).
fskdriving.co.uk has no page for this centre (404, 22 December 2026); YouTube was not searched.

## Eaves Lane and Harpers Lane (scene `chorley-route-1`, 3.5 km)

West along Rossall Road, right up Eaves Lane, the first exit at the Harpers Lane roundabout, along Harpers Lane, left
at the A6 roundabout and south along the A6 (Water Street, Bengal Street, Clifford Street, Shepherds Way), the first
exit at the Lyons Lane roundabout, along Lyons Lane, left at the mini-roundabout up Eaves Lane and right into Rossall
Road. Departure 53.65738, -2.61853 (Rossall Road, by the centre); return 53.65741, -2.61849 (Rossall Road: the route
ends at the centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Rossall Road on to Eaves Lane (53.65741, -2.61905) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left (first exit): Eaves Lane at the Harpers Lane roundabout (53.66151, -2.61879) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Zebra crossing: Harpers Lane (53.66116, -2.62625) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pedestrian crossing (lights): Clifford Street, the A6 (53.65531, -2.62854) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Roundabout, left (first exit): Shepherds Way at the Lyons Lane roundabout (53.65071, -2.62625) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pull up on Lyons Lane (53.65155, -2.62165) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Eaves Lane into Rossall Road (53.65723, -2.61921) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1), two roundabouts (2, 5), a zebra (3), a signal crossing (4), the pull-up and move-off
pair (6, 7), a right turn across traffic (8). **Not here: a mini-roundabout challenge, emerging left and lights at a
junction** (the Lyons Lane and Eaves Lane mini-roundabout is driven, 250 m after the move-off, too close for a
challenge of its own; the loop meets no junction with lights, only signal crossings). Five more roundabouts on the A6
are driven with no challenge.

Exits are counted on the real roads: at the Harpers Lane roundabout from Eaves Lane (from the south), Harpers Lane is
the first and Botany Brow the second; at the Lyons Lane roundabout from Shepherds Way (from the north), Lyons Lane is
the first, Lyons Lane South the second, George Street the third and Railway Street the fourth.

The loop is driven anticlockwise because the other way round the planned way at the Harpers Lane roundabout (Harpers
Lane to Eaves Lane) runs over the nose of the Botany Brow island (the known roundabout lane path limit).

### Checker

`node tools/centres/check_route.mjs chorley-1`: 3.5 km; **53%** on likely roads (Eaves Lane, Harpers Lane, Clifford
Street); 2 of 8 at known junctions (2 at the Harpers Lane roundabout, 5 at the Lyons Lane roundabout); spacing met; the
review checks pass. All rules met.

### Drive

`ROUTES=chorley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** No new examiner sentences.

Route map: `content/sources/pass2/chorley/chorley-route-1.png`.

**Changed after review (22 December 2026):** the pull-up on Lyons Lane moved 8 m on, 11 m past the mouth of Gordon Street (it was 3 m). Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
