# Glasgow (Anniesland) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 7) from the Glasgow (Anniesland) test
centre, 351 Anniesland Road, Glasgow G13 1XS (DVSA's postcode; gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and `content/sources/pass2/glasgow-anniesland-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**The site.** 14 of routepov.com's 15 recorded test traces start on Ryvra Road, 30 m south of Anniesland Road: the route
starts there and comes back into Ryvra Road from Anniesland Road.

**Evidence.** Thin: one source names roads, routepov.com's 15 recorded traces (Anniesland Road 15, Crow Road 12,
Balshagray Avenue 8, Southbrae Drive 8, Clydeside Expressway 7, Alderman Road 6, Balshagray Drive 6, Dumbarton Road 6).
No second source was read (no instructor route pages or videos checked in this pass), so every road is *likely*, none
*confirmed*.

## Chamberlain Road and Southbrae Drive (scene `glasgow-anniesland-route-1`, 3.0 km)

Down Ryvra Road, right from Helensburgh Drive into Seggielea Road, Jordanhill Drive, right on to Chamberlain Road,
south to Southbrae Drive, west through the Westbrae Drive lights, pulling up and moving off on Southbrae Drive, right on
to Anniesland Road, and right back into Ryvra Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: right turn, Helensburgh Drive into Seggielea Road | A blue car coming the other way | Mirrors, signal right; wait; check in, go |
| 2 | Emerging right: Jordanhill Drive on to Chamberlain Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, ahead: Southbrae Drive at Westbrae Drive | Red, then green | Mirror, slow down, wait; look both ways, go |
| 4 | Pull up on Southbrae Drive | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Southbrae Drive on to Anniesland Road | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Anniesland Road, crossing to the central reservation | A pedestrian | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Anniesland Road into Ryvra Road | A grey car coming the other way | Mirrors, signal right; wait; check Ryvra Road, go |

**The mix**: traffic lights (3), emerging right (2, 6), right turns (1, 8), the pull-up and move-off pair (4, 5), a
pedestrian (7). **Not here: roundabouts, a mini-roundabout, emerging left, a pedestrian crossing.** The Alderman Road
roundabout and the Lincoln Avenue lights are off this loop; Ryvra Road's south end runs straight into Helensburgh Drive
with no give way to emerge from.

**Known junctions** (2 of 8): Southbrae Drive at Anniesland Road (6) and Ryvra Road at Anniesland Road (8), each *our
reading*.

### Checker

`node tools/centres/check_route.mjs glasgow-anniesland-1`: 3.0 km; **64%** on likely roads (Southbrae Drive 1185 m,
Anniesland Road 744 m); **2 of 8 at known junctions**; spacing met (closest 320 m, the pull-up pair aside). All rules met.

### Drive

`ROUTES=glasgow-anniesland-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules,
the planned way, the right answers, traffic patterns 4 and 14, and Skip ahead). Fixed on the way: the blue car on
Helensburgh Drive passes 1.85 m left of its lane's middle (1.5 m gave 2.19 m from the car waiting to turn, under 2.2), and
the Alderman Road merge is kept quiet during challenge 7 (with Skip ahead the car stood there for 90 s).
