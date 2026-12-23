# Barnet (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 38) from the Barnet test centre, Raydean
House, 15-17 Western Parade, Barnet EN5 1AD (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/barnet-london-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources. routepov.com's 24 recorded traces (Great North Road 24, High Street 22, Barnet Hill 20,
Barnet Road 18, Mays Lane 16, Pricklers Hill 14, East Barnet Road and St Albans Road 13); drivingtesttips.biz's
turn-by-turn lists for routes 4 to 9 (one author), which name Raydean Road, Station Road, Warwick Road, Potters Lane,
Potters Road and Meadway and the junctions between them. Great North Road and Barnet Hill are *confirmed*; the rest of
this route's roads *likely*. YouTube was not searched for this centre (no videos in its pass 1 entry).

**Start and finish.** Out of Raydean Road (51.644724, -0.186367, facing north-east) and left on to the Great North
Road, as every route list starts; back right off the Great North Road into Raydean Road (51.645191, -0.185455), as every
list ends. Map route line: `content/sources/pass2/barnet-london/barnet-london-1.png`.

## Station Road and Meadway (scene `barnet-london-route-1`, 3.3 km)

North-west up the Great North Road, right at the lights on to Station Road, left into Warwick Road, right at its end on
to Potters Lane, left on to Meadway, left at the Meadway lights on to Barnet Hill, south down Barnet Hill and the Great
North Road through Underhill, and right into Raydean Road.

| # | Challenge | Direction given at (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Traffic lights, right turn: Great North Road on to Station Road | 51.646054, -0.186544 | (lights red) | Mirrors, signal right; wait at the line; look both ways, go on green |
| 2 | Pedestrian stepping out: Station Road | 51.647395, -0.184268 | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Emerging, right turn: Warwick Road on to Potters Lane | 51.652054, -0.186053 | A blue car from the right | Mirrors, signal right; look right, give way; look right, left, right, go |
| 4 | Pull up on Meadway | 51.652732, -0.191297 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | 51.652732, -0.191297 | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights, left turn: Meadway on to Barnet Hill | 51.651463, -0.195452 | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Pedestrian crossing at the traffic lights: Barnet Hill past Underhill | 51.647803, -0.190341 | A pedestrian on the crossing | Interior mirror, slow; wait at the line; look both ways, go on green |
| 8 | Right turn across oncoming traffic: Great North Road into Raydean Road | 51.645743, -0.186088 | A grey car coming up from Pricklers Hill | Mirrors, signal right; wait; check Raydean Road, turn |

New examiner sentences: none (all as on other routes: "At the traffic lights, turn right, please.", "Follow the road
ahead, please.", "At the end of the road, turn right, please.", "Pull up on the left at a convenient place, please.",
"Move off when you're ready, please.", "At the traffic lights, turn left, please.", "Take the next road on the right,
please.").

**The mix**: lights (1, 6), a pedestrian stepping out (2), emerging right (3), the pull-up and move-off pair (4, 5), a
signal crossing (7), a right turn (8). **Not here: a roundabout, a mini-roundabout and emerging left**: the loop's only
mini-roundabout is in the High Barnet station car park, and the Wood Street roundabouts are on the west loop (route 2).

**Checked against the review findings.** The pull-up on Meadway is 65 m past the King Edward Road bus stop and 60 m
short of Meadway Close (no junction within 10 m either side, no bus stop at or opposite, no zig-zags); Meadway has no
cars parked at the kerb in the scene. Raydean Road is the first road on the right after the last direction (Greenhill
Park, between, is on the left). The blue car and the grey car each cross the car's way; the pedestrian at the signal
crossing is on the far footway when the lights turn green. Every road on the loop is 30 mph; no speed is stated.

**Known junctions** (5 of 8): the Station Road lights (1), the end of Warwick Road (3), the Meadway lights (6), the
Underhill lights (7, by the crossing) and Raydean Road (8), each named by drivingtesttips.biz's lists.

### Checker

`node tools/centres/check_route.mjs barnet-london-1`: 3.3 km; **99%** on confirmed or likely roads (Meadway 815 m,
Barnet Hill 765 m, Warwick Road 540 m, Great North Road 441 m, Station Road 438 m, Raydean Road 157 m, Potters Lane
79 m); 5 of 8 at known junctions; spacing met (closest 320 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=barnet-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): with traffic, a car turning from Meadway into Potters Lane met the car turning out of
it, and a car coming out of King Edward Road stood in its way, so the emerging-right challenge keeps both mouths clear
until the car is past King Edward Road; the signal crossing's quiet circles were drawn tighter, off the Underhill
gyratory's other carriageway.
