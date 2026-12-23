# Coventry decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 44) from the Coventry test centre,
42 Bayton Road, Bayton Road Industrial Estate, Exhall, Coventry CV7 9EJ (gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/coventry-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources name roads: routepov.com's 21 recorded traces (Bayton Road 21 of 21, Coventry Road Exhall
18, Longford Road 16) and drivingtesttips.biz's written routes, every one of which leaves left on Bayton Road and turns
right at the lights on to Coventry Road Exhall. So Bayton Road, Coventry Road Exhall and that junction are
*confirmed*.

## Bayton Road and Coventry Road (scene `coventry-route-1`, 2.9 km) — unlisted

West along Bayton Road, right at the Coventry Road Exhall lights, north up Coventry Road Exhall, right into Colliery
Lane where the road becomes Black Bank, round to Bayton Road, right on to it, south down Bayton Road and right at the
Stephenson Road roundabout back towards the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Bayton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, right turn: Bayton Road on to Coventry Road Exhall | Red light | Mirrors, signal right; stop at the line; look both ways at green, go |
| 3 | Pull up on Coventry Road Exhall | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Coventry Road Exhall | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Right turn across oncoming traffic: into Colliery Lane | A red car coming down from Black Bank | Mirrors, signal right; wait; check in, go |
| 7 | Emerging right: Bayton Road on to Bayton Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Roundabout, turn right (second exit): the Stephenson Road roundabout | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: pedestrians (1, 5), lights (2), the pull-up and move-off pair (3, 4), a right turn (6), emerging right
(7), a roundabout (8). **Not here: a mini-roundabout, emerging left and a pedestrian crossing**: the Coventry Road
Exhall signal crossing is 230 m past the lights (under the 300 m spacing), and the scene's one mini-roundabout is on
Blackhorse Road, on a second route's way south.

**Known junctions** (4 of 8): the Bayton Road and Coventry Road Exhall lights (2, confirmed), Coventry Road Exhall at
Black Bank and Colliery Lane (6), the Bayton Road bend (7) and the Stephenson Road roundabout (8) (*our reading*).

### Checker

`node tools/centres/check_route.mjs coventry-1`: 2.9 km; **81%** on confirmed or likely roads (Bayton Road 1273 m,
Coventry Road Exhall 1105 m); 4 of 8 at known junctions; spacing met (closest 311 m, the pull-up and move-off pair
aside). All rules met.

### Drive

`ROUTES=coventry-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (the authoring rules and the
planned way pass). **Unlisted** (no button).

- Roundabout lane path: at the Stephenson Road roundabout the car's planned way in and out hits the splitter islands'
  bollards (at about 283.7, -208.8 on the Bayton Road entry and 253.2, -180.2 on the exit), in all four drives. Every
  other pause comes as depicted. The engine's roundabout lane layout is being fixed in another session; rerun the drive
  after that lands.

Fixed on the way: the cyclist passing the pulled-up car was 1.8 m from it; the car now pulls in 0.7 m and the cyclist
rides 1.7 m right of the lane's middle.

## 23 December 2026: listed

Changed: two islands our layout rule made up on Bayton Road taken out. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
