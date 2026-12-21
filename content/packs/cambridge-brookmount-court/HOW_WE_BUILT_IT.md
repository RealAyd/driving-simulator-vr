# How the Cambridge (Brookmount Court) route was built

Route 1 (21 December 2026, the build-all order, row 16 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Kirkwood Road, and all 15 of routepov.com's traces start there (Brookmount Court). One source,
so every road is likely. `content/sources/pass2/cambridge-brookmount-court-evidence.json`.

## 2. Choose

A loop on the three roads every trace uses (Kirkwood Road, Kings Hedges Road, Milton Road), closed through Cambridge
Science Park and Kings Hedges Drive, the shortest way back to Kings Hedges Road without a U-turn. Cambridge Road, Histon
Road and the Milton Interchange are 1.5 km and more away.

## 3. Build

`node tools/scenes/build_scene.mjs cambridge-brookmount-court-route-1 ...` on OpenStreetMap data fetched 21 December
2026. The lights challenges stop where the car stops (a pause 2 m past it was never reached and the drive stood at red).

## 4. Check and drive

The checker finds only one known junction (the bar is two). The right-answers drive passes every pause but hits the
splitter bollard at the Science Park's first roundabout (roundabout lane path) and touches the pavement turning on to
Milton Road. Unlisted; see `ROUTES.md`.
