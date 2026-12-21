# How the Pinner (London) route was built

Route 1 (21 December 2026, the build-all order, row 13 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's postcode is HA5 2DZ (14,672 tests); routepov.com gives 221 Tolcarne Drive, and all 9 of its recorded traces
start at the position we were given. `content/sources/pass2/pinner-london-evidence.json`: one source, so every road is
likely.

## 2. Choose

A loop wholly on traced roads: Tolcarne Drive, Chamberlain Way, Cuckoo Hill, High Road Eastcote, Joel Street and back
along Tolcarne Drive, with the High Road Eastcote and Joel Street mini-roundabout and Joel Street's zebra. Pinner Green,
Eastcote Road and Pinner Road are further out.

## 3. Build

`node tools/scenes/build_scene.mjs pinner-london-route-1 ...` on OpenStreetMap data fetched 21 December 2026. Other road
users' paths are planned on the scene's lanes; the cyclist's is the car's lane eased out round the car at the kerb.

## 4. Check and drive

The checker meets every rule (99%, 4 known junctions). The drive passes 6 of 6 after the fixes listed in `ROUTES.md`.
