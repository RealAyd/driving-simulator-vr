# Hornchurch (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 100) from the Hornchurch (London) test
centre, 75 Station Lane, Hornchurch RM12 6JX (gov.uk's centre finder could not be read from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hornchurch-london-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 16 recorded traces (Station Lane 16, High Street 15, Upper Rainham
Road 9, Hornchurch Road and Roneo Corner 8, Elm Park Avenue, North Street and The Broadway 7). So every road is
*likely*, none *confirmed*.

## Station Lane and High Street (scene `hornchurch-london-route-1`, 2.2 km)

North up Station Lane, round the one-way triangle on to High Street, west along High Street past the North Street and
Billet Lane lights, left at the lights into Abbs Cross Lane, left into Abbs Cross Gardens, right out of Abbs Cross
Gardens on to High Street, east along High Street and back down Station Lane.

**Ends short.** The drive ends on Station Lane about 105 m north of the centre, in sight of it: the planner carries on
only 80 m past the last junction taken (where Station Lane's two arms meet below High Street).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Station Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pedestrian crossing: the signal crossing on High Street by Billet Lane | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Traffic lights, turn left: High Street into Abbs Cross Lane | None (the lights) | Mirrors, signal left; wait at red; left mirror and a look, go on green |
| 4 | Pull up on Abbs Cross Gardens (told before the left turn into it) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Abbs Cross Gardens on to High Street | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Traffic lights, ahead: High Street at North Street | None (the lights) | Interior mirror, slow; wait at red; look, go on green |
| 8 | Pedestrian stepping out: Station Lane's arm off High Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: pedestrians stepping out (1, 8), a signal pedestrian crossing (2), lights (3, 7), the pull-up and move-off
pair (4, 5) and emerging right (6). **Not here: a roundabout, a mini-roundabout, emerging left and a right turn across
oncoming traffic.** The scene has no roundabout or mini-roundabout (the nearest minis are 750 m south, off the traced
roads); the loop's only right turn is the one out of Abbs Cross Gardens; and its left turns are at the lights (3) and
off Abbs Cross Lane, where nothing has to be given way to. A route 2 should look north (North Street, Westland Avenue)
for a right turn across traffic.

**Known junctions** (3 of 8, all *our reading*: traced roads meet): the lights where High Street becomes Hornchurch
Road at Abbs Cross Lane (3), the North Street lights (7), and the triangle where Station Lane meets High Street (8).

**Said once for two things.** Challenge 4's direction is "Take the next road on the left, then pull up on the left at a
convenient place, please.": the left turn into Abbs Cross Gardens is 300 m past the lights and the pull-up 80 m past
the turn, so one direction covers both (a turn of its own would break the 300 m spacing).

### Checker

`node tools/centres/check_route.mjs hornchurch-london-1`: 2.2 km; **67%** on likely roads (High Street 1096 m, Station
Lane 383 m; Abbs Cross Gardens 498 m and Abbs Cross Lane 197 m are not traced); 3 of 8 at known junctions; spacing met
(closest 300 m, the pull-up and move-off pair aside). All rules met.

### Drive

`drive.sh hornchurch-london-1` (`ROUTES=hornchurch-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`):
**6 of 6**, run after the last change. **Listed.**

Fixed on the way (in the route): the stops at the three sets of lights put where the car stands for a red light (about
5 m short of the line: further on, the car never reached its stop and stood for good); the cyclist's way out round the
car at the kerb widened to 2.1 m (2.2 m clear is asked for); and the car's way moved 1.2 m to the right through the
sharp left turn from Abbs Cross Lane into Abbs Cross Gardens (64 degrees between the two roads: on the lane's own line
the car's middle touched the tip of the footway on the corner), with a quiet circle on the junction while it turns.
The parked car just into Abbs Cross Gardens, which the car stopped against, is taken away (`src/decision/kerbClear.json`).

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
