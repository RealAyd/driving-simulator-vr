# Lowestoft (Mobbs Way) decision route

**Evidence weak: 50% of the length is on traced roads (under 60%), from one source with 9 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 127) from the Lowestoft (Mobbs Way) test
centre, Unit 3 Oakland House Business Centre, Mobbs Way, Oulton Broad, Lowestoft NR32 3AL (gov.uk's Find a driving test
centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/lowestoft-mobbs-way-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (Gorleston Road and Mobbs Way 9, Millennium Way,
Oulton Road and Yarmouth Road 6, Bridge Road, Flixton Road and Hall Lane 5). So every road is *likely*, none
*confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were
not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On Mobbs Way outside the business centre (52.487086, 1.714837), heading east; the drive ends in
the centre's way in (52.486407, 1.715322), named "Driving Test Centre" in `osm-patches.json` (*our reading* of the map:
the way in nearest DVSA's position).

## Gorleston Road and Millennium Way (scene `lowestoft-mobbs-way-route-1`, 3.4 km)

Along Mobbs Way, left on to Gorleston Road, right along Gloucester Avenue to Snape Drive, right on to Oulton Road, the
first exit at the roundabout on to Millennium Way, left at the lights on to Somerleyton Road, left down Pound Farm
Drive, right on to Gloucester Avenue, left on to Gorleston Road, right into Mobbs Way, and into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Mobbs Way on to Gorleston Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Gloucester Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Gloucester Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, left turn: Oulton Road at the Millennium Way roundabout, first exit, on to Millennium Way | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 6 | Traffic lights, left turn: Millennium Way, left at the lights on to Somerleyton Road | The lights at red, then green | Mirrors, signal left; stop at the line; look right and left, go on green |
| 7 | Emerging right: Pound Farm Drive on to Gloucester Avenue | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Gorleston Road into Mobbs Way | An orange car coming along Gorleston Road | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (7), a pedestrian stepping out (2), the pull-up and move-off pair (3, 4), a
roundabout (5), traffic lights with a left turn (6) and a right turn across oncoming traffic (8). **Not here: a
mini-roundabout and a pedestrian crossing**: the Gorleston Road crossing and mini-roundabouts are on the stretches
north and south of the loop.

**Known junctions** (4 of 8 challenges, at 3 places): Mobbs Way at Gorleston Road (1, 8), the Millennium Way roundabout
(5) and the Millennium Way lights (6), on traced roads (*our reading*: the source names roads, not junctions).

**Why this loop.** Staying on Gorleston Road up to the Hall Lane roundabout would have more traced road, a crossing and a
second roundabout, but the planner cannot get round that roundabout to or from Somerleyton Road. The way south by
Normanston Drive and Peto Way is under half on traced roads. A piece of Gloucester Avenue and of Gorleston Road is
driven twice, out and back.

**Challenge positions** (lat, lon): 1 52.487578, 1.718184; 2 52.489430, 1.719981; 3 and 4 52.489847, 1.725154;
5 52.488276, 1.727328; 6 52.493128, 1.726786; 7 52.489530, 1.720365; 8 52.487648, 1.718326.

### Checker

`node tools/centres/check_route.mjs lowestoft-mobbs-way-1`: 3.4 km; **50%** on likely roads (Millennium Way 558 m, Mobbs
Way 469 m, Gorleston Road 389 m, Oulton Road 274 m); 4 of 8 at known junctions; spacing met (closest 318 m, the pull-up
and move-off pair aside); the review checks pass (gaps of 2.6 to 3.0 s where going is marked dangerous). All rules met.

### Drive

**Six drive checks running; not yet complete. Unlisted until they pass.**

No new examiner sentences: every instruction is one already recorded.
