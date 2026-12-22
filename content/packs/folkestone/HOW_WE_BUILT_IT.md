# How the Folkestone route was built

Route 1 (22 December 2026, the build-all order, row 141 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,370 tests) is between
Trinity Road and Palting Way, where 18 of routepov.com's 20 traces and every free route sheet start and finish. The
other addresses seen in pass 1 (Cheriton Road, Park Farm Road, Shearway Business Park) are not the listed one.
`content/sources/pass2/folkestone-evidence.json`.

## 2. Choose

Seven of the eight roads the traces use most are within reach; this loop has Shorncliffe Road (18 of 20) twice,
Cheriton Road (17), Jointon Road (17) and Palting Way (18). Loops by Radnor Park Road and Black Bull Road put a wheel
on the pavement at the Millfield turn or fell to 70% or less on evidence roads.

## 3. Build

`node tools/scenes/build_scene.mjs folkestone-route-1 "Folkestone" 51.07908 1.16751 1050 <scratch>/folkestone.osm - - 769932235` on OpenStreetMap data fetched 22 December 2026. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
