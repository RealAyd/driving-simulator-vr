# How the Skipton route was built

Route 1 (22 December 2026, the build-all order, row 165 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Foundry House, Carleton Road, Skipton BD23 2BE (read 22 December 2026).
DVSA's position (2,812 tests) is there. routepov.com last updated these traces on 21 February 2025, for the same
address as today's. One source, so every road is likely. `content/sources/pass2/skipton-evidence.json`.

## 2. Choose

Carleton Road and Keighley Road are on every trace and Rotary Way on 12 of 15; with Eller Lane they close into one
loop round the south of the town. It is long (5.4 km) because Rotary Way has no turning between its two roundabouts:
about 2 km of it is driven with no challenge, and Skip ahead is offered there. The roads into the town (Newmarket
Street, Otley Road, Grassington Road, Broughton Road) were tried first: the planner has no way from Keighley Road
through the Swadford Street roundabout.

## 3. Build

`python3 -I tools/centres/fetch_osm.py skipton.osm 53.9468 -2.0160 1250 4`, then `tools/scenes/build_scene.mjs skipton-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed. The scene is centred south of the test centre, so that the whole of Rotary Way is in it. The car that comes round at Eller Lane has its way laid by hand along the road centrelines: the planner cannot leave that roundabout by its west exit.

## 4. Check and drive

See `ROUTES.md`.
