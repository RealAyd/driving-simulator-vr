# Isle of Skye (Portree) decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 238) from the Isle of Skye (Portree) test centre, Portree GVTS, Industrial Estate, Home Farm Road, Lisigarry Place, Portree, IV51 9BD.
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/isle-of-skye-portree-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces name Bridge Road 15, Dunvegan Road 15, Home Farm Road 15, Ionad na Liseagaraidh 15, Woodpark Road 15, Rathad nan Ciobairean 14, Blaven Road 13, Struan Road 13. In all 0 roads are *confirmed* (two sources) and 8 *likely* (one).

**Start and finish.** On Ionad na Liseagaraidh by the test centre, heading out to the A87; the drive ends back on Dunvegan Road, 200 m short of it. Start 57.41999, -6.20957; end 57.41773, -6.21046.

## Woodpark Road and Home Farm Road (scene `isle-of-skye-portree-route-1`, 3.2 km)

Left on to the A87, on along Woodpark Road from the Dunvegan Road roundabout, the third exit at the Woodpark Road roundabout, round the small roundabout into Rathad nan Ciobairean, left along Home Farm Road and Park Road, right through Somerled Square, right on to Bridge Road, right at the lights into Dunvegan Road, and on at the roundabout.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Ionad na Liseagaraidh on to A87 | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Woodpark Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Roundabout, right: Woodpark Road at the Woodpark Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pedestrian stepping out: Home Farm Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Somerled Square on to Bridge Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Traffic lights, right: Bridge Road on to Dunvegan Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 7 | Pull up on Dunvegan Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging left (1) and right (5), pedestrians stepping out (2, 4), a roundabout (3), traffic lights, turning right (6), and the pull-up and move-off pair (7, 8). **Not here:** a pedestrian crossing as a challenge (the signal crossings are at the Bridge Road lights and 130 m past them, too close to the lights) and a right turn across oncoming traffic from a main road (the one on this loop faces a dead end).

**Known junctions** (4 of 8): Ionad na Liseagaraidh at the A87 (1); Woodpark Road roundabout (3); Somerled Square at Bridge Road (5); Bridge Road lights (6) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.41933, -6.21134; 2 57.41719, -6.20862; 3 57.41908, -6.20445; 4 57.41641, -6.19847; 5 57.41276, -6.19532; 6 57.41307, -6.20048; 7 57.41592, -6.20864; 8 57.41594, -6.20867.

### Checker

`node tools/centres/check_route.mjs isle-of-skye-portree-1`: 3.2 km; **85%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 312 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Dunvegan Road 964 m, Home Farm Road 711 m, Woodpark Road 415 m, Bridge Road 342 m, Ionad na Liseagaraidh 161 m, Rathad nan Ciobairean 155 m, residential-5082916 101 m, Somerled Square 86 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: "At the lights, turn right, please.".
