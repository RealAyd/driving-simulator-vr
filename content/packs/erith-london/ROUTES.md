# Erith (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 126) from the Erith (London) test
centre, Crabtree Manorway North, Erith DA17 6LJ (gov.uk's Find a driving test centre, read 22 December 2026). Not the
Belvedere (London) centre on Woolwich Road, which is separate and already built. Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/erith-london-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 37 recorded traces (Anderson Way, Crabtree Manorway North and
Picardy Manorway 37, Lower Road 29, Bronze Age Way and Erith Road 22, Bedonwell Road 18, Eastern Way 16). So every road
is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were
not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On Crabtree Manorway North at its north end by the test centre (51.501950, 0.163508), heading
south. **The route ends short**: on Crabtree Manorway North about 180 m south of the start (51.500339, 0.162908),
heading back to the centre; the planner stops there, the road having no junction further on for it to plan to.

## Lower Road and Picardy Manorway (scene `erith-london-route-1`, 4.3 km)

South down Crabtree Manorway North, the first exit on to Mulberry Way, round by the unnamed estate road and Church
Manorway, right at the mini-roundabout on to Lower Road, through the lights at Bronze Age Way, over the zebra
crossing, right at the Picardy Manorway roundabout, north up Picardy Manorway, right at the Bronze Age Way roundabout
on to Anderson Way, and the first exit back on to Crabtree Manorway North.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Crabtree Manorway North | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, left turn: Crabtree Manorway North at the Anderson Way roundabout, first exit, on to Mulberry Way | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Pull up on Church Manorway | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, ahead: Lower Road, the lights at Bronze Age Way | The lights at red, then green | Interior mirror, slow down and stop; look right and left, go on green |
| 6 | Zebra crossing: Lower Road | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 7 | Roundabout, turn right (second exit): Picardy Manorway at the Bronze Age Way roundabout, right, the second exit, on to Anderson Way | A blue car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Roundabout, left turn: Anderson Way at the Crabtree Manorway North roundabout, first exit, on to Crabtree Manorway North | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |

**The mix**: a pedestrian stepping out (1), roundabouts with a left turn (2, 8) and a right turn (7), the pull-up and
move-off pair (3, 4), traffic lights (5) and a zebra crossing (6). **Not here: a mini-roundabout challenge, emerging
left or right, and a right turn across oncoming traffic**: every junction on the loop is a roundabout, a
mini-roundabout or lights; the Church Manorway mini-roundabout is within 300 m of the lights.

**Known junctions** (4 of 8 challenges, at 3 places): the Anderson Way roundabout (2, 8), the Lower Road lights (5) and
the Picardy Manorway roundabout (7), where traced roads meet (*our reading*: the source names roads, not junctions).
The Anderson Way roundabout is used twice, from different arms, with the car to give way to coming from a different road.

**Real layout.** At the Picardy Manorway roundabout the first exit is Picardy Manorway towards Eastern Way, the second
Anderson Way, the third Bronze Age Way. Bronze Age Way itself (22 traces) is not driven: the planner cannot turn on to
it from Anderson Way.

**Challenge positions** (lat, lon): 1 51.500285, 0.162903; 2 51.496997, 0.161666; 3 and 4 51.490900, 0.168931;
5 51.489574, 0.166186; 6 51.490134, 0.157803; 7 51.497107, 0.157528; 8 51.496931, 0.161419.

### Checker

`node tools/centres/check_route.mjs erith-london-1`: 4.3 km; **67%** on likely roads (Crabtree Manorway North 985 m,
Lower Road 877 m, Picardy Manorway 768 m, Anderson Way 248 m); 4 of 8 at known junctions; spacing met (closest 306 m,
the pull-up and move-off pair aside); the review checks pass (gaps of 2.6 s where going is marked dangerous). All rules
met.

### Drive

**Six drive checks running; not yet complete. Unlisted until they pass.**

Fixed on the way (in the route): the car's line moved 0.8 m right leaving the roundabout on to Mulberry Way, 1.3 m left
through the narrow one-way piece of Lower Road before the Picardy Manorway roundabout and 0.6 m left coming on to the
Anderson Way roundabout (wheels on the pavement, and a splitter island's bollard 0.8 m away); quiet circles on Church
Manorway behind the pull-up (traffic held the cyclist up, traffic pattern 4); the last roundabout's scripted car eased
round a parked car.

No new examiner sentences: every instruction is one already recorded.
