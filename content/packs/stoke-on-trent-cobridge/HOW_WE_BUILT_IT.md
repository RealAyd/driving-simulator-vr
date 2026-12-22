# How the Stoke-On-Trent (Cobridge) route was built

Route 1 (22 December 2026, the build-all order, row 94 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 8 Elder Road, Cobridge, Stoke-On-Trent, ST6 2HE (22 December 2026), which
matches DVSA's position (6,450 tests) and routepov.com's address. One source, so every road is likely.
`content/sources/pass2/stoke-on-trent-cobridge-evidence.json`.

## 2. Choose

Elder Road, Waterloo Road and Nile Street close a loop round the centre almost wholly on traced roads; Auckland Street
joins Waterloo Road to Nile Street short of Burslem's one-way streets. Leek New Road, Sandbach Road and Ashburton
Street are east of the centre; Potteries Way and Hanley Road further out.

## 3. Build

Map fix (`osm-patches.json`): Elder Road's seven traffic-calming points are mapped as 5 m pieces of
highway=pedestrian, which cut the road into pieces the planner could not join; they are built as residential in our
copy. `node tools/scenes/build_scene.mjs stoke-on-trent-cobridge-route-1 ...` (650 m round 53.038973, -2.189972) on
OpenStreetMap data fetched 22 December 2026. `src/decision/routes/stokeOnTrentCobridgeRoute1.ts` and
`stokeOnTrentCobridgeRoute1Paths.ts`.

## 4. Check and drive

See `ROUTES.md`.
