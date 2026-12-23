# Bridlington decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 167) from the Bridlington test centre,
Units 23 and 24 Enterprise Way, Bessingby Industrial Estate, Bridlington YO16 4SF (gov.uk's Find a driving test
centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/bridlington-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 7 recorded traces (Bessingby Road 7, Bessingby Way 7, Enterprise
Way 7, Bessingby Hill 5, Quay Road 5, Saint John's Avenue 5, Station Avenue 5, Bempton Lane 4). So every road is
*likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots
and were not read. Seven traces is a thin base: the roads are likely, but the counts could move with more traces.

**Start and finish.** On Enterprise Way by the test centre (54.081235, -0.211914); the drive ends on Enterprise Way
about 35 m short of it (54.081305, -0.211415), where the planner's last leg stops.

## Bessingby Way and Quay Road (scene `bridlington-route-1`, 3.0 km)

Enterprise Way, left on to Bessingby Way, right at the roundabout on to Bessingby Road, left along Saint John's
Avenue, right on to Quay Road, ahead at the small roundabout, along Station Avenue and Station Road, right at the
lights on to Hilderthorpe Road and Bessingby Road, left at the roundabout on to Bessingby Way, and right into
Enterprise Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, turn right (second exit): Bessingby Way at the Bessingby Road roundabout, right, the second exit, on to Bessingby Road | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 2 | Pull up on Saint John's Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Saint John's Avenue on to Quay Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Pedestrian crossing (signals): Quay Road | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 6 | Traffic lights, right turn: Station Road, right at the lights on to Hilderthorpe Road | The lights at red, then green | Mirrors, signal right; stop at the line; look right and left, go on green |
| 7 | Pedestrian stepping out: Bessingby Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Bessingby Way into Enterprise Way | A black car coming along Bessingby Way | Mirrors, signal right; wait; check in, go |

**The mix**: a large roundabout (1), the pull-up and move-off pair (2, 3), emerging right (4), a signal crossing (5),
traffic lights turning right (6), a pedestrian stepping out (7) and a right turn across oncoming traffic (8). **Not
here: a mini-roundabout and emerging left**: the scene has no mini-roundabout on the traced roads; the left out of
Enterprise Way is driven without a challenge (it is within 300 m of the roundabout).

**Known junctions** (3 of 8): Bessingby Way at the Bessingby Road roundabout (1), Saint John's Avenue at Quay Road (4)
and Enterprise Way at Bessingby Way (8), where traced roads meet (*our reading*: the source names roads, not
junctions).

**Challenge positions** (lat, lon): 1 54.083323, -0.208853; 2 and 3 54.086156, -0.206889; 4 54.087206, -0.202238; 5
54.085645, -0.199259; 6 54.082998, -0.201840; 7 54.083106, -0.206827; 8 54.081378, -0.210222.

### Checker

`node tools/centres/check_route.mjs bridlington-1`: 3.0 km; 93% on likely roads by the checker. **84% counting only
the traced roads themselves**: the checker reads Station Road (277 m) as Station Avenue. 3 of 8 at known junctions;
closest challenges 301 m apart, the pull-up and move-off pair aside. All rules met.

### Drive

`ROUTES=bridlington-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on Saint John's Avenue: the nearest junction mouth is 50 m behind across the road, no bus stop
within 60 m, about 0.4 m from the kerb. **The waiting pauses** were each looked at in the built app on an 844 x 390
phone screen: every road user waited for is in the picture, clear of the panel.

Fixed on the way, all from traffic patterns 4 and 14: background traffic is kept out of the S-bend on Saint John's
Avenue, the split of Quay Road before its small roundabout and the splits either side of the Bessingby Road roundabout
until the car is through, where it had stood facing another car. The oncoming car at Enterprise Way keeps nearer its
own kerb, and one parked car there is left out (`src/decision/kerbClear.json`).

No new examiner sentences: every instruction is one already recorded.
