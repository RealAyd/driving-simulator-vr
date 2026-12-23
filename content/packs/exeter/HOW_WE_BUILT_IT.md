# How the Exeter route was built

Route 1 (23 December 2026, row 49 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/exeter-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs exeter-route-1 "Exeter" 50.697921 -3.519659 650 <osm> 50.69828,-3.51583`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/exeter.spec.json`.
4. **Put right.** Nothing: every drive passed as first built.
5. **Check and drive.** See `ROUTES.md`.
