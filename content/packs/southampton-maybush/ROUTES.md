# Southampton (Maybush) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 46) from the Southampton (Maybush) test
centre, Green Lane, Maybush, Southampton SO16 9FP (gov.uk's centre finder could not be opened from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/southampton-maybush-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources name roads: routepov.com's 15 recorded traces (Green Lane and Romsey Road 15 of 15) and
drivingtesttips.biz's written routes (Green Lane, Romsey Road, Upper Brownhill Road by Jupiter Road). So Green Lane,
Romsey Road and their junction are *confirmed*; Upper Brownhill Road and Lord's Hill Way *likely*.

## Upper Brownhill Road and Lord's Hill (scene `southampton-maybush-route-1`, 2.2 km)

North-east on Green Lane, left on to Romsey Road, right into Upper Brownhill Road, east to the Lord's Hill Centre, left
on to Lord's Hill Way at the Lord's Hill Centre roundabout, left at the Lord's Hill Roundabout on to Romsey Road, and down
Romsey Road to turn right into Green Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Green Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Right turn across oncoming traffic: Romsey Road into Upper Brownhill Road | A red car coming down Romsey Road | Mirrors, signal right; wait; check in, go |
| 3 | Pull up on Upper Brownhill Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, turn left (first exit): the Lord's Hill Centre roundabout | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 6 | Roundabout, turn left (first exit): the Lord's Hill Roundabout | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Pedestrian crossing at the traffic lights: Romsey Road | A pedestrian crossing at red | Interior mirror, slow; wait at the line; check both ways at green, go |
| 8 | Right turn across oncoming traffic: Romsey Road into Green Lane | A blue car coming up Romsey Road | Mirrors, signal right; wait; check in, go |

**The mix**: a pedestrian (1), right turns (2, 8), the pull-up and move-off pair (3, 4), roundabouts (5, 6), a signal
crossing (7). **Not here: a mini-roundabout and emerging left or right**: the Upper Brownhill Road mini-roundabout is
passed on the way to the Lord's Hill Centre, too close to the pull-up and the roundabout for the 300 m spacing.

**Known junctions** (4 of 8): Green Lane at Romsey Road (1, 8, confirmed) and Romsey Road at Upper Brownhill Road (2,
7).

### Checker

`node tools/centres/check_route.mjs southampton-maybush-1`: 2.2 km; **78%** on confirmed or likely roads (Romsey Road
819 m, Upper Brownhill Road 398 m, Lord's Hill Way 285 m, Green Lane 215 m); 4 of 8 at known junctions; spacing met. All
rules met.

### Drive

`ROUTES=southampton-maybush-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the white car at the Lord's Hill Centre roundabout passed 0.3 m from the car at the
line (its planned way cut back through the car's entry; it is given the ring's own line, and the car stops 8 m short);
with traffic, the car was held at the Lord's Hill Roundabout's exit on to Romsey Road until the drive ran out of time
(quiet circles there until the car is 160 m down Romsey Road); a background car was beside the pulled-up car when the
move-off stopped the scene (a wider quiet circle behind the pull-up). The pull-up is 13 m short of Gemini
Close and past its bus stop; the car stops for the Romsey Road crossing short of its line.
