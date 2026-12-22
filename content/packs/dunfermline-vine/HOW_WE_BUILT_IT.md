# How the Dunfermline (Vine) route was built

Route 1 (22 December 2026, the build-all order, row 140 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,422 tests) is on Garvock
Hill, and all 23 of routepov.com's traces start and finish there. The free route sheets on drivingtesttips.biz start
from an older site (Pitreavie Way, in the south of the town). `content/sources/pass2/dunfermline-vine-evidence.json`.

## 2. Choose

Every road on the loop but the way in is one the traces use most (Garvock Bank 23 of 23, Garvock Hill 21, Halbeath
Road 20, Halbeath Drive 19, Appin Crescent 12). The loop by Linburn Road was longer with more of its length on
listed-only roads.

## 3. Build

`node tools/scenes/build_scene.mjs dunfermline-vine-route-1 "Dunfermline (Vine)" 56.07588 -3.4264 1330 <scratch>/dunfermline-vine.osm - - 217415781,891826687,891826688` on OpenStreetMap data fetched 22 December 2026, with the fixes in `osm-patches.json`. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
