# Grangemouth decision route

**Evidence weak: 56% of the length is on traced roads (under 60%), from one source with 25 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 136) from the Grangemouth test centre, Unit 7, Grangemouth Business Centre, 3 Roseland Hall, Grangemouth FK3 8WJ
(gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/grangemouth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Beancross Road 25, Roseland Hall 22, Caledon Green 18, Bo'ness Road and Inchyra Road 17, Station Road 16, Earl's Gate Roundabout and Earl's Road 15). So every road is *likely*, none *confirmed*. Bo'ness Road and Inchyra Road are east and south of the loop. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** On Roseland Hall by the test centre (56.01178, -3.74111), heading south-east; the drive ends on Roseland Hall (56.01132, -3.74056), 60 m short of there.

## Beancross Road and Earl's Road (scene `grangemouth-route-1`, 5.4 km)

Right on to Caledon Green, left at the roundabout down Beancross Road, left at the Beancross Roundabout along Newlands Road, left up Newhouse Road, the second exit at the Wood Street roundabout, along South Lumley Street and Dundas Street, left on to Union Road, left on to Station Road, the second exit at the Timber Basin Roundabout, along Earl's Road, left at the Earl's Gate Roundabout down Beancross Road, left at the roundabout on to Caledon Green and left into Roseland Hall.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Roseland Hall on to Caledon Green | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left: Beancross Road at Beancross Roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Traffic lights, ahead: Newlands Road at Central Avenue | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Roundabout, right (second exit): South Marshall Street at the Wood Street roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Emerging left: Dundas Street on to Union Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Pedestrian crossing (lights): Station Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Pull up on Earl's Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging right (1) and left (5), two roundabouts (2, 4), traffic lights (3), a signal crossing (6) and the pull-up and move-off pair (7, 8). **Not here:** a mini-roundabout (none on the traced roads in reach) and a right turn across oncoming traffic. The loop is driven anticlockwise, so its turns are to the left; the other way round, the car's planned way across the Caledon Green roundabout hits its splitter bollards at three places (a known engine limit), and that roundabout is the only way out.

**Known junctions** (2 of 8): Roseland Hall at Caledon Green (1) and the Beancross Roundabout (2) (*our reading* unless the source names it: it lists roads, not junctions).

**Real layout.** At the Beancross Roundabout Newlands Road is the first exit. At the Wood Street roundabout Wood Street is the first exit and South Lumley Street, straight on, the second. Newlands Road becomes Abbots Road where Newhouse Road leaves it, so that left turn is off the major road, not a give way.

**Challenge positions** (lat, lon): 1 56.01088, -3.73980; 2 56.00544, -3.73403; 3 56.00664, -3.73059; 4 56.01366, -3.72618; 5 56.01775, -3.72543; 6 56.02033, -3.72370; 7 56.01666, -3.73253; 8 56.01664, -3.73257.

### Checker

`node tools/centres/check_route.mjs grangemouth-1`: 5.4 km; **56%** on likely roads; 2 of 8 at known junctions; spacing met (closest 301 m, the pull-up and move-off pair aside). All rules met. Longest roads: Earl's Road 1322 m, Beancross Road 941 m, Newlands Road 773 m, Union Road 433 m, Newhouse Road 414 m, Dundas Street 316 m, Station Road 309 m, Roseland Hall 219 m.

### Drive

`ROUTES=grangemouth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run after the last change. **Listed.**

Fixed on the way (in the route): the start was moved back along Roseland Hall and put exactly on the car's line; the car's line moved 0.3 to 0.6 m to the left at the Caledon Green roundabout, out and back, clear of its splitter bollards; the route parks one car on Caledon Green 26 m past the roundabout, which keeps the kerb nearer it clear (as the app parks them, two stood too close to the roundabout for the car to get out round them); and background traffic is kept off the neck of South Lumley Street at the Wood Street roundabout, where it stopped nose to nose with the car. Known limit: at the Caledon Green roundabout the left wheels touch the kerb for about a second each way; the arms are too narrow between the kerb and the bollards for the car's way to clear both.

No new examiner sentences: every instruction is one already recorded.
