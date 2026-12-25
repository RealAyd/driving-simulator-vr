# Erith (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 126) from the Erith (London) test centre, Crabtree, Manor Way North, Erith DA17 6LJ
(gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/erith-london-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 37 recorded traces (Anderson Way, Crabtree Manorway North and Picardy Manorway 37, Lower Road 29, Bronze Age Way and Erith Road 22, Bedonwell Road 18, Eastern Way 16). So every road is *likely*, none *confirmed*. Lower Road, Erith Road and Bedonwell Road are south of the scene; Eastern Way and Bronze Age Way leave it on dual carriageways. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** On Crabtree Manorway North, near its north end (51.50212, 0.16356), heading south; the drive comes back up it and ends 18 m further on (51.50228, 0.16354). DVSA's position for the centre is a postcode point inside a warehouse on the map, 200 m past the end of the road, and the map has no way in marked, so the route uses the road itself.

## Picardy Manorway and Crabtree Manorway North (scene `erith-london-route-1`, 2.7 km)

South down Crabtree Manorway North, right at the small roundabout on to Anderson Way, the third exit at the Bronze Age Way roundabout on to Picardy Manorway, all the way round the Eastern Way roundabout and back along Picardy Manorway and Anderson Way, left at the small roundabout and back up Crabtree Manorway North.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Crabtree Manorway North | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, right: Crabtree Manorway North at the Mulberry Way roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Roundabout, right (third exit): Anderson Way at the Bronze Age Way roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Traffic lights, ahead: Picardy Manorway at Norman Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pedestrian crossing (lights): Picardy Manorway | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Pedestrian stepping out: Anderson Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pull up on Crabtree Manorway North | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: pedestrians stepping out (1, 6), two roundabouts (2, 3), traffic lights (4), a signal crossing (5) and the pull-up and move-off pair (7, 8). **Not here:** a mini-roundabout, emerging left and right, and a right turn across oncoming traffic. The traced roads in reach are one estate road and two dual carriageways joined by roundabouts, so none of them has one.

**Known junctions** (4 of 8): the two roundabouts at the ends of Anderson Way (2, 3) and the Norman Road lights on Picardy Manorway, met once each way (4, 5) (*our reading* unless the source names it: it lists roads, not junctions).

**Real layout.** Crabtree Manorway North and Anderson Way are the only way out of the estate, so they are driven both ways. The lights and the crossing (4, 5) are the same junction from opposite sides on the dual carriageway, about 300 m apart along the route: going out, the lights are red for traffic; coming back, for someone crossing.

**Challenge positions** (lat, lon): 1 51.50131, 0.16329; 2 51.49698, 0.16166; 3 51.49729, 0.15835; 4 51.49819, 0.15481; 5 51.49825, 0.15438; 6 51.49732, 0.15970; 7 51.50160, 0.16336; 8 51.50163, 0.16336.

### Checker

`node tools/centres/check_route.mjs erith-london-1`: 2.7 km; **92%** on likely roads; 4 of 8 at known junctions; spacing met (closest 305 m, the pull-up and move-off pair aside). All rules met. Longest roads: Crabtree Manorway North 1249 m, Picardy Manorway 716 m, Anderson Way 488 m, primary-4929955 32 m, primary-725789509 26 m, primary-507637128 26 m, primary-725789510 26 m, primary-725789507 25 m.

### Drive

`ROUTES=erith-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run after the last change. **Listed.**

Fixed on the way (in the route): the start was put exactly on the car's line (the loop comes back up its first road, and the end was taken for the start); the car's line moved 0.8 m to the left on the way back on to the small roundabout, clear of its bollard; and the way home changed from Mulberry Way and Fisher's Way, where background traffic jams with the car in the hairpin between them (drive 4 of 6 that way). Checked again with the parked cars the app uses (the drive test had another set, and a car stood at the pull-up): the pull-up is now 41 m earlier on Crabtree Manorway North, 40 m from the nearest parked car either way, 0.4 m from the kerb. Known limit: turning left at the small roundabout on the way back, the left wheels touch the kerb for about a second; the exit is too narrow between the kerb and the bollard for the car's way to clear both.

No new examiner sentences: every instruction is one already recorded.
