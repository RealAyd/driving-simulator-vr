# Macclesfield decision route

**Evidence weak: 54% of the length is on traced roads (under 60%), from one source with 30 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 128) from the Macclesfield test centre,
Unit 4 Bailey Court, Green Street, Macclesfield SK10 1JQ (gov.uk's Find a driving test centre, read 22 December 2026).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/macclesfield-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces (The Silk Road 30, Buxton Road 25, Green Street
24, Hibel Road 23, Cumberland Street 19, London Road 17, Park Lane and Park Street 16). So every road is *likely*, none
*confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were
not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On Green Street outside Bailey Court (53.257934, -2.119978), heading north. **The route ends
short**: on Green Street about 125 m north of the start (53.259062, -2.119659), heading back to the centre, just past
its last turn; the planner has no junction further on to plan to.

## The Silk Road and Churchill Way (scene `macclesfield-route-1`, 3.8 km)

North up Green Street, right along Fountain Street, right down Hallefield Road, right on to Brook Street, right at the
lights on to The Silk Road, left at the Hibel Road roundabout, left at the Churchill Way roundabout, down Churchill Way
through its lights and a small roundabout, left at the Park Street roundabout, left at the lights on to Sunderland
Street, right along Brook Street, left on to The Silk Road, right at the lights on to Buxton Road and right into Green
Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Fountain Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, right turn: Brook Street, right at the lights on to The Silk Road | The lights at red, then green | Mirrors, signal right; stop at the line; look right and left, go on green |
| 3 | Roundabout, left turn: The Silk Road at the Hibel Road roundabout, first exit, on to Hibel Road | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Roundabout, left turn: Hibel Road at the Churchill Way roundabout, first exit, on to Churchill Way | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Pull up on Churchill Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, left turn: Park Street, left at the lights on to Sunderland Street | The lights at red, then green | Mirrors, signal left; stop at the line; look right and left, go on green |
| 8 | Right turn across oncoming traffic: Buxton Road into Green Street | A black car coming along Buxton Road | Mirrors, signal right; wait; check in, go |

**The mix**: a pedestrian stepping out (1), traffic lights turning right (2) and left (7), two roundabouts (3, 4), the
pull-up and move-off pair (5, 6) and a right turn across oncoming traffic (8). **Not here: a pedestrian crossing, a
mini-roundabout and an emerging challenge**: the crossings on these roads are part of junction lights; the scene has no
mini-roundabout on the traced roads; the give-way ends (Hallefield Road, Fountain Street) are within 300 m of the first
two challenges.

**Known junctions** (4 of 8): the Brook Street lights at The Silk Road (2), the Hibel Road (3) and Churchill Way (4)
roundabouts, and Green Street at Buxton Road (8), on traced roads (*our reading*: the source names roads, not
junctions).

**Roads driven twice.** The Silk Road from Brook Street to Buxton Road, and Brook Street's west end, are driven twice
(The Silk Road the same way both times, 430 m): once going out to Hibel Road, once coming back. No challenge is set there
the second time.

**Challenge positions** (lat, lon): 1 53.258685, -2.118598; 2 53.256614, -2.120034; 3 53.263074, -2.123023;
4 53.262158, -2.128049; 5 and 6 53.256933, -2.127652; 7 53.255896, -2.123136; 8 53.259800, -2.119535.

### Checker

`node tools/centres/check_route.mjs macclesfield-1`: 3.8 km; **54%** on likely roads (The Silk Road 1129 m, Hibel Road
380 m, Green Street 197 m, Buxton Road 191 m, Park Street 148 m); 4 of 8 at known junctions; spacing met (closest 377 m,
the pull-up and move-off pair aside); the review checks pass (gaps of 2.6 to 2.8 s where going is marked dangerous). All
rules met.

### Drive

**Six drive checks running; not yet complete. Unlisted until they pass.**

Fixed on the way (in the route): the car's line moved 0.6 m right coming on to the Park Street roundabout (a wheel on
the pavement).

No new examiner sentences: every instruction is one already recorded.
