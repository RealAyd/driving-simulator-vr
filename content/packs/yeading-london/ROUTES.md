# Yeading (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 101) from the Yeading (London) test
centre, Cygnet Way, Willow Tree Lane, Yeading UB4 9BS (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/yeading-london-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 13 recorded traces (Cygnet Way, The Parkway and Willow Tree Lane
13 of 13, Uxbridge Road 9, Ruislip Road 8, The Broadway 6, Broadmead Road and Glencoe Road 5). So every road is
*likely*, none *confirmed*. The page gives road names and counts, not which part of a road: Willow Tree Lane west of
The Parkway counts by its name.

## Willow Tree Lane and Yeading Lane (scene `yeading-london-route-1`, 2.5 km)

Out of the test centre on to Cygnet Way, over its mini-roundabout, left on to Willow Tree Lane and into the roundabout
with The Parkway; second exit, west along Willow Tree Lane; left into Yeading Fork; right on to Yeading Lane; right at
the lights back on to Willow Tree Lane; east along it to the roundabout, second exit; round the small roundabout by
the shops and left into Cygnet Way; left at the mini-roundabout into the test centre. The drive ends in the centre's
lane to its car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead (second exit): Willow Tree Lane at The Parkway | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 2 | Pull up on Willow Tree Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Yeading Fork on to Yeading Lane | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Traffic lights, right turn: Yeading Lane into Willow Tree Lane | A red car coming the other way on green | Mirrors, signal right, position; wait; check in, go |
| 6 | Pedestrian stepping out: Willow Tree Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Roundabout, ahead (second exit): Willow Tree Lane at The Parkway, from the west | A black car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Mini-roundabout, left turn: Cygnet Way into the test centre | A pedestrian crossing the way in | Mirrors, signal left; look left, give way; look right and left, go |

**The mix**: a roundabout (1, 7: two entries, two sets of exits), the pull-up and move-off pair (2, 3), emerging
right (4), traffic lights with a right turn across oncoming traffic (5), a pedestrian stepping out (6) and a
mini-roundabout (8). **Not here: emerging left and a pedestrian crossing**: the loop's only left turn out of a side
road is the centre's own way out (20 m from the mini-roundabout), and the scene's one zebra is on Glencoe Road by the
supermarket, a spur the loop does not use; the crossings at the Yeading Lane lights are not mapped as signal crossings.
The left turn from Willow Tree Lane into Yeading Fork is driven without a challenge (the 300 m spacing).

**Known junctions** (3 of 8): the roundabout where Willow Tree Lane and The Parkway meet (7, and 1, which the checker
matches to the Cygnet Way mini-roundabout its instruction is given beside) and the Cygnet Way mini-roundabout (8).
Both are *our reading*: roads on every trace meet there.

**Driven twice**: Willow Tree Lane between The Parkway and Yeading Fork (west, then east), and Cygnet Way; the
challenges on them are on different passes (2 and 3 westbound, 6 eastbound).

### Checker

`node tools/centres/check_route.mjs yeading-london-1`: 2.5 km; **68%** on likely roads (Willow Tree Lane 1257 m, Cygnet
Way 270 m, the roundabout's ring by its map ways); 3 of 8 at known junctions; spacing met (closest 302 m, the pull-up
and move-off pair aside). All rules met.

### Drive

`ROUTES=yeading-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (third run, after the last
change to the route). **Listed.**

Fixed on the way (in the route): the cyclist's way eased further out round the car at the kerb (it came by 1.7 m from
the car's middle); two short `shifts` that keep the car's planned way on the carriageway where it ran over the edge:
on the one lane of Willow Tree Lane just before it widens into the roundabout's three-lane entry (1.2 m), and round
the bend at the end of Yeading Fork (1.5 m).

Later, on the new roundabout lanes: the pedestrian's pause on Willow Tree Lane moved closer (at 54 m they were too small to
see), and quiet circles added at the mini-roundabout before The Parkway and at Cygnet Way's mouth, where traffic jammed or
came up to the car. **6 of 6** again after that.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: the first instruction's point is on the car's own lane out (it was nearer the lane home, so the checker read every
challenge after it wrongly).
