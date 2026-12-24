# St Albans decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 84) from the St Albans test centre,
Beauver House, 6 Bricket Road, St Albans AL1 3JX (gov.uk's Find a driving test centre, checked 22 December 2026: Beauver House, 6 Bricket Road, St Albans, AL1 3JX, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/st-albans-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (routes last updated 3 November 2026). Its page lists
the eight roads used most, with the number of traces on each: Bricket Road 15, Hatfield Road 13, Victoria Street 13, London Road 7, St Peter's Street 7, Holywell Hill 6, Marlborough Road 6, St Stephen's Hill 6. So every road is *likely*, none *confirmed*.
All eight are in the scene; the route uses five of them (London Road 680 m, Victoria Street 469 m, St Peter's Street 317 m, Bricket Road 214 m, Hatfield Road 200 m). fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** Tests leave from and return to the centre's car park on Bricket Road (gov.uk's pin, 51.75305, -0.33463; not checked on imagery from this machine). The drive starts and ends on Bricket Road beside it (51.75290, -0.33517).

## St Peter's Street and London Road (scene `st-albans-route-1`, 2.5 km)

North up Bricket Road and Upper Marlborough Road, left at the mini-roundabout on to Hatfield Road, round the St Peter's Street roundabout and south down St Peter's Street and Chequer Street, left at the lights on to London Road, on past the Lattimore Road lights, left at the mini-roundabout up Alma Road, left at the lights along Victoria Street, and right into Bricket Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, turn left: Upper Marlborough Road at the Hatfield Road mini-roundabout | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Pedestrian crossing (signals): St Peter's Street | A pedestrian crossing, the lights at red | Interior mirror, slow down; wait; look both ways along the crossing, go |
| 3 | Pedestrian stepping out: London Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Traffic lights, ahead: London Road, the Lattimore Road lights | The lights at red, then green | Interior mirror, slow down; wait at the line; look right and left, go on green |
| 5 | Pull up on Alma Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, ahead: Victoria Street, the Lattimore Road lights | The lights at red, then green | Interior mirror, slow down; wait at the line; look right and left, go on green |
| 8 | Right turn across oncoming traffic: Victoria Street into Bricket Road | An oncoming blue car | Mirrors, signal right; wait for the oncoming car; check the side road, turn |

**The mix**: a mini-roundabout (1), a signal pedestrian crossing (2), a pedestrian stepping out (3), traffic lights ahead (4, 7), the pull-up and move-off pair (5, 6), a right turn across oncoming traffic (8). **Not here: a roundabout challenge, emerging left and emerging right.** The St Peter's Street roundabout is driven through but is 200 m after challenge 1; every other junction on the loop is lights or a mini-roundabout. A second route should carry the emerging turns (Bricket Road on to Victoria Street, Marlborough Road on to London Road).

### Checker

`node tools/centres/check_route.mjs st-albans-1`: 2.5 km; **76%** on likely roads (London Road 680 m, Victoria Street 469 m, St Peter's Street 317 m, Bricket Road 214 m, Hatfield Road 200 m); 2 of 8 at
known junctions (1, at the Hatfield Road mini-roundabout where the way from Bricket Road joins it, and 8, where Victoria Street meets Bricket Road: both our reading of where traced roads meet, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=st-albans-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Engine limits met (recorded, not changed): the scene has no stop line on Chequer Street at the London Road, Holywell Hill and High Street lights (the map's signals are on the other three arms), so the left turn there is driven but cannot be a lights challenge.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
