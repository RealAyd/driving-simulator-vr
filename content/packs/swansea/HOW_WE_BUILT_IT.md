# How the Swansea route was built

Route 1 (21 December 2026, the build-all order, row 31 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled off Langdon Road. DVSA's position (content/centres/test-centres.json, 10,590 tests, SA1 8QY) is there; routepov.com gives Burrows Road, off Langdon Road, SA1 8QY, and its 26 recorded traces start on Langdon Road (Langdon House and 317 Langdon Road). gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/swansea-evidence.json`.

## 2. Choose

Langdon Road, Fabian Way and King's Road, all traced; the planner drives Fabian Way westbound only from here, so the loop runs east on Langdon Road and back west on Fabian Way. Quay Parade, East Bank Way, New Cut Road, Oystermouth Road and Victoria Road are across the river, further west.

## 3. Build

`node tools/scenes/build_scene.mjs swansea-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
