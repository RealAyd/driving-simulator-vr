# Featherstone decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 14) from the Featherstone test centre,
Cat and Kittens Lane, Featherstone, Wolverhampton WV10 7JD (DVSA's postcode; gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/featherstone-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** 12 of routepov.com's 19 recorded test traces start on Cat and Kittens Lane by the centre (the other 7 at
plus codes beside it). The site's service roads are not joined to the road network in OpenStreetMap, so the drive
starts on Cat and Kittens Lane, south of the site.

**Evidence.** One source names roads: routepov.com's 19 recorded traces (Cat and Kittens Lane 19, Cannock Road 17, New
Road 16, Paradise Lane 15, Legs Lane 13, Northycote Lane 13, Dark Lane 9, Hilton Lane 9). So every road is *likely*,
none *confirmed*. **Thin:** Cannock Road is 1.4 km east of the scene's roads, and Paradise Lane, Dark Lane and New Road
are 0.6 to 1.4 km north of the centre, outside the scene; the route uses three of the eight roads.

## Cat and Kittens Lane and Legs Lane (scene `featherstone-route-1`, 4.8 km)

South down Cat and Kittens Lane, pulling up and moving off, on down Northycote Lane, right at the Legs Lane roundabout,
west along Legs Lane, round the estate west of it (Primrose Avenue, Cottage Lane, Farmbrook Avenue, Mill Green, Taunton
Avenue, Fontwell Road), up Springfield Lane, east along Greenfield Lane and left back on to Cat and Kittens Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Cat and Kittens Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Roundabout, turn right (second exit): Northycote Lane on to Legs Lane | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Pedestrian stepping out: Legs Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Right turn across oncoming traffic: Cottage Lane into Farmbrook Avenue | A red car coming along Cottage Lane | Mirrors, signal right; wait; check in, go |
| 6 | Right turn across oncoming traffic: Milldale Road into Mill Green | A black car coming along Milldale Road | Mirrors, signal right; wait; check in, go |
| 7 | Emerging right: Fontwell Road on to Springfield Lane | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Emerging left: Greenfield Lane on to Cat and Kittens Lane | A silver car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The pull-up** (1, 2). Cat and Kittens Lane is 60 mph by the centre, too fast to be asked to stop on: the pull-up is further down, on its 30 mph part.

**The mix** (rule 4): the pull-up and move-off pair (1, 2), a roundabout (3), a pedestrian stepping out (4), right turns
(5, 6), emerging right (7) and left (8). **Not here: traffic lights, a mini-roundabout and a pedestrian crossing**: the
scene's roads near the traced ones have none on a loop of the usual length.

**Known junctions** (2 of 8): the Northycote Lane and Legs Lane roundabout (3) and the Cat and Kittens Lane, Northycote
Lane and Greenfield Lane junction (8), each *our reading* (two roads the traces use meet there).

### Checker

`node tools/centres/check_route.mjs featherstone-1`: 4.8 km; **52%** on likely roads (Cat and Kittens Lane 1394 m,
Northycote Lane 646 m, Legs Lane 414 m); **2 of 8 at known junctions**; spacing met (closest 340 m, the pull-up and
move-off pair aside); the mix lacks the kinds above. All rules met.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=featherstone-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **1 of 6**. At the Legs Lane and Cromwell Road roundabout the car no longer hits the splitter bollard, but still puts its middle on the pavement at (-228.6, 445.2). The red car's path along Cottage Lane still runs into parked cars. Still unlisted (not in `src/decision/routes/index.ts`).

Before it:

`ROUTES=featherstone-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **1 of 6** (the authoring rules).
**Unlisted** (not in `src/decision/routes/index.ts`, no button) until these are fixed:

- **Roundabout lane path.** On Legs Lane the route goes round the unnamed roundabout where Cromwell Road crosses
  (scene (-207, 462)); the planned lane cuts outside the ring on its west side, so the car hits the splitter bollard on
  the east arm and drives on the pavement at (-228.7, 445.3) in the right-answers run, both traffic patterns and Skip
  ahead. The way round it is in the planner's lane through small roundabouts, not in this route.
- The red car's path along Cottage Lane (challenge 5) runs into cars parked at the kerb: move it out.
- With Skip ahead, the car touches the pavement on the tight bend from Holme Mill into Milldale Road at (-780.2, 415.1).
