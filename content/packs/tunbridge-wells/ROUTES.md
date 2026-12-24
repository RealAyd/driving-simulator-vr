# Tunbridge Wells decision route

**Evidence weak: 53% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 129) from the Tunbridge Wells test
centre, 8 Upper Grosvenor Road, Tunbridge Wells TN1 2ES (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/tunbridge-wells-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces. Its page lists only the eight roads used most
(Meadow Road 28, Grosvenor Road 27, London Road 25, Pembury Road 22, Goods Station Road 21, Upper Grosvenor Road 18,
North Farm Road 16, Mount Pleasant Road 14), so a road outside those eight counts as untraced here even if tests use it.
Every road is *likely*, none *confirmed*.

## Upper Grosvenor Road and Goods Station Road (scene `tunbridge-wells-route-1`, 3.1 km)

North-east up Upper Grosvenor Road, right at the lights over Grosvenor Bridge, down Quarry Road, right into Stanley
Road, left down Norman Road, right along Kirkdale Road, left down Goods Station Road, through the one-way system to
Grosvenor Road, right at the mini-roundabout up St John's Road, right along Woodbury Park Road, right down Park Road,
and right on to Upper Grosvenor Road, back to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Upper Grosvenor Road, by the centre | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, right turn: Upper Grosvenor Road on to Grosvenor Bridge | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 3 | Zebra crossing: Quarry Road | A pedestrian on the zebra | Slow, stop at the line; go once across |
| 4 | Pull up on Norman Road, past a side road on the left | A cyclist behind | Mirrors, place (past the junction), signal; Park, cancel signal |
| 5 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 6 | Traffic lights, ahead: Goods Station Road at Meadow Road | (lights red) | Interior mirror, stop at the line; go on green |
| 7 | Mini-roundabout, right turn: Grosvenor Road into St John's Road | A black car from St John's Road | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Emerging right: Park Road on to Upper Grosvenor Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: a pedestrian stepping out (1), lights (2, a right turn; 6, ahead), a zebra (3), the pull-up and move-off
pair (4, 5), a mini-roundabout (7), emerging right (8). **Not here: a roundabout and emerging left**: the loop has no
roundabout bigger than a mini, and its give ways are right turns (Kirkdale Road into Goods Station Road is a left, but
too close to the pull-up for the 300 m spacing).

**Known junctions** (2 of 8): Upper Grosvenor Road at the one-way system by the centre (1) and the Goods Station Road
and Meadow Road lights (6), where two traced roads meet (*our reading*).

**The end.** The route ends where Upper Grosvenor Road meets the one-way system, about 25 m from the centre: the
planner ends a route at a junction.

**Driven twice.** Upper Grosvenor Road between the centre and Park Road (290 m) is driven out and back, in opposite
lanes. No challenge is on the way back.

### Checker

`node tools/centres/check_route.mjs tunbridge-wells-1`: 3.1 km; **53%** on likely roads (Upper Grosvenor Road 1012 m,
Goods Station Road 346 m, Grosvenor Road 256 m); 2 of 8 at known junctions; spacing met (closest 302 m, the pull-up
and move-off pair aside). All rules met.

### Drive

`ROUTES=tunbridge-wells-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**

Fixed on the way (in the route): the pull-up moved along Norman Road twice (cars parked at the kerb; then, with Skip
ahead, the car was put down at the Stanley Road corner, where a background car squeezed past it); the cyclist's way
ended at the bottom of Norman Road (a background car following it round the corner touched it); the car met at the
mini-roundabout sent on along Mount Ephraim, across the learner's way.

After review: the pull-up on Norman Road moved 41 m on, past Beech Street, to 0.4 m from the kerb and over 10 m clear of
both junctions (its back had been by the mouth of Beech Street, 1.8 m out), on a stretch no car is parked on in the
app; the instruction at the Meadow Road lights comes 16 m later, to keep 300 m between them; quiet circles on Norman
Road, Woodbury Park Road and at the Chilston Road junction, where background cars met the learner between parked cars.

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Checked again on 23 December 2026 on the current engine: the four drives, the drive alone, the checker and the pull-up check all pass.
