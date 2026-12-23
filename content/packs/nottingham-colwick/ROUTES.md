# Nottingham (Colwick) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 20) from the Nottingham (Colwick) test
centre, Private Road No. 5, Colwick Industrial Estate, Nottingham NG4 2JU (gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/nottingham-colwick-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 13 recorded traces, all starting at Morris Court, Private Road 3
(Private Road No. 3 and No. 5 13, Colwick Loop Road, Station Road and Victoria Road 11, Chaworth Road, Meadow Road and
Mile End Road 9). So every road is *likely*, none *confirmed*.

## Colwick Loop Road and Victoria Road (scene `nottingham-colwick-route-1`, 4.1 km) — unlisted

North up Private Road No. 5, west along Private Road No. 3 and through its roundabout, north up Private Road No. 1,
right at the lights on to Colwick Loop Road, left at the Victoria Park Way lights on to Victoria Road, left at the
Meadow Road mini-roundabout, down Meadow Road and Chaworth Road, across Colwick Loop Road at the lights, back along
Private Road No. 3 and right into Private Road No. 5.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Private Road No. 5 on to Private Road No. 3 | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, ahead: Colwick Loop Road at the Private Road No. 3 link | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 3 | Zebra crossing: Victoria Road | A pedestrian crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Mini-roundabout, left: Victoria Road on to Meadow Road | A black car from the right | Mirrors, signal left; look right, give way; look right, go |
| 5 | Pull up on Chaworth Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, ahead: Private Road No. 1 across Colwick Loop Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 8 | Right turn across oncoming traffic: Private Road No. 3 into Private Road No. 5 | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging left (1), lights (2, 7), a zebra (3), a mini-roundabout (4), the pull-up and move-off pair (5, 6),
a right turn across traffic (8). **Not here: a roundabout challenge and emerging right** (the Private Road No. 3
roundabout is driven but carries no challenge).

### Checker

`node tools/centres/check_route.mjs nottingham-colwick-1`: 4.1 km; **82%** on likely roads (Private Road No. 3 1081 m,
Colwick Loop Road 850 m, Victoria Road 659 m, Chaworth Road 328 m, Private Road No. 5 268 m, Meadow Road 191 m); 4 of 8
at known junctions; spacing met. All rules met.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=nottingham-colwick-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**, unchanged: the right turn from Private Road No. 1 on to Colwick Loop Road (pavement at -338.6, 283.3) is a dual-carriageway junction, not a roundabout. Still unlisted.

Before it:

`ROUTES=nottingham-colwick-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **not passing** (the plan check
passes; the four drives fail on one fault). **Unlisted** (no button).

- A wheel on the pavement turning right from Private Road No. 1 on to Colwick Loop Road (at the lights, about
  -338.6, 283.3): the planned way crosses the westbound carriageway and turns hard on the central reservation's nose.
  Shifting the car's way 2 m either side made it worse. The other route north, by the Private Road No. 3 link to the
  Colwick Loop Road lights, cannot be planned (the right turn there on to the eastbound carriageway). An engine fix to
  the lane path through a dual-carriageway right turn is needed.

Fixed on the way: the cyclist set going about 150 m behind the pull-up, and passing 2.2 m out from the car's lane.

## 23 December 2026: listed

Changed: the middle of the Colwick Loop Road crossroads and two slips given their road surface; the lights held at their own stop line; more room for the oncoming car; the Great Northern Way crossroads kept clear. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
