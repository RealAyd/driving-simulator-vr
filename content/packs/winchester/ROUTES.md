# Winchester decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 147) from the Winchester test centre,
Christchurch Road, Winchester SO23 9SY (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/winchester-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 10 recorded traces (Christchurch Road 10, St
Cross Road 9, Romsey Road 8, Southgate Street 8, Andover Road 5, Eastgate Street 5, Jewry Street 5, Stockbridge Road
5; the page lists only these eight). Every road is *likely*, none *confirmed*. fskdriving.co.uk could not be read from
this machine (22 December 2026); YouTube was not searched.

## St Cross Road and Romsey Road (scene `winchester-route-1`, 4.2 km)

Out of the test centre and right down Christchurch Road, left along Lower Stanmore Lane, left at the lights up St
Cross Road and Southgate Street, left along High Street, left at the mini-roundabout into Romsey Road, left along St
James' Lane, right down Christchurch Road and right into the centre. Departure 51.05698, -1.32287; return 51.05683,
-1.32290 (the route ends in the centre's way in).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the test centre on to Christchurch Road (51.05638, -1.32243) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Christchurch Road (51.05277, -1.32397) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, left: Lower Stanmore Lane on to St Cross Road (51.05076, -1.32275) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 4 | Zebra crossing: St Cross Road (51.06001, -1.31858) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Mini-roundabout, left: High Street at the Romsey Road mini-roundabout (51.06365, -1.31936) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pull up on Romsey Road (51.06270, -1.32521) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off (51.06269, -1.32525) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Pedestrian stepping out: Christchurch Road (51.05778, -1.32171) | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging right (1), pedestrians stepping out (2, 8), lights (3), a zebra (4), a mini-roundabout (5), the
pull-up and move-off pair (6, 7). **Not here: a roundabout, emerging left and a right turn across traffic challenge.**
There is no larger roundabout nearer than Bar End (M3). The right turns on the route cannot carry the challenge: cars
parked by the centre's way in push oncoming traffic over the centre line, on to the waiting car, and St James' Lane is
one lane wide where the car would wait for Christchurch Road.

The Southgate Street lights and the zebra by St Michael's Road are driven with no challenge (each is under 300 m from
another).

### Map fixes (`osm-patches.json`)

The driveway off Christchurch Road along the north side of the building the map names Driving Test Centre is named
"Driving Test Centre", so the car can start and finish there. That it is the way candidates use is our reading of the
map, not confirmed.

### Checker

`node tools/centres/check_route.mjs winchester-1`: 4.2 km; **74%** on likely roads; 3 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=winchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/winchester/winchester-route-1.png`.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: the St Cross zebra's kept-clear ring no longer covers Canon Street's give way line; traffic is kept off the top of Saint James' Lane for the right turn; three parked cars on Saint James' Lane left out (`src/decision/kerbClear.json`: traffic both ways jammed there).
