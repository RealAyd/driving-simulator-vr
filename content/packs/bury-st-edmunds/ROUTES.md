# Bury St Edmunds decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 54) from the Bury St Edmunds test centre,
Triton House, St Andrews Street North, Bury St Edmunds IP33 1TJ (gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/bury-st-edmunds-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 20 recorded traces, all starting beside Triton House (St Andrews Street North 20, Tayfen
Road 16, Compiegne Way 13, Risbygate Street 12, Parkway South 11, Moreton Hall Interchange, Orttewell Road and St
Saviours Interchange 10), and two separate turn-by-turn route lists (drivingtesttips.biz, routes 1 to 10;
intensivelessons.co.uk, routes 1 to 5), which leave on to St Andrews Street North or Parkway North and come back by
Tayfen Road and Parkway North. Confirmed (two or three sources): St Andrews Street North, Tayfen Road, Risbygate Street,
Parkway North, Parkway South, Kings Road, the Tayfen Road mini-roundabout, the Risbygate and Kings Road roundabouts.
Likely (one): Station Hill, Fornham Road, Northgate Street.

**Start and finish.** St Andrews Long Stay car park, beside Triton House: the drive leaves by its way out on to St Andrews
Street North (52.248770, 0.711250) and comes back by its way in from Parkway North (52.248770, 0.707553), finishing
on that way in (52.248527, 0.708052). The building has no car park of its own on the map; the route lists' way out and way back
fit this one. *To confirm on site.*

## Tayfen Road and Parkway (scene `bury-st-edmunds-route-1`, 3.5 km)

Out on to St Andrews Street North, right at the Tayfen Road mini-roundabout, up Station Hill, right on to Out Northgate,
round the Northgate roundabout on to Tayfen Road, the second exit at the Station Hill roundabout, along Tayfen Road to
Parkway North, down Parkway South to the Kings Road roundabout and all the way round, back to the Risbygate roundabout,
along Risbygate Street, up St Andrews Street North, left at the mini-roundabout, and down Parkway North into the car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, right turn: St Andrews Street North on to Tayfen Road | A white car from Tayfen Road, on the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Emerging, right turn: Station Hill on to Out Northgate | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Roundabout, ahead (second exit): Tayfen Road at the Station Hill roundabout | A blue car coming round from Station Hill | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Parkway North | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, all the way round (fourth exit): the Kings Road roundabout on Parkway South | A black car coming round from Kings Road | Mirrors, signal right; look right, give way; look right, go |
| 7 | Roundabout, right turn (third exit): the Risbygate roundabout, on to Risbygate Street | A green car coming round from Risbygate Street | Mirrors, signal right; look right, give way; look right, go |
| 8 | Pedestrian crossing: the signal crossing on Parkway North by Tayfen Road | A pedestrian crossing (lights red) | Interior mirror, slow; wait at the line; look both ways, go |

Examiner's directions, word for word: 1 "At the mini-roundabout, turn right, please." 2 "At the end of the road, turn
right, please." 3 "At the roundabout, take the second exit, please." 4 "Pull up on the left at a convenient place,
please." 5 "Move off when you're ready, please." 6 "At the roundabout, take the fourth exit, please." 7 "At the
roundabout, take the third exit, please." 8 "Follow the road ahead, please."

Exits are counted as on the road: the Station Hill roundabout has four arms (from Tayfen Road east: Ipswich Street,
then Tayfen Road west, straight on, the second exit); the Kings Road roundabout four (King's Road east is two-way next to the roundabout, so it is an exit); the
Risbygate roundabout four (Risbygate Street west, Parkway North, Risbygate Street east, from Parkway South).

Challenge places (lat, lon): 1 at 52.250382, 0.711270; 2 at 52.253333, 0.714522; 3 at 52.251442, 0.712998;
4 at 52.248247, 0.707213; 5 the same; 6 at 52.244804, 0.707302; 7 at 52.247400, 0.706960; 8 at 52.249505, 0.708275.

**The mix**: a mini-roundabout (1), emerging right (2), three roundabouts (3, 6, 7), the pull-up and move-off pair (4, 5),
a signal crossing with its lights (8). **Not here: emerging left and a right turn across oncoming traffic.** The left
turn out of the car park on to St Andrews Street North comes 200 m before the mini-roundabout, too close for its own
challenge; the turn into the car park from Parkway North, 80 m after the crossing, likewise. The Northgate roundabout
(Out Northgate on to Tayfen Road) and the Tayfen Road mini-roundabout on the way back are driven with no challenge.

**The pull-up**: on Parkway North southbound, 23 m past the car park's exit-only way out (on the left, not built in the
scene) and about 45 m short of the signal crossing by the Risbygate roundabout; no bus stop, no zig-zags.

### Checker

`node tools/centres/check_route.mjs bury-st-edmunds-1`: 3.5 km; **86%** on confirmed or likely roads (Tayfen Road,
Parkway South, St Andrews Street North, Parkway North, Risbygate Street, Station Hill); 5 of 8 at known junctions (1 at
the Tayfen Road mini-roundabout, 2 at Station Hill and Fornham Road, 5 and 7 at the Risbygate roundabout, 6 at the Kings
Road roundabout); spacing met. All rules met, and the review checks in `check_route.mjs` from `claude/review-engine-fixes` (a630f613: "next road" wording, gaps marked unsafe, the road user reaching the car's way) pass. The pull-up's direction is given on Parkway North past the car park's way in, so the checker does not take it for the last pass down Parkway North.

### Drive

`ROUTES=bury-st-edmunds-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules; the way planned clear of parked cars; the right answers; traffic patterns 4 and 14; Skip ahead). **Listed.**

On the way: the car's line is moved 1.3 m left where it enters the Station Hill roundabout from Tayfen Road (`shifts`), as the planned lane otherwise runs over the entry island's nose bollard (a roundabout lane path, the engine issue under repair; the shift can go once that is fixed). In traffic, a background car can hold the car for up to 45 s at the same roundabout on the way out (the jam rule clears it).
