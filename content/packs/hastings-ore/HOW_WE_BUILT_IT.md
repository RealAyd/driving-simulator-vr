# How the Hastings (Ore) route was built

Route 1 (22 December 2026, the build-all order, row 162 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Brookway Business Park, Ivy House Lane, Ore, Hastings TN35 4NN (read
22 December 2026). DVSA's position (3,065 tests) is there, and routepov.com gives the same address, with The Ridge on 36
of its 37 traces. One source, so every road is likely. `content/sources/pass2/hastings-ore-evidence.json`.

## 2. Choose

Ivyhouse Lane is the only way out, on to The Ridge, which nearly every trace uses. Elphinstone Road is the nearest
traced road off it, and Ochiltree Road and Pilot Road close the loop back to The Ridge. The other traced roads
(Sedlescombe Road North, St Helen's Road, London Road, The Ridge West, Bohemia Road) are towards the town, too far for a
loop of this length.

## 3. Build

`python3 -I tools/centres/fetch_osm.py hastings-ore.osm 50.88091 0.59809 1100 4`, then `tools/scenes/build_scene.mjs
hastings-ore-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
