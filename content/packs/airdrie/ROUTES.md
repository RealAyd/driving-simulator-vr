# Airdrie decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 88) from the Airdrie test centre,
7 Aitchison Street, Sword Street, Airdrie ML6 0DA (gov.uk's Find a driving test centre, checked 22 December 2026: 7 Aitchison Street, Sword Street, Airdrie, ML6 0DA, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/airdrie-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 20 recorded traces (routes last updated 29 October 2024). Its page lists
the eight roads used most, with the number of traces on each: Aitchison Street 20, Alexander Street 19, High Street 19, Deedes Street 17, Main Street 15, Carlisle Road 14, Rawyards Roundabout 14, Aitken Street 13. So every road is *likely*, none *confirmed*.
The traces are the oldest of this batch (two years). Six of the eight are in the scene; the route uses four (Alexander Street 1,122 m, Aitchison Street 577 m, Deedes Street 306 m, High Street 260 m). Carlisle Road and the Rawyards roundabout are north-east of the scene and were not placed. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (55.86673, -3.98890) is on Aitchison Street by Sword Street. The drive starts on Aitchison Street beside it (55.86660, -3.98912) and ends on Aitchison Street at Wilson Street, 90 m short of the start (55.86713, -3.98766). Not checked on imagery from this machine.

## Aitchison Street and Alexander Street (scene `airdrie-route-1`, 3.7 km)

South-west down Aitchison Street to the lights where it joins Alexander Street, on along Alexander Street and Deedes Street, left at the Main Street lights, back by Kippen Street, Martyn Street and Kennedy Drive, right on to Deedes Street and east along Alexander Street to the Stirling Street roundabout, along Stirling Street, left at the lights up Bank Street and South Bridge Street, and left at the lights along High Street to Aitchison Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, ahead: Aitchison Street, the Alexander Street lights | The lights at red, then green | Interior mirror, slow down; wait at the line; look right and left, go on green |
| 2 | Pedestrian crossing (signals): Deedes Street | A pedestrian crossing, the lights at red | Interior mirror, slow down; wait; look both ways along the crossing, go |
| 3 | Pull up on Kippen Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Kennedy Drive on to Deedes Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: Alexander Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Traffic lights, left turn: Stirling Street on to Bank Street | The lights at red, then green | Mirrors, signal left; wait at the line; look right and left, go on green |
| 8 | Traffic lights, left turn: South Bridge Street on to High Street | The lights at red, then green | Mirrors, signal left; wait at the line; look right and left, go on green |

**The mix**: traffic lights ahead (1) and with a left turn (7, 8), a signal pedestrian crossing (2), the pull-up and move-off pair (3, 4), emerging right (5), a pedestrian stepping out (6). **Not here: a roundabout or mini-roundabout challenge, emerging left and a right turn across oncoming traffic.** The Stirling Street roundabout is driven but not tested: the traffic that would come from the right there comes off an unnamed road (the A89) the planner cannot drive, so it could not be staged. A second route should carry the roundabout and the missing turns.

### Checker

`node tools/centres/check_route.mjs airdrie-1`: 3.7 km; **61%** on likely roads (Alexander Street 1,122 m, Aitchison Street 577 m, Deedes Street 306 m, High Street 260 m); 3 of 8 at
known junctions (1, the lights where Aitchison Street joins Alexander Street, 5, where Kennedy Drive comes out by Alexander Street and Deedes Street, and 8, the High Street lights: all our reading of junctions on traced roads, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=airdrie-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the pull-up moved along Kippen Street, clear of the cars parked opposite (the cyclist passed within reach of one).

Engine limits met (recorded, not changed): the planner will not turn from Aitchison Street back east on to Alexander Street (the two meet at a sharp angle), nor drive the unnamed A89 at the Stirling Street roundabout.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
