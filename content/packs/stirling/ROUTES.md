# Stirling decision route

One "Decisions only" practice route (the build-all order, row 142) from the Stirling test centre, Government
Buildings, 2 St Ninians Road, Stirling FK8 2HF (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/stirling-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (St Ninians Road 15, Wellgreen Road 11, Dumbarton Road 9, Newhouse 9,
Randolph Terrace 9, Wellgreen 9, Main Street 8, Raploch Road 8 (of 15)); drivingtesttips.biz (free route sheets;
intensivelessons.co.uk repeats them, counted once). Every source is about the present site.

## Newhouse, Burghmuir Road and Wellgreen Road (scene `stirling-route-1`, 3.8 km)

South along St Ninians Road and Newhouse, ahead at the Clifford Road mini-roundabout, over the Randolph Terrace
crossing to Main Street and Borestone Crescent, left at the St Ninians roundabout, north up Burghmuir Road over its
crossings and through the Linden Avenue roundabout, left at the Craigs Roundabout on to Wellgreen and Wellgreen Road,
left at the lights and back down St Ninians Road.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Mini-roundabout, ahead: St Ninians Road at the Clifford Road mini-roundabout, ahead on to Newhouse | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 56.10908, -3.93954 |
| 2 | Pedestrian crossing: Randolph Terrace, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 56.10614, -3.94060 |
| 3 | Pulling up on the left: Main Street, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 56.10368, -3.93956 |
| 4 | Moving off: Main Street, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 56.10347, -3.93945 |
| 5 | Roundabout, turn left (first exit): Borestone Crescent at the St Ninians roundabout, left on to Burghmuir Road | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 56.10033, -3.93785 |
| 6 | Pedestrian crossing: Burghmuir Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 56.10449, -3.93443 |
| 7 | Roundabout, turn left (first exit): Burghmuir Road at the Craigs Roundabout, left on to Wellgreen | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 56.11506, -3.93274 |
| 8 | Traffic lights, left turn: Wellgreen Road, left at the lights on to St Ninians Road | Red lights, then green | Mirrors, signal left; stop at the line; look right and left, go | 56.11511, -3.93706 |

Starts at 56.11040, -3.93879, ends at 56.11121, -3.93853. It ends on St Ninians Road about 100 m short of the centre,
where the planner stops (the map has no way in to turn into).

**The mix**: a mini-roundabout (1), two signal crossings (2, 6), the pull-up and move-off pair (3, 4), two large
roundabouts (5, 7) and a left turn at lights (8). **Not here: a right turn across traffic, or emerging left or
right**: the traced roads meet at roundabouts and lights, and the loops with side-road junctions (Torbrex Road, Cedar
Avenue) had under 30% of their length on traced roads.

**Speed limits**: 30 mph throughout, but 40 mph on Burghmuir Road between its second crossing and the Linden Avenue
roundabout (no challenge there).

**Known junctions** (5 of 8): St Ninians Road at Clifford Road mini-roundabout (1); Randolph Terrace signal crossing
(2); St Ninians roundabout (Borestone Crescent, Burghmuir Road) (5); Craigs Roundabout (Burghmuir Road, Wellgreen)
(7); Wellgreen Road and St Ninians Road lights (8).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs stirling-1`: 3.8 km; **88%** on confirmed or likely roads, **43%** on the roads the traces use most; 5 of 8 at known junctions. All rules met. Roads: Burghmuir Road 1709 m, St Ninians Road 584 m, Newhouse 368 m, Borestone Crescent 332 m, Wellgreen Road 251 m, Randolph Terrace 183 m, Main Street 176 m, Wellgreen 97 m.

### Drive

`ROUTES=stirling-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

No position had to be moved after the first drive. The camera at the give way lines is turned further right than on
earlier routes, so the car waited for is in the picture.
