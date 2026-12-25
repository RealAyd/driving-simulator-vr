# Trowbridge decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 170) from the Trowbridge test centre, Longfield Community Centre, Weavers Drive, Trowbridge BA14 7DZ (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/trowbridge-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 10 recorded traces. Its page lists only the eight roads used most (St James Gardens 10, Union Street 10, Church Street 8, Stallard Street 8, Wicker Hill 8, County Way 7, Frome Road 6, The Halve 6), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## County Way, Union Street and Stallard Street (scene `trowbridge-route-1`, 2.9 km)

Along Weavers Drive, up Haden Road, left into Orchard Road and right up Brown Street, round the one-way system at Longfield Road, along County Way to the Hilperton Road Roundabout, by The Halve, Union Street, Church Street, Wicker Hill and Stallard Street, and left into Bythesea Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Haden Road on to Orchard Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Longfield Road, round the one-way system | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 3 | Pedestrian crossing: County Way, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 4 | Roundabout, second exit: County Way into The Halve | A black car from Hilperton Road, on the right | Mirrors; look right, give way; look right, go |
| 5 | Traffic lights, right turn: Union Street into Church Street | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 6 | Pull up on Stallard Street | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 7 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 8 | Pedestrian crossing: Bythesea Road, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |

**Not here**: emerging right, and a right turn across traffic away from lights. Mini-roundabouts are driven through (The Halve at Union Street, Stallard Street at Bythesea Road) but are not challenges: they come too close to the ones before.

**Closer than 300 m**: moving off on Stallard Street and the crossing on Bythesea Road are 147 m apart. The streets before are one lane wide, where nobody could pass a car at the kerb, and nowhere wider is 300 m from the scenarios on both sides.

**Known junctions** (2 of 8): the Hilperton Road Roundabout (4) and the Union Street and Church Street lights (5).

**The end.** The route ends on Bythesea Road, about 740 m from the centre: driven all the way back, the traced share falls to about 50%.

### Checker

`node tools/centres/check_route.mjs trowbridge-1`: 2.9 km; **61%** on likely roads; 2 of 8 at known junctions; spacing met but for that one.

### Drive

`ROUTES=trowbridge-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): background traffic kept off the end of Timbrell Street, where cars waiting to turn right stood too near the line.
