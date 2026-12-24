# Aberystwyth (Park Avenue) decision route

**56% of the route is on traced roads, under 60%.** Llanbadarn Road, Quebec Road and Ffordd Sulien, about 1.5 km, are the only way back from Heol-y-Bont to the town and are not named by the source.

One "Decisions only" practice route (the build-all order, row 10) from the Aberystwyth (Park Avenue) test centre, Aberystwyth Football Club, Park Avenue, Aberystwyth, SY23 1PG
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/aberystwyth-park-avenue-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 18 recorded traces (routepov.com). Roads used most: Heol-y-Bont and Park Avenue 18, Northgate Street 14, Boulevard St Brieuc and Parc-y-Llyn 13, Alexandra Road, Penglais Road and Rhiw Brialli 12.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Boulevard St Brieuc and Northgate Street (scene `aberystwyth-park-avenue-route-1`, 4.5 km): ready

Right out of the football club and along Boulevard St Brieuc, Parc-y-Llyn and Heol-y-Bont by their two roundabouts, left at the Ffordd Sulien mini-roundabout, through Llanbadarn and along Llanbadarn Road to Northgate Street, by Thespian Street and Alexandra Road to Park Avenue, and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the test centre's road on to Boulevard St Brieuc | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, ahead: Boulevard St Brieuc at the Parc-y-Llyn roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Pull up on Heol-y-Bont | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Mini-roundabout, left: Heol-y-Bont at the Ffordd Sulien mini-roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Zebra crossing: Quebec Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Pedestrian crossing (lights): Northgate Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Park Avenue into the test centre's road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix:** emerging right (1), a roundabout (2), the pull-up and move-off pair (3, 4), a mini-roundabout (5), a zebra crossing (6), a signal crossing (7) and a right turn across traffic (8). Not here: junction lights (the town's lights on the loop are all crossings) and emerging left.

### Checker

`node tools/centres/check_route.mjs aberystwyth-park-avenue-1`: 4.5 km; **56%** on likely roads (Llanbadarn Road 967 m, Boulevard St Brieuc 684 m, Heol-y-Bont 574 m, Park Avenue 413 m, Parc-y-Llyn 404 m, Quebec Road 311 m, Ffordd Sulien 276 m, Alexandra Road 266 m); 5 of 8 at known junctions
(The test centre's way in and out on Park Avenue; Boulevard St Brieuc and Parc-y-Llyn roundabout; Heol-y-Bont and Ffordd Sulien mini-roundabout; The signal crossing on Northgate Street). All rules met.

### Drives

`ROUTES=aberystwyth-park-avenue-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=aberystwyth-park-avenue-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
