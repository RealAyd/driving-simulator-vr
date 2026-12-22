# Stirling decision route

One "Decisions only" practice route (the build-all order, row 142) from the Stirling test centre, Government
Buildings, 2 St Ninians Road, Stirling FK8 2HF (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/stirling-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (St Ninians Road 15, Wellgreen Road 11, Dumbarton Road 9, Newhouse 9,
Randolph Terrace 9, Wellgreen 9, Main Street 8, Raploch Road 8 (of 15)); drivingtesttips.biz (free route sheets;
intensivelessons.co.uk repeats them, counted once). Every source is about the present site.

## Newhouse, Randolph Terrace and Wellgreen Road (scene `stirling-route-1`, 3.3 km)

South along St Ninians Road and Newhouse, ahead at the Clifford Road mini-roundabout, over the Randolph Terrace
crossing, right into Lennox Avenue, round by Berkeley Street and Williamfield Avenue, left back on to Randolph
Terrace, north up Newhouse and St Ninians Road through the Snowdon Place and Wellgreen Road lights to Port Street,
right at the lights into Upper Craigs, right on to Wellgreen and Wellgreen Road, left at the lights and back down St
Ninians Road.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Mini-roundabout, ahead: St Ninians Road at the Clifford Road mini-roundabout, ahead on to Newhouse | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 56.10908, -3.93954 |
| 2 | Right turn across oncoming traffic: Randolph Terrace, right into Lennox Avenue | A blue car coming towards the car | Mirrors, signal right; wait; check the side road, go | 56.10509, -3.94029 |
| 3 | Emerging, left turn: The end of Williamfield Avenue, left on to Randolph Terrace | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go | 56.10435, -3.94007 |
| 4 | Pulling up on the left: Newhouse, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 56.10741, -3.94054 |
| 5 | Moving off: Newhouse, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 56.10763, -3.94046 |
| 6 | Traffic lights, ahead: St Ninians Road, ahead at the Snowdon Place lights | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 56.11145, -3.93858 |
| 7 | Traffic lights, ahead: St Ninians Road, ahead at the Wellgreen Road lights | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 56.11487, -3.93788 |
| 8 | Emerging, right turn: The end of Upper Craigs, right on to Wellgreen | A green car from the right | Mirrors, signal right; look right, give way; look right and left, go | 56.11559, -3.93427 |

Starts at 56.11040, -3.93879, ends at 56.11121, -3.93853. It ends on St Ninians Road about 100 m short of the centre,
where the planner stops (the map has no way in to turn into).

**The mix**: a mini-roundabout (1), a right turn across traffic (2), emerging left (3) and right (8), the pull-up and
move-off pair (4, 5) and two sets of lights (6, 7). **Not here: a large roundabout or a crossing**: the Randolph
Terrace signal crossing is driven over twice, but too close to challenges 2 and 3 for the 300 m spacing, and the large
roundabouts are on Burghmuir Road, which the traces' page does not name.

**Speed limits**: 30 mph on the main roads, 20 mph on Williamfield Avenue, Port Street and Upper Craigs.

**Known junctions** (3 of 8): St Ninians Road at Clifford Road mini-roundabout (1); Randolph Terrace signal crossing
(2); Wellgreen Road and St Ninians Road lights (7).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs stirling-1`: 3.3 km; **80%** on traced roads (the eight the traces use most), 83% on those and the published route sheets' roads; 3 of 8 at known junctions. All rules met. Roads: St Ninians Road 1312 m, Newhouse 742 m, Randolph Terrace 302 m, Upper Craigs 200 m, Wellgreen Road 192 m, Lennox Avenue 141 m, Williamfield Avenue 129 m, Port Street 92 m.

### Drive

`ROUTES=stirling-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: this loop replaces the first one, by Burghmuir Road, which had only 43% on traced roads. The stop at
the end of Upper Craigs moved back 10 m, before Wellgreen; a quiet circle where Berkeley Street meets Williamfield
Avenue; the car's line moved 0.5 m out at the turn into Upper Craigs, where a wheel touched the pavement. The known
junction shown for challenge 2 is the Randolph Terrace crossing 90 m before the turn, not Lennox Avenue itself.
