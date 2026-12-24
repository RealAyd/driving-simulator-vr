# Telford decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 115) from the Telford test centre,
35 Hortonwood, Telford TF1 7FR (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/telford-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 29 recorded traces (Hortonwood 30 29, Hortonwood 35 29, Queensway 25, New Trench Road 20, Trench Lock 20, Crow Brook Roundabout 18, Hortonwood 37 17, Hadley Park Roundabout 16). So every road is *likely*,
none *confirmed*. Every road on the list is in the scene.

## Hortonwood 30 and Queensway (scene `telford-route-1`, 4.7 km)

West and south along Hortonwood 35, left on to Hortonwood 30, right at the Crow Brook Roundabout down Hortonwood 37, round the Hortonwood Roundabout on to New Trench Road, through the Trench Lock lights and round on to Queensway, right at the Hadley Park Roundabout on to Hortonwood 30, ahead at the Orchard Farm Roundabout and left into Hortonwood 35.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Hortonwood 35 on to Hortonwood 30 | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Roundabout, turn right (third exit): Hortonwood 30 on to Hortonwood 37 | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Hortonwood 37 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, ahead: New Trench Road | The lights, red then green | Interior mirror, slow; wait at the line; look right and left, go on green |
| 6 | Pedestrian crossing: Trench Lock | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go once across |
| 7 | Roundabout, turn right (third exit): Queensway on to Hortonwood 30 | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Roundabout, ahead (second exit): Hortonwood 30 on to Hortonwood 30 | A silver car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix**: emerging left (1), a roundabout three times (2 right, the third exit; 7 right, the third exit; 8 ahead, the second exit), the pull-up and move-off pair (3, 4), traffic lights (5) and a pedestrian crossing (6). **Not here: a mini-roundabout, emerging right and a right turn across traffic**: the scene's mini-roundabouts are on Trench Road, by Hadley Park and at Hortonwood 30's east end, off the loop, and the loop's junctions are roundabouts and the Trench Lock lights; New Trench Road and Queensway are 50 mph roads with no side roads to turn into.

**Known junctions** (5 of 8): Hortonwood 35's end on Hortonwood 30 (1), the Crow Brook Roundabout (2, named on 18 of 29 traces), the Trench Lock lights (5), the Hadley Park Roundabout (7, named on 16) and the Orchard Farm Roundabout on Hortonwood 30 (8).

The route ends on Hortonwood 35 by the test centre, about 43 m from where it starts. The Hortonwood Roundabout (New Trench Road) is driven without a challenge: it is within 300 m of the pull-up.

### Checker

`node tools/centres/check_route.mjs telford-1`: 4.7 km; **97%** on likely roads (Hortonwood 30 1145 m, New Trench Road 1084 m, Queensway 646 m, Hortonwood 35 554 m, Trench Lock 501 m, Hortonwood 37 381 m, Hadley Park Roundabout 139 m, Hortonwood Roundabout 119 m); 5 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=telford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6** (the two authoring checks pass; every pause comes as depicted in all four drives, with no wheel off the road and no red light crossed, but none passes). **Unlisted** (no button).

- Roundabout lane path (the known engine limit), in every drive: the car's planned way touches the bollard at the end of Hortonwood 30's splitter island going in to the Crow Brook Roundabout (about 523.3, -227.5), and the bollards of Hortonwood 30's splitter islands going in to and out of the Orchard Farm Roundabout (about -309.0, 29.1 and -282.9, 21.2). Both are small roundabouts (11 m and 9 m) that Hortonwood 30 runs through: there is no way round them.
- With traffic, a background car crept past within 0.18 m of the car at the end of Hortonwood 35 (pattern 4); no stand over 29 s. Skip ahead was offered 5 times. To drive again once the roundabout lane path is fixed.

Fixed on the way (in the route): the crossing on Trench Lock stops the car 4.5 m short of its stop line (stopped 7 m short of the crossing, the pause point was past where the car halts for the red light, and the car stood there for good); the pull-up on Hortonwood 37 moved 20 m on, clear of a car parked at the kerb.

## With the roundabout fix (22 December 2026)

The drive result above is from before the changes to this route and the engine's roundabout lane fix (claude/roundabout-lane-fix, not merged yet). With that fix in a scratch copy: **6 of 6**, tested on a scene rebuilt with the fix and this centre's `osm-patches.json`. That scene has a field this branch cannot read, so the scene here is still the old one: rebuild it with the command in HOW_WE_BUILT_IT.md (fetch the map with `--patches`) once the fix is merged, and drive again. For the rebuilt scene the pull-up on Hortonwood 37 moved 73 m back, clear of cars parked there (0.40 m from the kerb, 29 m past Hortonwood 7), and two cars met at roundabouts pass the parked cars wider. **Unlisted** until the fix is merged.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right on the scene as built (not rebuilt): Hortonwood 30's made-up islands are taken off, as the map has none; the pull-up on
Hortonwood 37 is at the kerb; the cyclist is nearer when moving off is marked dangerous; and Hortonwood 37 is kept clear of
background traffic past its parked cars.
