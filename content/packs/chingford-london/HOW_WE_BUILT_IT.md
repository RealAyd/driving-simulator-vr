# How the Chingford (London) route was built

Route 1 (21 December 2026, the build-all order, row 17 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Station Road (13,235 tests); routepov.com gives Doric House, 128 Station Road, and its 25 traces
start there or round the corner on Connaught Avenue. One source, so every road is likely.
`content/sources/pass2/chingford-london-evidence.json`.

## 2. Choose

A loop on the traced roads near the centre: Station Road south-west, King's Road, and back by Ranger's Road and
Station Road, closed through Whitehall Road and Forest Side. Epping New Road, High Road Woodford Green, Sewardstone
Road, Hall Lane and New Road are 1 to 1.7 km out. The loop has Station Road's and Whitehall Road's zebras, the Station
Road and King's Road lights and the Four Wents mini-roundabout.

## 3. Build

`node tools/scenes/build_scene.mjs chingford-london-route-1 ...` on OpenStreetMap data fetched 21 December 2026. The
lights challenge stops where the car stops. The pull-up is 25 m on from the first choice: there the cyclist passing the
car came within 2 m of a car parked at the far kerb.

## 4. Check and drive

See `ROUTES.md`.
