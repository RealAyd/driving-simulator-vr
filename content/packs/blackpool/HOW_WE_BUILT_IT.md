# How the Blackpool route was built

Route 1 (22 December 2026, the build-all order, row 102 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Unit 8, The Pavilions, Avroe Crescent, Blackpool FY4 2DP, with the notice that all tests
moved there on 15 April 2026. DVSA's position is on The Pavilions; routepov.com gives the same address, and all 15 of
its traces (last updated 30 October 2026) use Avroe Crescent and Amy Johnson Way. One source for roads, so every road
is likely. `content/sources/pass2/blackpool-evidence.json`.

## 2. Choose

Avroe Crescent, Amy Johnson Way and Squires Gate Lane are on every trace, Common Edge Road on six. The loop joins them
through the business park (Amy Johnson Way's southern loop and Vickers Way, the one stretch on no trace) so that no
road is driven twice except Avroe Crescent, and it has the right turn across traffic, two sets of lights, a signal
crossing and the roundabout. School Road and Midgeland Road, with a zebra and a mini-roundabout, were left out: they
meet at a crossroads of two through ways, which the planner cannot turn at, and Progress Way back would make 5 km.

## 3. Build

```sh
python3 -I tools/centres/fetch_osm.py bps.osm 53.77889 -3.02547 760 3
node tools/scenes/build_scene.mjs blackpool-route-1 "Blackpool" 53.77889 -3.02547 760 bps.osm 53.77741,-3.034775 53.777689,-3.034882
```

OpenStreetMap data fetched 22 December 2026. No map fixes were needed (no `osm-patches.json`). The road users' lane
paths are the planner's own lanes on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
