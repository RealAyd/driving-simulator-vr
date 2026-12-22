# How the Scarborough route was built

Route 1 (22 December 2026, the build-all order, row 168 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 10/11 Falsgrave Community Resource Centre, Seamer Road, Scarborough YO12 4AY
(read 22 December 2026). DVSA's position (2,658 tests) is there. routepov.com gives the same address. One source, so
every road is likely. `content/sources/pass2/scarborough-evidence.json`.

## 2. Choose

Seamer Road is on every trace, and Hinderwell Road and Lismore Road join it at the test centre. The route goes north
along Seamer Road, turns round the block of Asquith Avenue, Quarry Mount and Rosebery Avenue, and comes back by
Hinderwell Road. Seamer Road between Hinderwell Road and Asquith Avenue is driven out and back (opposite ways). A loop
by Falsgrave Road, Ramshill Road, Filey Road and Queen Margaret's Road would be all traced roads, but it is about 5 km
and needs a larger scene: a candidate for a second route.

## 3. Build

`python3 -I tools/centres/fetch_osm.py scarborough.osm 54.26165 -0.417 1100 4`, then `tools/scenes/build_scene.mjs scarborough-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
