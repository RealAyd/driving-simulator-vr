# Horsforth decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 18) from the Horsforth test centre,
Woodside House, 261 Low Lane, Horsforth, Leeds LS18 5NY (gov.uk's centre finder could not be opened from this machine:
*to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/horsforth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Low Lane 15, Ring Road Horsforth and Ring Road
West Park 11, Ring Road 10, Broadway and Otley Road 9, New Road Side 8, Kirkstall Lane 7). So every road is *likely*,
none *confirmed*.

## Low Lane and Broadway (scene `horsforth-route-1`, 2.3 km)

South-east down Low Lane, right at the Horsforth roundabout on to Broadway, west along Broadway, right into Alexandra
Road, right on to Broadgate Lane, east along Broadgate Lane and left back on to Low Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Low Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, turn right (third exit): Low Lane on to Broadway | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Broadway | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Broadway into Alexandra Road | A red car coming along Broadway | Mirrors, signal right; wait; check in, go |
| 6 | Emerging right: Alexandra Road on to Broadgate Lane | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Broadgate Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: Broadgate Lane on to Low Lane | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: pedestrians stepping out (1, 7), a roundabout (2), the pull-up and move-off pair (3, 4), a right turn (5),
emerging right (6) and left (8). **Not here: lights, a mini-roundabout and a pedestrian crossing**: the scene has no
lights or signal crossings near the traced roads, and its mini-roundabouts are on Low Lane south of the roundabout,
past a loop of the usual length.

**Known junctions** (2 of 8): Broadgate Lane's end on Low Lane (8), on the stretch of Low Lane every trace drives,
and the Horsforth roundabout (2), where Low Lane, Broadway and Ring Road Horsforth meet (*our reading*). The checker
matches challenge 2 to Broadgate Lane's end, which its instruction is given beside.

### Checker

`node tools/centres/check_route.mjs horsforth-1`: 2.3 km; **52%** on likely roads (Broadway 648 m, Low Lane 514 m);
2 of 8 at known junctions; spacing met (closest 300 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=horsforth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): a quiet circle on the roundabout's Broadway arm until the car is through (traffic
pattern 14 had the car and a car coming on to the roundabout stand head to head where the arm's two lanes meet);
quiet circles at Woodville Place and Woodville Street on Broadgate Lane (pattern 4 had a car pull out of Woodville Place
into the car).
