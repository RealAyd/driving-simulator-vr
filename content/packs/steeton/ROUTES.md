# Steeton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 146) from the Steeton test centre,
Station Road, Steeton, Keighley BD20 6RW (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/steeton-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 11 recorded traces (Skipton Road 11, Station
Road 11, Steeton Grove 11, Aire Valley Bypass 10, Keighley Road 7, Main Road 6, Main Street 6, High Street 5; the page
lists only these eight). Every road is *likely*, none *confirmed*. Older route lists for this centre leave from an old
site and are not used (named in the evidence file). fskdriving.co.uk could not be read from this machine (22 December
2026); YouTube was not searched.

## Station Road and Skipton Road (scene `steeton-route-1`, 3.4 km)

Along Steeton Grove from the centre, right down Station Road, right at the lights along Skipton Road, right up
Thornhill Road, right along Halsteads Way and down Clough Avenue, left along Skipton Road, left at the lights up
Station Road and left into Steeton Grove. Departure 53.89986, -1.95121; return 53.89996, -1.95117 (Steeton Grove, by
the centre: the route ends where it starts).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Steeton Grove on to Station Road (53.89979, -1.94545) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Station Road on to Skipton Road (53.89587, -1.94806) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Pull up on Skipton Road (53.89599, -1.95154) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (53.89599, -1.95154) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Skipton Road into Thornhill Road (53.89587, -1.95696) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Halsteads Way (53.89748, -1.95484) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging left: Clough Avenue on to Skipton Road (53.89611, -1.95251) | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, left: Skipton Road on to Station Road (53.89577, -1.94839) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix**: emerging right and left (1, 7), lights turning right and left (2, 8), the pull-up and move-off pair (3,
4), a right turn across traffic (5), a pedestrian stepping out (6). **Not here: a roundabout, a mini-roundabout and a
pedestrian crossing.** The village has no mini-roundabout, and no zebra or signal crossing on the map. The one
roundabout in reach (Station Road and the Aire Valley Bypass, 70 mph roads on two sides) leads only on to the bypass
or towards Silsden, with no way back but the same road.

Station Road, Steeton Grove and the east end of Skipton Road are driven both ways: the centre has one way in.
The car pulls up 13 m sooner than it first did, so that "turn right" for Thornhill Road can be said 56 m before the turn with
300 m still between the two.
Challenges 2 and 8 are at the same lights from different arms, one turning right and one left.

### Checker

`node tools/centres/check_route.mjs steeton-1`: 3.4 km; **80%** on likely roads; 3 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=steeton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/steeton/steeton-route-1.png`.
