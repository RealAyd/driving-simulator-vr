# Mill Hill (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 50) from the Mill Hill test centre,
Unit 9, Grannard Business Centre, Bunns Lane, Mill Hill, London NW7 2DQ (gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/mill-hill-london-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources name roads: routepov.com's 32 recorded traces (Bunn's Lane 32 of 32, Watford Way 22, The
Broadway 14) and drivingtesttips.biz's written routes (Bunns Lane and the Lyndhurst Avenue mini-roundabout every time).
So Bunn's Lane is *confirmed*; Watford Way and The Broadway *likely*.

## The Broadway and Bunn's Lane (scene `mill-hill-london-route-1`, 3.3 km) — unlisted

North-west on Bunn's Lane past the Lyndhurst Avenue mini-roundabout, right on to The Broadway, through its signal
crossings to Mill Hill Circus, south on Watford Way, left into The Rise, right on to Parkside, round by Hillside Grove
and Copthall Drive, right on to Bunn's Lane and west back to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Bunn's Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian crossing at the traffic lights: The Broadway | A pedestrian crossing at red | Interior mirror, slow; wait at the line; check both ways at green, go |
| 4 | Pedestrian crossing at the traffic lights: The Broadway, further north | A pedestrian crossing at red | Interior mirror, slow; wait at the line; check both ways at green, go |
| 5 | Emerging, right turn: The Rise on to Parkside | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Emerging, right turn: Copthall Drive on to Bunn's Lane | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Bunn's Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Bunn's Lane, nearer the centre | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: the pull-up and move-off pair (1, 2), signal crossings (3, 4), emerging right (5, 6), pedestrians (7, 8).
**Not here: a roundabout or mini-roundabout as a challenge, emerging left and a right turn**: the Lyndhurst Avenue and
The Broadway mini-roundabouts come before the first challenge's spacing allows, and Mill Hill Circus is
signal-controlled.

**Known junctions** (4 of 8): the Lyndhurst Avenue mini-roundabout (1, 2, confirmed) and The Broadway signal crossings
(3, 4) (*our reading*).

### Checker

`node tools/centres/check_route.mjs mill-hill-london-1`: 3.3 km; **80%** on confirmed or likely roads (Bunn's Lane
1297 m, Watford Way 860 m, The Broadway 504 m); 4 of 8 at known junctions; spacing met (the crossings 300 and 304 m
apart). All rules met.

### Drive

`ROUTES=mill-hill-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (the authoring rules and
the planned way pass). **Unlisted** (no button).

- Roundabout lane path: at the Lyndhurst Avenue mini-roundabout on Bunn's Lane, 150 m from the start, the car's planned
  way puts a wheel on the pavement (about -122.3, -94.1), in all four drives. The engine's roundabout lane layout is
  being fixed in another session; rerun the drive after that lands.

Fixed on the way: the blue car on Parkside was planned into The Rise, towards the car (it is given Parkside's own line
north); the challenges' road users otherwise came as depicted in the drives that reached them.

## 23 December 2026: listed

Changed: the pull-up moved 24 m up Bunn's Lane, clear of the mini-roundabout, and the two crossings' instructions 22 m on to keep the spacing; islands our layout rule made up on Parkside and Hillside Grove taken out. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
