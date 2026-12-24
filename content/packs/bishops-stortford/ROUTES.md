# Bishops Stortford decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 86) from the Bishops Stortford test centre,
South Road, Bishops Stortford CM23 3JQ (gov.uk's Find a driving test centre, checked 22 December 2026: South Road, Bishops Stortford, CM23 3JQ, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bishops-stortford-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (routes last updated 21 July 2026). Its page lists
the eight roads used most, with the number of traces on each: London Road 15, South Road 15, Bishop's Stortford Bypass 9, Latchmore Bank 7, Pig Lane 7, South Street 7, Stansted Road 7, Church Road 6. So every road is *likely*, none *confirmed*.
Four of the eight are in the scene (London Road, South Road, South Street, Pig Lane); the route uses London Road (1,359 m) and South Road (231 m). The bypass, Latchmore Bank, Stansted Road and Church Road are outside the scene and were not placed. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (51.86130, 0.16439) is on the east side of South Road, at the building the map names as the test centre. The drive starts and ends on South Road beside it (51.86135, 0.16417). Not checked on imagery from this machine.

## London Road and South Road (scene `bishops-stortford-route-1`, 2.6 km)

South down South Road to the roundabout, left up London Road past the Southmill Road junction, the signal crossing and the mini-roundabout, right into Crescent Road, along Avenue Road and Gilbey Avenue, right on to Pine Grove, back by Thorn Grove and Hallingbury Road to the mini-roundabout, left down London Road, and right at the roundabout (second exit) up South Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, turn left (first exit): South Road at the London Road roundabout | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Pedestrian stepping out: London Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Right turn across oncoming traffic: London Road into Crescent Road | An oncoming blue car | Mirrors, signal right; wait for the oncoming car; check the side road, turn |
| 4 | Emerging right: Gilbey Avenue on to Pine Grove | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Pull up on Hallingbury Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: London Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, turn right (second exit): London Road at the London Road roundabout | A red car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: a roundabout with a left turn (1) and with a right turn (8, the same roundabout from another arm, with different traffic to give way to), a pedestrian stepping out (2, 7), a right turn across oncoming traffic (3), emerging right (4), the pull-up and move-off pair (5, 6). **Not here: lights, a mini-roundabout challenge, emerging left and a pedestrian crossing.** The loop has no lights; its signal crossing and mini-roundabout are driven but fall under 300 m from other challenges.

### Checker

`node tools/centres/check_route.mjs bishops-stortford-1`: 2.6 km; **61%** on likely roads (London Road 1,359 m, South Road 231 m); 3 of 8 at
known junctions (1 and 8, the South Road and London Road roundabout, and 3, where Crescent Road leaves London Road: our reading of junctions on traced roads, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=bishops-stortford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **3 of 6** on the last run, with the grey car on Pine Grove going on past the learner. **Unlisted** (the route is kept in the code, with no button). Traffic pattern 4: a background cyclist passes 0.23 m from the car (0.25 m allowed). Pattern 14: held up by traffic, the car is overtaken early by the pull-up's cyclist and each then waits for the other. Skip ahead: a background car passes 0.23 m from the car. An earlier run was 4 of 6: with traffic pattern 14, as the car leaves the Hallingbury Road mini-roundabout for London Road its planned way passes a hand's width from a bus waiting at London Road's give way line (the bus stands for the car; the gap measured 0.2 m against the 0.25 m allowed). With Skip ahead the drive did not reach the end in the time allowed. The rules, the parked-cars check and the right-answers drive pass.

Fixed on the way (in the route): the first version came back by Southmill Road; there the car stood 90 s at the one-way slip on to South Road with traffic pattern 4 and a background car sat in the Southmill Road turn's quiet circle with pattern 14, so the route now comes back down London Road to the roundabout.

Engine limits met (recorded, not changed): the planner will not turn from South Street into Station Road, so the loop north by South Street (a traced road) could not be closed; and it cannot turn at the Avenue Road and Pine Grove crossroads, so the way goes by Gilbey Avenue.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the joins with London Road and the mini-roundabout's narrow exit kept clear of traffic; the cyclist sets off once the car is round the bend.
