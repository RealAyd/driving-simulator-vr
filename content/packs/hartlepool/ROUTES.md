# Hartlepool decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 112) from the Hartlepool test centre,
Unit 20, Newburn Bridge Industrial Estate, Mainsforth Terrace, Hartlepool TS25 1TZ (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hartlepool-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 35 recorded traces (Mainsforth Terrace 33, Stockton Road 25, Burn Road 24, Church Square 23, Church Street 22, Hart Lane 22, Easington Road 21, Catcote Road 18). So every road is *likely*,
none *confirmed*. Church Square and Church Street (23 and 22 of 35) are 1 km north, at the other end of Mainsforth Terrace; Hart Lane, Easington Road and Catcote Road are outside the scene. The checker matches by name with "Road" and "Street" dropped, so it would also count Stockton Street: the route does not use it.

## Burn Road and Stockton Road (scene `hartlepool-route-1`, 3.3 km)

Out of Ainsley Street, right up Mainsforth Terrace, left along Burn Road, ahead at the Burn Road roundabout on to Stockton Road, left at the York Road roundabout down Stockton Road, left at the Oxford Road lights into Oxford Street, left up Southburn Terrace, right on to Stockton Road, ahead at the Burn Road roundabout, back along Burn Road, right on to Mainsforth Terrace and left into Ainsley Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Mainsforth Terrace | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, ahead (second exit): Burn Road on to Stockton Road | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Roundabout, turn left (first exit): Stockton Road on to Stockton Road | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Traffic lights, left turn: Stockton Road on to Oxford Street | The lights, red then green | Mirrors, signal left; wait at the line; look right and left, go on green |
| 5 | Emerging right: Southburn Terrace on to Stockton Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian crossing (lights): Burn Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Pull up on Burn Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: someone stepping out (1), a roundabout twice (2 ahead, the second exit; 3 left, the first exit), traffic lights with a left turn (4), a signal crossing (6), emerging right (5) and the pull-up and move-off pair (7, 8). **Not here: a mini-roundabout, a right turn across traffic and emerging left**: the scene's mini-roundabouts are off the traced roads; the signal crossing on Stockton Road is within 300 m of both the York Road roundabout and the Oxford Road lights, so it is driven without a challenge; the lights on Burn Road (6) are mapped with a signal crossing 25 m east of the stop line, and are set as lights, on the way back only (westbound the crossing comes before the stop line on the map).

**Known junctions** (4 of 8): the Burn Road roundabout (2), the York Road roundabout on Stockton Road (3), the Stockton Road and Oxford Road lights (4) and the Burn Road crossing (6). *Our reading*: the traces name roads, not junctions.

The route starts and ends on Ainsley Street, the estate's way in from Mainsforth Terrace beside the test centre (a service road on the map, included in the scene), about 11 m from where it starts. Burn Road is driven both ways.

### Checker

`node tools/centres/check_route.mjs hartlepool-1`: 3.3 km; **76%** on likely roads (Burn Road 1333 m, Stockton Road 658 m, Mainsforth Terrace 492 m, Southburn Terrace 358 m, Oxford Street 187 m, a689-4470936 94 m, Ainsley Street 56 m, b1277-4742060 27 m); 4 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=hartlepool-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6** (the two authoring checks pass; every pause comes as depicted in all four drives, but none passes). **Unlisted** (no button).

- Roundabout lane path (the known engine limit), at both roundabouts, in every drive: leaving the Burn Road roundabout for Stockton Road the car's planned way puts a wheel on the pavement (about -398, 106.5), and moved 0.6 m to the right it touches the bollard at the end of Stockton Road's splitter island instead (about -398.1, 105.2; that shift is not kept); at the York Road roundabout it touches the bollards of Stockton Road's splitter islands going in (about -642.2, 200.9) and coming out (about -660.1, 228.4). Burn Road reaches Stockton Road only through these roundabouts.
- Turning right out of Burn Road on to Mainsforth Terrace the car touches a car parked at the kerb just past the corner (about 294.0, 99.3).
- With traffic, a background car came within 0.40 m creeping past the car on Burn Road (pattern 14); no stand over 22 s. Skip ahead was offered 3 times. To drive again once the roundabout lane path is fixed.

Fixed on the way (in the route): the pedestrian on Mainsforth Terrace moved 6 m and the pull-up on Burn Road 30 m back, clear of cars parked at the kerb; the car's way moved 0.5 m to the right for 12 m where it turns left into Ainsley Street at the end (a wheel clipped the corner's pavement at about 291.4, 329.4).

## Review corrections (22 December 2026)

Challenge 5: the blue car turned into Southburn Terrace, the learner's own road; it now goes on along Stockton Road. Challenge 6: the lights on Burn Road are a pedestrian crossing with no junction, so it is now a crossing challenge with someone on it. The car's line moved 0.6 m to the right past the car parked on Mainsforth Terrace, and 0.5 m to the right leaving the Burn Road roundabout.

## With the roundabout fix (22 December 2026)

The drive result above is from before the changes to this route and the engine's roundabout lane fix (claude/roundabout-lane-fix, not merged yet). With that fix in a scratch copy: **6 of 6**, tested on the scene as built. Do not rebuild the scene: a fresh one parks cars differently and the car then hits two bollards. **Unlisted** until the fix is merged.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right on the scene as built: Stockton Road's two made-up islands are taken off, as the map has none; and the car's line
passes clear of the real one by the crossing.
