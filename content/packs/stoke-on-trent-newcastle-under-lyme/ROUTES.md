# Stoke-on-Trent (Newcastle-Under-Lyme) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 80) from the Stoke-on-Trent
(Newcastle-under-Lyme) test centre, Parklands, Clayton Lane, Trent Vale, Stoke-on-Trent ST4 6PQ (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/stoke-on-trent-newcastle-under-lyme-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Clayton Road, Lower Street, Lyme Drive,
Newcastle Road and Stone Road 15 of 15, Clayton Lane and Queensway 14, Liverpool Road 13). So every road is *likely*,
none *confirmed*. The page names roads, not which stretch of each. fskdriving.co.uk and YouTube were not searched in
this build's time (*to do for a second route*).

## Clayton Road and Clayton Lane (scene `stoke-on-trent-newcastle-under-lyme-route-1`, 4.0 km)

South down Lyme Drive, right on to Clayton Lane, on along Stafford Avenue, right into Lilleshall Road, north up
Lilleshall Road and Buckmaster Avenue, left on to Clayton Road, south down Clayton Road over the signal crossing, ahead
at the Stafford Avenue roundabout (second exit), ahead at the Seabridge Lane lights, left into Clayton Lane, north-east
along Clayton Lane through Clayton, right at its end on to Clayton Lane's main line, and left into Lyme Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, right turn: Lyme Drive on to Clayton Lane | A blue car coming along Clayton Lane from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Stafford Avenue into Lilleshall Road | A red car coming the other way | Mirrors, signal right; wait; check the side road, turn |
| 3 | Emerging, left turn: Buckmaster Avenue on to Clayton Road | A black car coming down Clayton Road from the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Roundabout, ahead (second exit): Clayton Road at Stafford Avenue | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Traffic lights, ahead: Clayton Road at Seabridge Lane | (lights red) | Interior mirror, slow down; wait at the line; look, go on green |
| 6 | Zebra crossing: Clayton Lane | A pedestrian crossing | Mirror, slow; stop at the line; go once clear |
| 7 | Pull up on Clayton Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging right (1) and left (3), a right turn across oncoming traffic (2), a roundabout (4), lights (5), a
pedestrian crossing (6) and the pull-up and move-off pair (7, 8). **Not here: a mini-roundabout**: the map has none on
the traced roads here (the two in the scene are on a car park road north of the centre and east of the A34).

**Known junctions** (3 of 8, all *our reading* of the traced roads): Lyme Drive at Clayton Lane (1), the roundabout
on Clayton Road at Stafford Avenue (4) and the lights on Clayton Road at Seabridge Lane (5). The zebra (6) and the
pull-up (7, 8) are on Clayton Lane, a traced road; Lilleshall Road and Buckmaster Avenue (2, 3) are not on the list.

**The start and the finish.** The drive starts on Lyme Drive beside the test centre (52.99671, -2.21284), facing
south towards Clayton Lane, and ends on Lyme Drive at the same place, coming up from Clayton Lane. The trace read on
routepov.com starts and ends on Lyme Drive (52.99716, -2.21239). Lyme Drive's other end, on the A34, is left in and left
out only; this route does not use it.

**Real layout.** The roundabout on Clayton Road has four arms: coming from the north they are Stafford Avenue (first
exit), Clayton Road (second) and Dartmouth Avenue (third), so "take the second exit" is as on the road. The junction of
Buckmaster Avenue and Clayton Road is a triangle with a one-way link each way; the car leaves by the left link. The
signal crossing on Clayton Road by Abbots Way and the two crossings at the Seabridge Lane lights are driven, not
assessed.

### Checker

`node tools/centres/check_route.mjs stoke-on-trent-newcastle-under-lyme-1`: 4.0 km; **73%** on likely roads (Clayton
Lane 1370 m, Clayton Road 1336 m, Lyme Drive 188 m; off the list: Buckmaster Avenue 610 m, Lilleshall Road 291 m,
Stafford Avenue 113 m, the roundabout's carriageway 59 m); 3 of 8 at known junctions; spacing met (closest 360 m, the
pull-up and move-off pair aside). All rules met; the mix lacks only the mini-roundabout.

### Drive

`ROUTES=stoke-on-trent-newcastle-under-lyme-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route):

- The first drive passed 5 of 6: the pull-up's move to the kerb began beside the last parked car on Clayton Lane, so the
  car's way ran through it. The stop is now 7 m further on and the move to the kerb starts 20 m before it, 13 m past
  that car; the stop is 26 m short of Stafford Crescent.

**New examiner sentences**: none (all eight directions have clips).

**For a later route**: Newcastle Road (the A34: Lyme Drive's left-in, left-out end, the lights at Clayton Lane and at
the hospital), Clayton Road north to Newcastle (Lower Street), and Clayton Lane's right turn on to Clayton Road. A route
map PNG (OWNER_REVIEW_STANDARD point 8) was not drawn in this build's time.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
