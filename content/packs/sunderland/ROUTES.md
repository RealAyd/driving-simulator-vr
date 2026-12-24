# Sunderland decision route

**Evidence weak: 54% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 23 December 2026, row 45) from the test centre: Sunderland Driving Test Centre, Riverbank Road, North Hylton Road Industrial Estate, Sunderland SR5 3JJ (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/sunderland-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 38 recorded traces (Riverbank Road 36, Castletown Way 32, Cowies Way and Wessington Way 22, Northern Spire and Pallion New Road 20, Silksworth Row 19, Saint Michael's Way 18). Every road is *likely*, none *confirmed*.

## Castletown Way and Wessington Way (scene `sunderland-route-1`, 2.4 km)

Along Riverbank Road, right on to Castletown Way, right along Castletown Road, left down Dene Road, over the Wessington Way roundabout, east along Wessington Way, left at the lights up Castletown Way, left at the lights along North Hylton Road, on along Washington Road and left into Riverbank Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Riverbank Road on to Castletown Way | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Castletown Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Castletown Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, ahead: the link from Dene Road at the Wessington Way roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Traffic lights, left: Wessington Way on to Castletown Way | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Traffic lights, left: Castletown Way on to North Hylton Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**Seven challenges, not eight** (the owner's decision for loops that cannot fit eight 300 m apart): the loop is 2.4 km. **Not here: a right turn across oncoming traffic, a pedestrian crossing challenge, a mini-roundabout and emerging left**: Castletown Way and Wessington Way are dual carriageways, and the right turn into Castletown Road is too near the first challenge.

**Known junctions** (3 of 7): Riverbank Road and Castletown Way (1) and the Castletown Way and Wessington Way lights (6), where two traced roads meet (*our reading*); the checker also counts one more on Castletown Way.

**Driven twice.** None but the end of Riverbank Road.

### Checker

`node tools/centres/check_route.mjs sunderland-1`: 2.4 km; **54%** on traced roads; 3 of 7 at known junctions; all rules met.
Roads: Castletown Road 611 m, Wessington Way 566 m, Castletown Way 463 m, Riverbank Road 290 m, Dene Road 182 m, North Hylton Road 163 m, Washington Road 107 m, unclassified-70553385 40 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
