# Basildon decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 130) from the Basildon test centre,
Paycocke Road, Basildon SS14 3JS (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/basildon-evidence.json`, December 2026. A practice route, not a confirmed
test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 19 recorded traces. Its page lists only the eight roads used most
(Cranes Farm Road 19, East Mayne 19, Gardiners Lane South 18, Broadmayne 15, Honywood Road 13, Upper Mayne 13, Clay
Hill Road 12, Paycocke Road 12). Every road is *likely*, none *confirmed*.

## Gardiners Lane South and Cranes Farm Road (scene `basildon-route-1`, 3.2 km)

Right out of the test centre along Paycocke Road, right up Gardiners Lane South, right at the mini-roundabout along
Christopher Martin Road, right down Honywood Road, ahead at the Paycocke Road mini-roundabout, right at the lights
along Cranes Farm Road, right at the lights up Gardiners Lane South, right into Paycocke Road and left into the test
centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging right on to Paycocke Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Mini-roundabout, right turn: Gardiners Lane South into Christopher Martin Road | A black car from the right | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Christopher Martin Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 4 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 5 | Mini-roundabout, ahead: Honywood Road at Paycocke Road | A blue car from Paycocke Road | Interior mirror, no signal; look right, give way; look right again, go |
| 6 | Traffic lights, right turn: Honywood Road on to Cranes Farm Road | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 7 | Traffic lights, right turn: Cranes Farm Road into Gardiners Lane South | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 8 | Zebra crossing: Paycocke Road | A pedestrian on the zebra | Slow, stop at the line; go once across |

**The mix**: emerging right (1), mini-roundabouts (2, a right turn; 5, ahead), the pull-up and move-off pair (3, 4),
lights with a right turn (6, 7), a zebra (8). **Not here: a roundabout and emerging left.** The traced roads' two
roundabouts (Cranes Farm Road at East Mayne, and East Mayne at Paycocke Road) are large; the loop keeps off them (the
engine's roundabout lane path is not yet safe on large ones), and its turns are right turns, the loop being driven
clockwise. A second route, anticlockwise by East Mayne, should carry them.

**Known junctions** (3 of 8): the Honywood Road and Paycocke Road mini-roundabout (5), the Honywood Road and Cranes
Farm Road lights (6) and the Gardiners Lane South and Cranes Farm Road lights (7), where two traced roads meet (*our
reading*).

**The end.** The route ends in the test centre's own way in.

**Driven twice.** Paycocke Road between the centre and Gardiners Lane South (280 m) is driven out and back, in
opposite lanes; the zebra is tested on the way back only.

### Checker

`node tools/centres/check_route.mjs basildon-1`: 3.2 km; **79%** on likely roads (Gardiners Lane South 758 m, Honywood
Road 731 m, Paycocke Road 571 m, Cranes Farm Road 501 m); 3 of 8 at known junctions; spacing met (closest 341 m, the
pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=basildon-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**

Fixed on the way (in the route): turning right from Cranes Farm Road into Gardiners Lane South the planned way cut the
corner of the central reservation by a wheel's width; the way is held 0.9 m to the left through that turn (`shifts`).
The cars met at the two mini-roundabouts go across the learner's way (a car turning left there does not cross it).

Checked again on 23 December 2026 on the current engine: the four drives, the drive alone, the checker and the pull-up check all pass.
