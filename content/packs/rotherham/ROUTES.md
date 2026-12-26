# Rotherham decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 108) from the Rotherham test centre,
Mangham Way, off Mangham Road, Rotherham S61 4RL (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/rotherham-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 20 recorded traces (Mangham Road 20, Mangham Way 20, Taylors Lane 17, Centenary Way 15, College Road Roundabout 15, Greasbrough Road 13, Greasbrough Street 13, Car Hill 10). So every road is *likely*,
none *confirmed*. Taylors Lane (17 of 20) is north-east of the scene; Centenary Way and the College Road Roundabout (15) are at its southern edge.

## Mangham Road and Greasbrough Street (scene `rotherham-route-1`, 3.0 km)

Out of Mangham Way, left on to Mangham Road, left at the Car Hill roundabout down Greasbrough Road and Greasbrough Street, right into Hope Street, left on to Tenter Street, left back on to Greasbrough Street, up Greasbrough Road to the Car Hill roundabout, right on to Mangham Road and right into Mangham Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, turn left (first exit): Mangham Road on to Greasbrough Road | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Right turn across oncoming traffic: Greasbrough Street into Hope Street | A red car coming along Greasbrough Street | Mirrors, signal right; wait; check in, go |
| 3 | Emerging left: Hope Street on to Tenter Street | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Pull up on Greasbrough Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, turn right (third exit): Greasbrough Road on to Mangham Road | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Right turn across oncoming traffic: Mangham Road into Mangham Way | A silver car coming along Mangham Road | Mirrors, signal right; wait; check in, go |

**The mix**: a roundabout twice (1 left, the first exit; 6 right, the third exit), right turns across oncoming traffic (2, 7), emerging left (3), and the pull-up and move-off pair (4, 5). **Not here: lights, a mini-roundabout, a pedestrian crossing and emerging right**: the scene has no mini-roundabout or crossing on the traced roads; the nearest lights are on Centenary Way and at the College Road Roundabout (a signalled gyratory at the scene's southern edge), and Greasbrough Road does not join Centenary Way on the map, so no loop of the usual length reaches them.

**Seven** (`tools/centres/challengeCount.mjs`), since 25 December 2026. An eighth, 300 m from those either side, can only be on 210 m of Greasbrough Road between the roundabout and Hope Street: a dual carriageway there, with no lights, crossing or turn on the way. Someone stepping out over one half of it, with nothing to walk to, was taken out.

**Known junctions** (3 of 7): the Car Hill roundabout, where Mangham Road, Greasbrough Road and Car Hill meet (1 and 6), and Mangham Way's end on Mangham Road, both on all 20 traces (7). *Our reading*: the traces name roads, not junctions.

The route ends on Mangham Way, about 16 m from where it starts.

### Checker

`node tools/centres/check_route.mjs rotherham-1`: 3.0 km; **82%** on likely roads (Greasbrough Road 1097 m, Greasbrough Street 735 m, Mangham Road 459 m, Hope Street 312 m, Tenter Street 244 m, Mangham Way 174 m); 3 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=rotherham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6** (the two authoring checks pass; no drive passes). **Unlisted** (no button).

- Roundabout lane path (the known engine limit): leaving, the car's planned way from Mangham Road on to the Car Hill roundabout runs over the bollard at the start of Mangham Road's splitter island (about -344.7, -248.9), 318 m into the route, in every drive. It cannot be routed round: Mangham Road reaches the rest of the traced roads only through this roundabout (Taylors Lane, the other way, is outside the scene and leads away from them).
- For information only, not kept in the route: with the car's way moved 1.5 m to the left over that entry (a `shifts` entry from 306 m to 320 m), the right-answers drive passes with nothing hit; a shift that large was not kept (the brief: avoid large shifts while the lane path is being fixed).
- With traffic (pattern 4) a background car also came within 0.24 m of the car at the end of Mangham Way, 19 s in, and a cyclist held traffic for 47 s on Tenter Street; patterns 14 and Skip ahead did not finish. To drive again once the lane path is fixed.

## With the roundabout fix (22 December 2026)

The drive result above is from before the changes to this route and the engine's roundabout lane fix (claude/roundabout-lane-fix, not merged yet). With that fix in a scratch copy: **5 of 6 (traffic pattern 14 fails: the drive does not finish)**, tested on the scene as built (a rebuilt one is the same). The blue car met at Tenter Street now drives 250 m, not 450 m, so Skip ahead no longer lands on it; the car's line moved 0.3 m to the left on Mangham Road, where it passed a car with 0.24 m to spare. **Unlisted** until the fix is merged.

## 23 December 2026: listed

Changed: an island our layout rule made up on Mangham Road taken out; Hope Street's bend and the end of Tenter Street kept clear. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
