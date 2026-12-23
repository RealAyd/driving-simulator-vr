# Cheltenham decision route

**Evidence weak**: 52% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 90) from the Cheltenham test centre,
Bishopsgate House, 94 All Saints Road, Cheltenham GL52 2HQ (gov.uk's Find a driving test centre, checked 22 December 2026: Bishopsgate House, 94 All Saints Road, Cheltenham, GL52 2HQ, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/cheltenham-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 22 recorded traces (routes last updated 21 July 2026). Its page lists
the eight roads used most, with the number of traces on each: Pittville Circus 19, Pittville Circus Road 19, Prestbury Road 19, Hewlett Road 16, High Street 15, All Saints' Road 13, London Road 11, Swindon Road 11. So every road is *likely*, none *confirmed*.
Seven of the eight are in the scene; the route uses five (Hewlett Road 583 m, Prestbury Road 507 m, Pittville Circus 152 m, All Saints' Road 134 m, Pittville Circus Road about 100 m). At 52% this is just over the bar: Cromwell Road, Severn Road and Cleeve View Road, which close the loop, are not traced. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (51.90339, -2.06492) is at the north end of All Saints' Road, at the building the map names as the test centre. The drive starts and ends on All Saints' Road beside it (51.90314, -2.06459). Not checked on imagery from this machine.

## Prestbury Road and Hewlett Road (scene `cheltenham-route-1`, 2.9 km)

North up All Saints' Road, left at the mini-roundabout on to Pittville Circus Road, round Pittville Circus and the Prestbury Road roundabout, north-east up Prestbury Road, right into Cromwell Road, right down Severn Road and Cleeve View Road, right on to Hewlett Road, over the mini-roundabout into Fairview Road, right into Victoria Place and Winstonian Road, and left up All Saints' Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, turn left: All Saints' Road at the Pittville Circus Road mini-roundabout | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Pedestrian crossing (signals): Prestbury Road | A pedestrian crossing, the lights at red | Interior mirror, slow down; wait; look both ways along the crossing, go |
| 3 | Right turn across oncoming traffic: Prestbury Road into Cromwell Road | An oncoming blue car | Mirrors, signal right; wait for the oncoming car; check the side road, turn |
| 4 | Pull up on Severn Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Cleeve View Road on to Hewlett Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Hewlett Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: Winstonian Road on to All Saints' Road | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: a mini-roundabout (1), a signal pedestrian crossing (2), a right turn across oncoming traffic (3), the pull-up and move-off pair (4, 5), emerging right (6), a pedestrian stepping out (7), emerging left (8). **Not here: lights and a roundabout challenge.** The loop passes no traffic lights; Pittville Circus and the Prestbury Road roundabout are driven through but fall under 300 m from challenge 1.

### Checker

`node tools/centres/check_route.mjs cheltenham-1`: 2.9 km; **52%** on likely roads (Hewlett Road 583 m, Prestbury Road 507 m, Pittville Circus 152 m, All Saints' Road 134 m); 2 of 8 at
known junctions (1, the mini-roundabout where All Saints' Road meets Pittville Circus Road, and 6, by where Pittville Circus Road meets Hewlett Road (the car comes out of Cleeve View Road 85 m east of it): our reading of where traced roads meet, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=cheltenham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the start put in the northbound lane of All Saints' Road; the pull-up moved along Severn Road, clear of the cars parked opposite.

Engine limits met (recorded, not changed): the planner's way stops 70 m up All Saints' Road from the Hewlett Road mini-roundabout (a very sharp right turn there), so the route comes back by Fairview Road, Victoria Place and Winstonian Road instead of straight up All Saints' Road, which costs about 300 m of traced road.

New examiner sentences: none (every instruction is one already recorded).

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: background traffic is kept off the side road before Hewlett Road's pedestrian (a car pulled out ahead there and
turned off in the middle of the moment), and further out round the pedestrian.
