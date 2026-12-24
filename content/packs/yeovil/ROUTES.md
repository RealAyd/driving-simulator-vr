# Yeovil decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 111) from the Yeovil test centre,
Suite 2, Abbey Manor Business Centre, Preston Road, Yeovil BA20 2EN (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/yeovil-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 13 recorded traces (Preston Road 13, Bunford Lane 8, Thorne Lane 8, Kingston 7, Preston Road Roundabout 7, Reckleford 5, Sherborne Road 5, Western Avenue 5). So every road is *likely*,
none *confirmed*. Kingston (7 of 13), Reckleford and Sherborne Road (5 each) are in the town centre, east of the scene; Bunford Lane (8) runs south from the Preston Road Roundabout and does not loop back.

## Western Avenue and Thorne Lane (scene `yeovil-route-1`, 4.8 km)

Out of Abbots Meade, right along Preston Road, right at the Preston Road Roundabout up Western Avenue, ahead at the Stourton Way roundabout, right on to Thorne Lane, right at the Higher Eastern Hill roundabout (the second exit), right at the mini-roundabout down Larkhill Road, right at the Preston Road lights and right into Abbots Meade.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Preston Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Roundabout, turn right (third exit): Preston Road on to Western Avenue | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Roundabout, right (second exit): Thorne Lane on to Thorne Lane | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Mini-roundabout, right turn: Thorne Lane into Larkhill Road | A red car from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Pedestrian crossing: Larkhill Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go once across |
| 7 | Traffic lights, right turn: Larkhill Road on to Preston Road | The lights, red then green | Mirrors, signal right; wait at the line; look right and left, go on green |
| 8 | Right turn across oncoming traffic: Preston Road into Abbots Meade | A blue car coming along Preston Road | Mirrors, signal right; wait; check in, go |

**The mix**: the pull-up and move-off pair (1, 2), a roundabout twice (3 right, the third exit; 4 right, the second exit), a mini-roundabout (5, right), a pedestrian crossing (6), traffic lights with a right turn (7) and a right turn across oncoming traffic (8). **Not here: emerging left or right**: Abbots Meade's end on Preston Road is 67 m from the start, too close for a challenge of its own, and Western Avenue meets Thorne Lane at a one-way triangle, where the car merges rather than emerges.

**Known junctions** (4 of 8): the Preston Road Roundabout (3), the Higher Eastern Hill roundabout on Thorne Lane (4), the Thorne Lane and Larkhill Road mini-roundabout (5) and the Preston Road and Larkhill Road lights (7). *Our reading*, but for the Preston Road Roundabout, which 7 of 13 traces name.

The route ends on Abbots Meade by the test centre, about 14 m from where it starts. Larkhill Road (1.4 km) is not on the traces' list of most-used roads.

### Checker

`node tools/centres/check_route.mjs yeovil-1`: 4.8 km; **64%** on likely roads (Larkhill Road 1361 m, Western Avenue 1100 m, Preston Road 1097 m, Thorne Lane 782 m, Abbots Meade 146 m, Preston Road Roundabout 82 m, tertiary-894870350 60 m, tertiary-865782572 53 m); 4 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=yeovil-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6** (the two authoring checks pass; every pause comes as depicted in all four drives, but none passes). **Unlisted** (no button).

- Roundabout lane path (the known engine limit), at the Preston Road Roundabout: the car's planned way in from Preston Road touches the bollard at the start of Preston Road's splitter island (about -445.6, 448.6), and its way out into Western Avenue puts a wheel on the pavement (about -473, 418.5), in every drive. Preston Road reaches Western Avenue only through this roundabout.
- For information only, not kept in the route: with the car's way moved 0.6 m to the right for 12 m at that exit, the pavement is cleared but the car touches the bollard at the start of Western Avenue's splitter island (about -471.4, 417.9); the same 0.6 m at the Stourton Way roundabout's exit (a wheel on the pavement at about -502.6, 231) clears it.
- At the Larkhill Road mini-roundabout the car touches the speed-limit sign post at the end of Larkhill Road (about 119.8, -867.0) turning right.
- With traffic, nothing touched and no stand over 40 s (patterns 4 and 14); Skip ahead was offered 5 times. To drive again once the roundabout lane path is fixed.

## Review corrections (22 December 2026)

Challenge 4: Thorne Lane is the second exit and lies to the right (about 100 degrees), so the right answer is now a right signal. The car's line moved 0.5 to 0.6 m to the right at three corners: leaving the Preston Road Roundabout, the bend on Western Avenue and the Larkhill Road mini-roundabout (a sign post).

## With the roundabout fix (22 December 2026)

The drive result above is from before the changes to this route and the engine's roundabout lane fix (claude/roundabout-lane-fix, not merged yet). With that fix in a scratch copy: **6 of 6**, tested on a scene rebuilt with the fix and this centre's `osm-patches.json`. That scene has a field this branch cannot read, so the scene here is still the old one: rebuild it with the command in HOW_WE_BUILT_IT.md (fetch the map with `--patches`) once the fix is merged, and drive again. Two more changes for the rebuilt scene: the car met at Abbots Meade stops short of a parked car, and background traffic is kept off the narrow end of Thorne Lane where the black car comes in. **Unlisted** until the fix is merged.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right on the scene as built (not rebuilt): Western Avenue's two made-up islands are taken off, as the map has none; and the
car's line passes clear of the real island on Preston Road.
