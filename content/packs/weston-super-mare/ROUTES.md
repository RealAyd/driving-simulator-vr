# Weston-super-Mare decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 109) from the Weston-super-Mare test centre,
Plot 11, Sunnyside Road, North Industrial Estate, Weston-super-Mare BS23 3PZ (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/weston-super-mare-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 8 recorded traces (Drove Road 8, Sunnyside Road North 8, Brighton Road 7, Hildesheim Bridge 5, Flowerdown Bridge 4, Herluin Way 4, Locking Moor Road 4, Locking Road 4). So every road is *likely*,
none *confirmed*. Flowerdown Bridge, Herluin Way and Locking Moor Road (4 of 8 each) are east of the scene.

## Drove Road and Locking Road (scene `weston-super-mare-route-1`, 2.7 km)

South down Sunnyside Road North, left along Brighton Road, left up Drove Road, left at the Drove Road roundabout over Hildesheim Bridge, round the Station Road roundabout and up Francis Fox Road, right along Locking Road, right at the lights down Drove Road, ahead at the Drove Road roundabout, right into Addicott Road and right on to Sunnyside Road North, back to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Sunnyside Road North | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pull up on Drove Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian crossing: Hildesheim Bridge | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go once across |
| 5 | Traffic lights, right turn: Locking Road on to Drove Road | The lights, red then green | Mirrors, signal right; wait at the line; look right and left, go on green |
| 6 | Roundabout, ahead (second exit): Drove Road on to Drove Road | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 7 | Right turn across oncoming traffic: Drove Road into Addicott Road | A red car coming along Drove Road | Mirrors, signal right; wait; check in, go |
| 8 | Emerging right: Addicott Road on to Sunnyside Road North | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: someone stepping out (1), the pull-up and move-off pair (2, 3), a pedestrian crossing (4), traffic lights with a right turn (5), a roundabout (6, ahead, the second exit), a right turn across oncoming traffic (7) and emerging right (8). **Not here: a mini-roundabout and emerging left**: the scene's mini-roundabouts are on Clarendon Road, Oxford Street and Lonsdale Avenue, off the traced roads; the left turn out of Brighton Road on to Drove Road (0.3 km in) is within 300 m of the pull-up, so it is driven without a challenge.

**Known junctions** (3 of 8): Hildesheim Bridge's west end at the Station Road roundabout (4), the Locking Road and Drove Road lights (5) and the Drove Road roundabout (6). *Our reading*: the traces name roads, not junctions.

The route ends on Sunnyside Road North at the test centre, about 7 m from where it starts. The crossing in challenge 4 is the signal crossing on Hildesheim Bridge's arm of the Station Road roundabout: its quiet circle is 10 m, clear of the roundabout's other entries.

### Checker

`node tools/centres/check_route.mjs weston-super-mare-1`: 2.7 km; **77%** on likely roads (Drove Road 1086 m, Locking Road 400 m, Sunnyside Road North 230 m, Addicott Road 228 m, Brighton Road 169 m, Hildesheim Bridge 163 m, Great Western Bridge 145 m, a370-38133461 80 m); 3 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=weston-super-mare-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (22 December 2026, after the last change). **Listed.**

Fixed on the way (in the route): the start put on the car's own lane of Sunnyside Road North (the scene's start point is in the other lane; the car stood still).

## Review corrections (22 December 2026)

Challenge 8: the blue car turned into Addicott Road, the learner's own road, and never crossed the learner's way. It now goes on along Sunnyside Road North, and is past when the last stage says so.
