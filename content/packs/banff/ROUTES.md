# Banff decision route

**Evidence weak: 84% of the length is on roads the sources name; 59% is on the roads most used by the 18 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 223) from the Banff test centre, Driving Test Centre Banff, Ground Floor Banff Castle, Banff, AB45 1DL
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/banff-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 18 recorded traces name Seafield Street 17, Castle Street 16, High Street 14, Boyndie Street West 11, Sandyhill Road 11, Boyndie Road 9, Victoria Place 9, Whinhill Road 8. An older published route list (intensivelessons.co.uk, undated) names 24 roads, used for their names only. In all 6 roads are *confirmed* (two sources) and 20 *likely* (one).

**Start and finish.** On Castle Street outside Banff Castle, heading south; the drive ends back on it. Start 57.66635, -2.52356; end 57.66616, -2.52354.

## Bellevue Road and Seafield Street (scene `banff-route-1`, 2.4 km)

South along Castle Street and High Street, on to Sandyhill Road, right at the mini-roundabout up Bellevue Road, right on to Whinhill Road, the second exit at the roundabout into Duncan Street, right at its end on to Boyndie Street West, on along Seafield Street, and right into Castle Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Mini-roundabout, right: Sandyhill Road at Bellevue Road | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Pedestrian stepping out: Bellevue Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Emerging right: Bellevue Road on to Whinhill Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Roundabout, ahead: Whinhill Road at the Tannery Street roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Emerging right: Duncan Street on to Boyndie Street West | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pull up on Seafield Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: a signal crossing (1), a mini-roundabout (2), a pedestrian stepping out (3), emerging right (4, 6), a roundabout (5) and the pull-up and move-off pair (7, 8). **Not here:** traffic lights at a junction (the town has none), a right turn across oncoming traffic (every right turn on this loop is at a road's end or a roundabout) and emerging left.

**Known junctions** (4 of 8): High Street crossing (1); Bellevue Road mini-roundabout (2); Bellevue Road at Whinhill Road (4); Tannery Street roundabout (5) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.66494, -2.52338; 2 57.66107, -2.52508; 3 57.66164, -2.52938; 4 57.66302, -2.53473; 5 57.66448, -2.53157; 6 57.66717, -2.53214; 7 57.66675, -2.52756; 8 57.66676, -2.52751.

### Checker

`node tools/centres/check_route.mjs banff-1`: 2.4 km; **84%** on confirmed or likely roads (59% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 304 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Bellevue Road 618 m, Seafield Street 342 m, Duncan Street 287 m, Whinhill Road 258 m, High Street 247 m, Castle Street 232 m, Sandyhill Road 230 m, Boyndie Street West 124 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
