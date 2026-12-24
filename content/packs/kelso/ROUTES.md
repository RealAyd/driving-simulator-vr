# Kelso decision route

**Evidence weak: 55% of the length is on traced roads (under 60%), from one source with 16 traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 215) from the Kelso test centre, Lloyd Land Rover, Pinnaclehill Industrial Estate, Lee Forbes Way, Kelso, TD5 8DW
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/kelso-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 16 recorded traces name Yetholm Road 16, Hunter's Bridge 12, Rotary Way 12, Bridge Street 8, Bullet Loan 8, Edinburgh Road 8, Pipewell Brae 7, Kelso Bridge 6. In all 0 roads are *confirmed* (two sources) and 8 *likely* (one).

**Start and finish.** On the industrial estate road by the Lloyd Land Rover building, heading out to Yetholm Road; the drive ends back on it. Start 55.58994, -2.42606; end 55.58967, -2.42670.

## Kelso Bridge and Hunter's Bridge (scene `kelso-route-1`, 3.8 km)

Right on to Yetholm Road, the second exit at the Pinnaclehill roundabout into Station Road, on across the Jedburgh Road mini-roundabout and along the river, right over Kelso Bridge into Bridge Street, right into The Square and on through Woodmarket, on across the Rose Lane mini-roundabout, the third exit at the Coldstream Road roundabout on to Bullet Loan and Hunter's Bridge, along Rotary Way, the second exit at the Pinnaclehill roundabout on to Yetholm Road, and left into the estate.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the industrial estate road on to Yetholm Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Mini-roundabout, ahead: Station Road at Jedburgh Road | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Pull up on the road by the river | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Bridge Street into The Square | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Mini-roundabout, ahead: Coalmarket at Rose Lane | A red car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Roundabout, right: Shedden Park Road at the Coldstream Road roundabout | A black car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Pedestrian crossing (lights): Rotary Way | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: emerging right (1), two mini-roundabouts (2, 6), the pull-up and move-off pair (3, 4), a right turn across oncoming traffic (5), a roundabout (7) and a signal crossing (8). **Not here:** traffic lights at a junction (Kelso has none) and emerging left.

**Known junctions** (4 of 8): Yetholm Road at the industrial estate road (1); Bridge Street at The Square (5); Coldstream Road roundabout (7); Rotary Way crossing (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.58925, -2.42757; 2 55.59305, -2.43142; 3 55.59366, -2.43527; 4 55.59369, -2.43528; 5 55.59791, -2.43382; 6 55.59898, -2.43009; 7 55.60062, -2.42631; 8 55.59094, -2.42772.

### Checker

`node tools/centres/check_route.mjs kelso-1`: 3.8 km; **55%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Rotary Way 913 m, Hunter's Bridge 386 m, b6352-32565789 355 m, Station Road 325 m, Shedden Park Road 301 m, Bridge Street 273 m, Yetholm Road 262 m, tertiary-94377639 206 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
