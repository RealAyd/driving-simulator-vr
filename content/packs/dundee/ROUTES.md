# Dundee decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 106) from the Dundee test centre,
Block 23B, Kilspindie Place, Dunsinane Industrial Estate, Dundee DD2 3QH (gov.uk's centre finder, read 22 December
2026). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/dundee-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 35 recorded traces (Dunsinane Avenue 34, King's Cross Road 33,
Kilspindie Road 30, Kingsway West 29, Coupar Angus Road 27, Harefield Road 22, Carlunie Road and Kilspindie Street 19).
So every road is *likely*, none *confirmed*.

## Dunsinane Avenue and Harefield Road (scene `dundee-route-1`, 3.9 km)

Left out of Kilspindie Place on to Kilspindie Road, right on to Dunsinane Avenue, right on to King's Cross Road, right
at the Harefield Road lights, west along Harefield Road, round the junction on to Coupar Angus Road, north to the
roundabout, right on to Dunsinane Avenue, right into Carlunie Road, left into Kilspindie Street, left on to Kilspindie
Road and left into Kilspindie Place. It ends at the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left: Kilspindie Place on to Kilspindie Road | A white car from the right | Look right, signal left, give way; look right and left, go |
| 2 | Emerging right: Dunsinane Avenue on to King's Cross Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, right turn: King's Cross Road on to Harefield Road | The lights, red then green | Mirrors, signal right; wait at the red; look right and left, go on the green |
| 4 | Pedestrian crossing: the signal crossing on Harefield Road | A pedestrian crossing on the red | Interior mirror, slow; wait; check both ways, go |
| 5 | Roundabout, turn right (second exit): Coupar Angus Road on to Dunsinane Avenue | A red car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Pull up on Dunsinane Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Dunsinane Avenue into Carlunie Road | A grey car coming along Dunsinane Avenue | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (2), traffic lights (3), a pedestrian crossing (4), a roundabout (5), the
pull-up and move-off pair (6, 7) and a right turn across oncoming traffic (8). **Not here: a mini-roundabout**: the
scene's only one is on a private service road off King's Cross Road, not on a traced road.

**Known junctions** (5 of 8, all *our reading*: places where traced roads meet): the centre's way out on to Kilspindie
Road (1), Dunsinane Avenue's end on King's Cross Road (2), the King's Cross Road and Harefield Road lights (3), the
Coupar Angus Road and Dunsinane Avenue roundabout (5), and Carlunie Road's end on Dunsinane Avenue (8).

**Driven through without a challenge**: the small roundabout on Harefield Road west of the lights (150 m after
challenge 3, inside the 300 m spacing), the second signal crossing on Harefield Road, the one-way junction where
Harefield Road meets Coupar Angus Road and Liff Road, and the signal crossings on Coupar Angus Road and Dunsinane
Avenue.

### Checker

`node tools/centres/check_route.mjs dundee-1`: 3.9 km; **95%** on likely roads (Dunsinane Avenue 918 m, Coupar Angus
Road 792 m, Harefield Road 754 m, King's Cross Road 594 m, Kilspindie Road 420 m, Carlunie Road 147 m, Kilspindie
Street 112 m; Kilspindie Place, the centre's own road, is the rest); 5 of 8 at known junctions; spacing met (closest
304 m, the pull-up and move-off pair aside). All rules met, the new review checks included.

### Drive

`ROUTES=dundee-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (the two authoring checks pass; the
four drives fail on one thing). **Unlisted**: the route files, scene and this pack are kept, and the route is not in
`src/decision/routes/index.ts`, `sim/index.html`, `src/decision/routeCentres.ts` or `tests/unit/decision.test.ts`.

**Why.** The roundabout where Coupar Angus Road meets Dunsinane Avenue (challenge 5) is a small one, 9 m to the middle
of its carriageway, with bollards on its splitters. On the way off on to Dunsinane Avenue the planned lane passes
within the car's width of the bollard on the Dunsinane Avenue splitter (on the right), and the corner of the pavement
is 1.2 m to the left of it a metre or two earlier: the known roundabout lane path limit. The car cuts that corner by
about 1.2 m as it leaves, so in every drive its middle is over the pavement's corner for 0.2 s (12 frames, at
(-530.0, -334.2) in the scene). Everything before that check passes in all four drives: every pause as depicted, each
road user at its point, nothing closer than 2.2 m. The checks after it (red lights, fixed things hit, the end of the
route) were not reached, so they are not known.

Tried, in the route only (`shifts`; the engine is not ours to change here):

1. The line 0.95 m left past the bollard (clear of it on the planned lane): the car's middle was over the pavement's
   corner for 0.7 s (42 frames, at (-530.2, -335.1)).
2. The line eased 0.5 m left only after the way off, as the route has it now: 0.2 s (12 frames).

The room between the bollard and the pavement's corner is about 0.3 m for the car's middle, less than the difference
between the planned lane and where the car runs. Next to try, once the roundabout lane path is fixed (another session
has it), or by hand: the line about 0.3 m to the right from (-531.9, -335.2) to (-528.3, -331.9), which should bring
the car inside the corner; whether it then clears the bollard needs a drive. There is no other way back from Coupar
Angus Road on the map (Kilspindie Road stops short of it), and the other way round the loop meets both bollards.

Fixed on the way (in the route): the Harefield Road lights are mapped as one set with the crossing on the way out of
the junction, so the whole set is held (`lightsAll`); with only the car's own light held, the car stood at that
crossing's red for good. The stops at the lights and at the signal crossing are 6 m before the stop line, where the
car stops for a red light by itself (3 m before, the car stopped short of the point and the decision never came).
The car's line is kept 0.4 m left past the bollard on the way in to the roundabout.

Drive runs: four (two stopped early, at the lights; two complete).

**22 December 2026, still unlisted.** The car is eased 0.5 m right round the tight left turn at (25, -204) in the scene, whose inside corner its middle crossed. With `claude/roundabout-lane-fix` merged in a scratch copy the drive is **6 of 6**; without that fix it still leaves the road at the Dunsinane Avenue roundabout. List it once the fix is merged and the six checks pass there.
