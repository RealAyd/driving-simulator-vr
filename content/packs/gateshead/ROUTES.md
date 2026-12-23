# Gateshead decision route

**Evidence weak**: 59% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 60) from the Gateshead test centre,
Waterside Drive, Dunston, Gateshead NE11 9HU (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/gateshead-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 18 recorded traces, which name the centre Gateshead (Elswick)
(Waterside Drive and Wellington Road 18, Lobley Hill Road 16, Bensham Road, Dunston Bank and Whickham Highway 14,
Dunston Road and the Lobley Hill Interchange 13). So every road is *likely*, none *confirmed*. The road past Waterside
Drive is unnamed on the map; its businesses give Wellington Road as their address, and it is named so in our copy
(`osm-patches.json`).

## Wellington Road and Dunston Bank (scene `gateshead-route-1`, 5.5 km)

Left out of Waterside Drive and along Wellington Road, south down Dunston Road over the A1 and Park Terrace, ahead at
the lights up Dunston Bank, left along Whickham Highway, north up Knightside Gardens through its three mini-roundabouts,
along Maple Avenue, Cypress Crescent and Wilson Street, west along Ellison Road, right at the lights up Park Terrace and
Dunston Road, back along Wellington Road and right into Waterside Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Waterside Drive on to Wellington Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Wellington Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Dunston Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, ahead: Park Terrace into Dunston Bank | Red, then green | Interior mirror, slow; wait at the line; look, go |
| 6 | Mini-roundabout, right turn: Knightside Gardens at Mountside Gardens | A red car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Zebra crossing: Ellison Road | A pedestrian crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Right turn into Waterside Drive | An oncoming grey car | Mirrors, signal right; wait; check Waterside Drive, turn |

**The mix**: emerging left (1), a pedestrian stepping out (2), the pull-up and move-off pair (3, 4), lights (5), a
mini-roundabout (6), a zebra crossing (7), a right turn across oncoming traffic (8). **Not here: a roundabout and
emerging right**: the loop's junctions are lights, mini-roundabouts and left turns out; a second route should carry
those (the Lobley Hill Interchange is on 13 of the 18 traces).

### Checker

`node tools/centres/check_route.mjs gateshead-1`: 5.5 km; **59%** on likely roads (Wellington Road 1294 m, Dunston
Road 675 m, Dunston Bank 604 m, Whickham Highway 557 m); 3 of 8 at known junctions (1 and 8 at Waterside Drive and
Wellington Road, 5 at the Dunston Bank lights); spacing met. All rules met.

### Drive

`ROUTES=gateshead-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead). **Listed.**

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
