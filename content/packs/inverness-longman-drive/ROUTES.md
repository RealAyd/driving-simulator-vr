# Inverness (Longman Drive) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 164) from the Inverness (Longman
Drive) test centre, 4 Longman Drive, Inverness IV1 1SU (gov.uk's Find a driving test centre, read 22 December 2026).
Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/inverness-longman-drive-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Longman Drive 15, Henderson Drive 13,
Henderson Road 13, Shore Street 13, Lotland Street 12, Chapel Street 10, Shore Street Roundabout 10, Raigmore
Interchange 9). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the
single-route pages are closed to robots and were not read. routepov.com's page still prints an address on Seafield
Road (IV1 1SG). Longman Drive is on all 15 traces and Seafield Road is not among the eight roads used most, so the
traces are read as starting from the current site on Longman Drive.

**Start and finish.** On Longman Drive by the test centre (57.492905, -4.229867); the drive ends on Longman Drive
about 70 m past the start (57.493113, -4.228693), where the planner's last leg stops.

## Longman Drive and Henderson Drive (scene `inverness-longman-drive-route-1`, 2.4 km)

East along Longman Drive, right at the end, right into Henderson Drive, right on to Henderson Road, right on to
Lotland Street, right on to Longman Drive, and right again back to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Longman Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Emerging right: the road from the test centre on to Longman Drive | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Right turn across oncoming traffic: Longman Drive into Henderson Drive | A blue car coming along Longman Drive | Mirrors, signal right; wait; check in, go |
| 4 | Pedestrian stepping out: Henderson Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Henderson Road on to Lotland Street | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Emerging right: Lotland Street on to Longman Drive | An orange car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pull up on Longman Drive | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: pedestrians stepping out (1, 4), emerging right (2, 5, 6), a right turn across oncoming traffic (3) and
the pull-up and move-off pair (7, 8). **Not here: traffic lights, a roundabout, a mini-roundabout, a crossing and
emerging left**: the traced roads by the centre are the industrial estate, which has none of them. The nearest are on
Shore Street and Longman Road, and the scene has no loop to them that keeps to traced roads. The loop is clockwise, so
every turn is a right.

**Known junctions** (3 of 8): Longman Drive at Henderson Drive (3), Henderson Road at Lotland Street (5) and Lotland
Street at Longman Drive (6), where traced roads meet (*our reading*: the source names roads, not junctions).

**Challenge positions** (lat, lon): 1 57.493194, -4.228286; 2 57.494947, -4.223969; 3 57.493184, -4.220869; 4
57.490567, -4.223014; 5 57.488655, -4.226910; 6 57.488908, -4.231927; 7 and 8 57.491866, -4.232037.

### Checker

`node tools/centres/check_route.mjs inverness-longman-drive-1`: 2.4 km; **100%** on likely roads (Longman Drive 1,355
m, Henderson Drive 525 m, Lotland Street 375 m, Henderson Road 183 m); 3 of 8 at known junctions; closest challenges
308 m apart, the pull-up and move-off pair aside. All rules met.

### Drive

`ROUTES=inverness-longman-drive-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6
of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip
ahead), run after the last change. **Listed.**

**The pull-up** is on the open stretch of Longman Drive: no junction mouth, bus stop or parked car within 60 m, about
0.2 m from the kerb. **The waiting pauses** were each looked at in the built app on an 844 x 390 phone screen: every
road user waited for is in the picture, clear of the panel.

Fixed on the way: background traffic is kept out of the end of Henderson Drive while the car turns there (traffic
pattern 14 had the two stand facing each other).

No new examiner sentences: every instruction is one already recorded.
