# Scarborough decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 168) from the Scarborough test centre,
10/11 Falsgrave Community Resource Centre, Seamer Road, Scarborough YO12 4AY (gov.uk's Find a driving test centre,
read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/scarborough-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 27 recorded traces (Seamer Road 27, Falsgrave Road 18, Filey Road
18, Seamer Road Corner 18, Ramshill Road 13, Lismore Road 12, Queen Margaret's Road 12, Hinderwell Road 11). So every
road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to
robots and were not read.

**Start and finish.** On Lismore Road, about 40 m before the test centre (so there is room for the lights to be the
first challenge) (54.261873, -0.417512); the drive ends on Lismore Road just past the test centre, short of the Seamer
Road lights (54.261459, -0.416598), where the planner's last leg stops.

## Seamer Road and Hinderwell Road (scene `scarborough-route-1`, 2.6 km)

Lismore Road, left at the lights on to Seamer Road, north past Queen Margaret's Road, left into Asquith Avenue, right
along Quarry Mount, right along Rosebery Avenue, right on to Seamer Road, right into Hinderwell Road, and by Blueberry
Way and Phoenix Drive back to Lismore Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left turn: Lismore Road, left at the lights on to Seamer Road | The lights at red, then green | Mirrors, signal left; stop at the line; look right and left, go on green |
| 2 | Pull up on Seamer Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Left turn, someone crossing the side road: Seamer Road into Asquith Avenue | A pedestrian crossing the end of Asquith Avenue | Mirrors, signal left; wait; look in and left mirror, go |
| 5 | Emerging right: Rosebery Avenue on to Seamer Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: Seamer Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Right turn across oncoming traffic: Seamer Road into Hinderwell Road | A blue car coming along Seamer Road | Mirrors, signal right; wait; check in, go |
| 8 | Pedestrian stepping out: Hinderwell Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: traffic lights turning left (1), the pull-up and move-off pair (2, 3), a left turn with someone crossing
the side road (4), emerging right (5), pedestrians stepping out (6, 8) and a right turn across oncoming traffic (7).
**Not here: a roundabout, a mini-roundabout, a crossing on its own and emerging left**: the only two circles in the
scene are in the retail park; the signal crossings are part of the Queen Margaret's Road and Lismore Road lights.

**Known junctions** (4 of 8): the Lismore Road lights at Seamer Road (1) and Seamer Road at Hinderwell Road (7), where
traced roads meet, and Asquith Avenue (4) and Rosebery Avenue (5) at Seamer Road, which every trace uses (*our
reading*: the source names roads, not junctions).

**Challenge positions** (lat, lon): 1 54.261479, -0.416795; 2 and 3 54.264424, -0.416129; 4 54.268981, -0.415962; 5
54.270263, -0.415850; 6 54.267805, -0.416117; 7 54.265280, -0.416351; 8 54.262824, -0.418469.

### Checker

`node tools/centres/check_route.mjs scarborough-1`: 2.6 km; 75% on likely roads (Seamer Road, Hinderwell Road and
Lismore Road); 5 of 8 at known junctions, as it also counts the Seamer Road pedestrian (6), who is near one; closest
challenges 302 m apart, the pull-up and move-off pair aside. All rules met.

### Drive

`ROUTES=scarborough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on a straight of Seamer Road: no junction mouth, bus stop or parked car within 60 m, 0.4 m from the
kerb. **The waiting pauses** were each looked at in the built app on an 844 x 390 phone screen: every road user waited
for is in the picture, clear of the panel.

Fixed on the way: the car's line at the last left turn, by Phoenix Drive, was moved 0.6 m off the pavement, and the
oncoming car at Hinderwell Road keeps nearer its own kerb.

No new examiner sentences: every instruction is one already recorded.
