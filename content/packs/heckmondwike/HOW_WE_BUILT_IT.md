# How the Heckmondwike route was built

Route 1 (22 December 2026, the build-all order, row 121 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Tower Buildings, High Street, Heckmondwike WF16 0AS (read 22 December 2026);
DVSA's position is on High Street (5,232 tests), and routepov.com gives the same address, with all 9 of its traces
starting and finishing there. One source, so every road is likely. `content/sources/pass2/heckmondwike-evidence.json`.
routepov.com publishes only the eight roads its traces use most; its single-route pages are closed to robots and were
not read. fskdriving.co.uk has no page for this centre.

## 2. Choose

The traced roads in reach are one corridor, the A638: Wakefield Road, Westgate, Market Place, High Street and Halifax
Road. A loop off a single corridor can only keep half its length on it by coming back along it, so the route goes out
and back twice: east along High Street and back by Cawley Lane, Birkhead Street and Church Lane, then west through
Market Place and along Westgate and back by Wormald Street and Union Street. 3.2 km. The east end of High Street has no
loop the planner can close (Princes Street and Hill Top Estate are dead ends on the map), so the eastern turn is the
Cawley Lane block; Huddersfield Road, Bradford Road and Heckmondwike Road are outside the scene.

## 3. Build

`python3 -I tools/centres/fetch_osm.py heck.osm 53.70737 -1.67141 900 3`, then
`node tools/scenes/build_scene.mjs heckmondwike-route-1 "Heckmondwike" 53.70737 -1.67141 900 heck.osm` on OpenStreetMap
data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
