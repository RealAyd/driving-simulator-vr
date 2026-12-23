# Halifax decision route

**Evidence weak: 56% of the length is on traced roads (under 60%), from one source with only 5 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 124) from the Halifax test centre,
11 Cross Street West, Pellon, Halifax HX2 0HA (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/halifax-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 5 recorded traces (Cross Street West, Pellon Lane and Pellon New
Road 5, Moor End Road and Stretchgate Lane 3, Aachen Way, Broad Street and Burnley Road 2). So every road is *likely*,
none *confirmed*, and five traces is thin. Only the eight roads used most are published; the single-route pages are
closed to robots and were not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On Cross Street West outside the test centre (53.729918, -1.891353), heading north; the drive
ends on Cross Street West 25 m north of there (53.730152, -1.891533), having come back up it from Stretchgate Lane.
The map has no separate way in for the centre.

## Moor End Road and Stretchgate Lane (scene `halifax-route-1`, 2.4 km)

North up Cross Street West, right on to Pellon New Road, left into Spring Hall Lane and left along Mount Pellon, right
on to Pellon New Road, on along Moor End Road, left into Ryecroft Lane, left at the Rye Lane mini-roundabout, along Rye
Lane, left into Highroad Well Lane, the second exit at the Stretchgate Lane mini-roundabout, along Stretchgate Lane and
left up Cross Street West.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Cross Street West on to Pellon New Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Pellon New Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Emerging right: Mount Pellon on to Pellon New Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on Moor End Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Mini-roundabout, left turn: Ryecroft Lane at the Rye Lane mini-roundabout, left on to Rye Lane | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Mini-roundabout, right: Highroad Well Lane at the Stretchgate Lane mini-roundabout, the second exit, right on to Stretchgate Lane | An orange car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Pedestrian stepping out: Stretchgate Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging right (1, 3), pedestrians stepping out (2, 8), the pull-up and move-off pair (4, 5) and two
mini-roundabouts, a left turn (6) and the second exit (7). **Not here: traffic lights, a large roundabout, a
pedestrian crossing, a right turn across oncoming traffic and emerging left.** The nearest lights are on Queen's Road,
700 m east of the loop along Pellon Lane; the scene's one signal crossing and its one roundabout are on Hanson Lane,
which no trace names; a loop taking them in falls under half on traced roads (the best found was 48%). The loop is
driven anticlockwise so that it comes back up Cross Street West from its one-way end at Stretchgate Lane, which makes
its turns off the main roads left turns.

**Known junctions** (3 of 8): Cross Street West at Pellon New Road and Moor End Road (1), where three traced roads
meet; Mount Pellon at Pellon New Road (3), on a road every trace uses; and the mini-roundabout at the end of
Stretchgate Lane (7) (*our reading*: the source names roads, not junctions).

**Real layout.** At the Stretchgate Lane mini-roundabout the car comes from Highroad Well Lane: Sandbeds Road is the
first exit, Stretchgate Lane the second. The car it gives way to comes out of Albert Drive, on the right, and crosses
to Sandbeds Road. At the Rye Lane mini-roundabout the car it gives way to comes along Rye Lane from the right.

**Challenge positions** (lat, lon): 1 53.730252, -1.891523; 2 53.729374, -1.886899; 3 53.730118, -1.890502;
4 and 5 53.731457, -1.895199; 6 53.729730, -1.900043; 7 53.729037, -1.895445; 8 53.729277, -1.891245.

### Checker

`node tools/centres/check_route.mjs halifax-1`: 2.4 km; **56%** on likely roads (Moor End Road 486 m, Pellon New Road
384 m, Stretchgate Lane 309 m, Cross Street West 151 m); 3 of 8 at known junctions; spacing met (closest 301 m, the
pull-up and move-off pair aside); the review checks pass (gaps of 2.6 to 3.0 s where going is marked dangerous). All
rules met.

### Drive

`ROUTES=halifax-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

Fixed on the way (in the route): the car's line moved 0.5 m to the right round the corner from Rye Lane into Highroad
Well Lane (a wheel touched the pavement).

No new examiner sentences: every instruction is one already recorded.

## Review corrections (22 December 2026)

Challenge 7: Stretchgate Lane is the second exit but lies about 55 degrees to the right (Sandbeds Road is ahead), so the right answer is now a right signal; before, a right signal was marked serious.

The drive test now stands the parked cars where the app does (it had another set). The car met at the Rye Lane mini-roundabout drives out round a car parked on its way there.
