# Lowestoft (Mobbs Way) decision route

**Evidence weak: 58% of the length is on traced roads (under 60%), from one source with 9 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 127) from the Lowestoft (Mobbs Way) test centre, Unit 3 Oakland House Business Centre, Mobbs Way, Oulton Broad, Lowestoft NR32 3AL
(gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/lowestoft-mobbs-way-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (Gorleston Road and Mobbs Way 9, Millennium Way, Oulton Road and Yarmouth Road 6, Bridge Road, Flixton Road and Hall Lane 5). So every road is *likely*, none *confirmed*. Nine traces is thin. Yarmouth Road, Bridge Road and Flixton Road are further out than this loop goes. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** On the test centre's way in from Mobbs Way (52.48644, 1.71527), heading out to it; the drive ends back on it (52.48641, 1.71532).

## Gorleston Road and Millennium Way (scene `lowestoft-mobbs-way-route-1`, 3.5 km)

Right on to Mobbs Way, left on to Gorleston Road, the third exit at the Hall Lane roundabout on to Somerleyton Road, right at the lights on to Millennium Way, the third exit at the Peto Way roundabout on to Oulton Road, left into Snape Drive and left along Gloucester Avenue, left on to Gorleston Road, right into Mobbs Way and left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the way out of the test centre on to Mobbs Way | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Gorleston Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Roundabout, right: Gorleston Road at the Hall Lane roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Traffic lights, right: Somerleyton Road on to Millennium Way | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Roundabout, right: Millennium Way at the Peto Way roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Pull up on Oulton Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Gorleston Road into Mobbs Way | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1), a signal crossing (2), two roundabouts (3, 5), traffic lights, turning right (4), the pull-up and move-off pair (6, 7) and a right turn across oncoming traffic (8). **Not here:** a mini-roundabout and emerging left. The nearest mini-roundabouts are on Gorleston Road 300 m south of Mobbs Way; going that way loses the lights and Millennium Way.

**Known junctions** (4 of 8): the Hall Lane roundabout (3), the lights at the top of Millennium Way (4), the Peto Way roundabout (5) and Gorleston Road at Mobbs Way (8) (*our reading* unless the source names it: it lists roads, not junctions).

**Real layout.** At the Hall Lane roundabout Hall Lane is the first exit, Oulton Street the second and Somerleyton Road the third. At the Peto Way roundabout Oulton Road is both the first exit (east) and the third (north-west); the car takes the third.

**Challenge positions** (lat, lon): 1 52.48703, 1.71504; 2 52.48963, 1.71800; 3 52.49248, 1.71911; 4 52.49323, 1.72654; 5 52.48837, 1.72784; 6 52.48955, 1.72630; 7 52.48958, 1.72630; 8 52.48765, 1.71833.

### Checker

`node tools/centres/check_route.mjs lowestoft-mobbs-way-1`: 3.5 km; **58%** on likely roads; 4 of 8 at known junctions; spacing met (closest 306 m, the pull-up and move-off pair aside). All rules met. Longest roads: Gorleston Road 747 m, Gloucester Avenue 589 m, Millennium Way 554 m, Somerleyton Road 513 m, Mobbs Way 455 m, Oulton Road 286 m, Driving Test Centre 154 m, trunk-50907009 85 m.

### Drive

`ROUTES=lowestoft-mobbs-way-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run after the last change. **Listed.**

Fixed on the way (in the route): the start was put exactly on the car's line; the car met turning out of the centre starts 77 m away and drives out round the three cars parked on Mobbs Way (as the app parks them); and the car's line moved 0.35 m to the left just after the turn from Gloucester Avenue on to Gorleston Road (with Skip ahead it passed a stopped bus with 0.2 m to spare).

No new examiner sentences: every instruction is one already recorded.
