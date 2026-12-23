# How the Birmingham (Shirley) route was built

Route 1 (21 December 2026, the build-all order, row 40 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chingford (London), Atherton (Manchester) and Bodmin
routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on the Stratford Road by Union Road (B90 4AA); routepov.com gives 401 Stratford Road;
drivingtesttips.biz's lists start from the centre's service road. `content/sources/pass2/birmingham-shirley-evidence.json`.

## 2. Choose

Route lists 2 and 4 in one loop: out on to the Stratford Road, the Stratford Road roundabout and Marshall Lake Road,
Longmore Road, the Union Road roundabout and back along Union Road. The west loop of lists 3 to 5 needs a right turn
from the Stratford Road into Shakespeare Drive, which the map does not allow southbound, and is short (1.9 km).

## 3. Build

`python3 -I tools/centres/fetch_osm.py <scratch>/shirley.osm 52.4030 -1.8220 1000 3`, then
`node tools/scenes/build_scene.mjs birmingham-shirley-route-1 "Birmingham (Shirley)" 52.4030 -1.8220 1000
<scratch>/shirley.osm 52.404842,-1.822206 52.405201,-1.822368 30858666,30858664` (the centre's service roads kept), on
OpenStreetMap data fetched 21 December 2026. No map fixes. The route ends on Union Road by the centre: the planner will
not turn from Union Road into the one-way service road.

## 4. Check and drive

See `ROUTES.md`.
