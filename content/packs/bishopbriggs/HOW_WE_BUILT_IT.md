# How the Bishopbriggs route was built

Route 1 (23 December 2026, row 116 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/bishopbriggs-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs bishopbriggs-route-1 "Bishopbriggs" 55.924373 -4.198500 800 <osm> 55.92325,-4.19899`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/bishopbriggs.spec.json`.
4. **Put right.** Tried first: a challenge at the far roundabout (no road user can be met there). The scene's own splitter islands on Crosshill Road and Cole Road at their roundabout, which the map does not have, stood in the car's way and were taken out (`tools/centres/finish/split.py`: Crosshill Road way 24910594 `none-at-start`, Cole Road way 8368975 `none-at-end`; do this again after a rebuild).
5. **Check and drive.** See `ROUTES.md`.
