# Aberfeldy decision route

**Evidence weak: 95% of the length is on roads the sources name; the only source is an older published list, with no recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 255) from the Aberfeldy test centre, Town Hall, Crieff Road, Aberfeldy, PH15 2BJ
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/aberfeldy-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** An older published route list (intensivelessons.co.uk, undated) names 14 roads, used for their names only. In all 0 roads are *confirmed* (two sources) and 14 *likely* (one).

**Start and finish.** On Crieff Road, 200 m up from the test centre, heading down into the town; the drive ends just past the lights, 100 m from the centre. Start 56.61605, -3.86637; end 56.61832, -3.86802.

## Kenmore Street and Dunkeld Street (scene `aberfeldy-route-1`, 2.8 km)

Down Crieff Road, left at the lights along Kenmore Street, right at the mini-roundabout up Taybridge Drive, right down Taybridge Road, left at the lights along Bank Street, on across The Square mini-roundabout into Dunkeld Street, left into Home Street, left along Market Street, left down Chapel Street, right at the mini-roundabout, back along Bank Street, and left at the lights into Crieff Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Crieff Road on to Kenmore Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Mini-roundabout, right: Kenmore Street at Taybridge Drive | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Emerging right: Taybridge Drive on to Taybridge Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Traffic lights, left: Taybridge Road on to Bank Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Pull up on Home Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Mini-roundabout, right: Chapel Street at The Square | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Traffic lights, left: Bank Street on to Crieff Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix**: traffic lights, turning left (1, 4, 8), two mini-roundabouts, turning right (2, 7), emerging right (3) and the pull-up and move-off pair (5, 6). **Not here:** a large roundabout (the town has none), the zebra crossing on Dunkeld Street as a challenge (driven over, 300 m past the lights and 200 m before the pull-up), a right turn across oncoming traffic (none on this loop) and emerging left.

**Known junctions** (6 of 8): Crieff Road lights (1); Taybridge Drive mini-roundabout (2); Taybridge Drive at Taybridge Road (3); Crieff Road lights (4); The Square mini-roundabout (7); Crieff Road lights (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.61881, -3.86836; 2 56.61802, -3.87352; 3 56.62111, -3.87230; 4 56.61918, -3.86856; 5 56.62138, -3.86302; 6 56.62141, -3.86304; 7 56.61978, -3.86486; 8 56.61906, -3.86806.

### Checker

`node tools/centres/check_route.mjs aberfeldy-1`: 2.8 km; **95%** on confirmed or likely roads; 6 of 8 at known junctions; closest two challenges 310 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Crieff Road 451 m, Taybridge Drive 377 m, Kenmore Street 338 m, Taybridge Road 335 m, Bank Street 318 m, Chapel Street 226 m, Home Street 196 m, Dunkeld Street 193 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 0% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: "At the lights, turn left, please.".
