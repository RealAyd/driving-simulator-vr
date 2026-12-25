# Swansea decision route

One "Decisions only" practice route (the build-all order, row 31) from the Swansea test centre, Burrows Rd, off Langdon Rd, Kings Dock, St Thomas, Swansea, SA1 8QY
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/swansea-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 26 recorded traces (routepov.com). Roads used most: Langdon Road and Quay Parade 26, East Bank Way and King's Road 22, Fabian Way and New Cut Road 20, Oystermouth Road and Victoria Road 19.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Langdon Road and Fabian Way (scene `swansea-route-1`, 3.5 km): ready

Right out of the test centre's road on to Langdon Road, by its east roundabout to Fabian Way, west along Fabian Way, left at the lights down King's Road, back east along Langdon Road, and right into the test centre's road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the test centre's road on to Langdon Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left: Langdon Road at the Langdon Road roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Traffic lights, ahead: Fabian Way at Port Tennant Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Traffic lights, left: Fabian Way on to King's Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Roundabout, left: King's Road at the King's Road roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pull up on Langdon Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Langdon Road into the test centre's road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix:** emerging right (1), roundabouts (2, 5), lights ahead and left (3, 4), the pull-up and move-off pair (6, 7) and a right turn across traffic (8). Not here: a mini-roundabout and a crossing on its own (none on the loop), and emerging left.

**Closer than 300 m**: the words for the Langdon Road roundabout come 263 m after the route's first words, so that they are heard 73 m before the line, not 36 m. The first words are at the very start and cannot come earlier.

**Lane on Fabian Way**: ahead at Port Tennant Road from the middle lane; the left lane is marked for turning left only (OpenStreetMap way 28998687).

### Checker

`node tools/centres/check_route.mjs swansea-1`: 3.5 km; **93%** on likely roads (Fabian Way 1568 m, Langdon Road 1408 m, King's Road 263 m, unclassified-13860645 127 m, unclassified-363743699 46 m, tertiary-10304643 21 m, tertiary-160132546 14 m, tertiary-160132548 11 m); 3 of 8 at known junctions
(Fabian Way and Langdon Road roundabout; Fabian Way at King's Road; King's Road and Langdon Road roundabout). All rules met but the spacing above.

### Drives

`ROUTES=swansea-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=swansea-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
