# How the Birmingham (Kings Heath) route was built

Route 1 (21 December 2026, the build-all order, row 53 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth and Bolton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position matches OpenStreetMap's Kings Heath Driving Test Centre at 955 Alcester Road South, its car park on
Hawkhurst Road; all 15 of routepov.com's traces use Alcester Road South. One source, so every road is likely.
`content/sources/pass2/birmingham-kings-heath-evidence.json`.

## 2. Choose

East of Alcester Road South: Stotfold Road, Henlow Road, Sladepool Farm Road, back down Alcester Road South to The
Maypole and Maypole Lane. Druids Lane and Bells Lane (traced) were tried west of The Maypole: past the Bells Lane
mini-roundabout the only way back is the 1 km Manningford Road loop (the planner cannot turn from Manningford Road into
Baverstock Road), which would bring the share under half.

## 3. Build

`node tools/scenes/build_scene.mjs birmingham-kings-heath-route-1 "Birmingham (Kings Heath) test centre" 52.4070 -1.8880 900 <osm> 52.40722,-1.8865 52.4073,-1.8850`
on OpenStreetMap data fetched 21 December 2026 (`tools/centres/fetch_osm.py`, 3 by 3 tiles).

## 4. Check and drive

See `ROUTES.md`.
