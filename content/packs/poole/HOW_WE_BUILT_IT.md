# How the Poole route was built

Route 1 (23 December 2026, row 39 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/poole-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs poole-route-1 "Poole" 50.741818 -1.981054 750 <osm> 50.74101,-1.97566`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/poole.spec.json`.
4. **Put right.** The Waterloo Road lights challenge ends as the car leaves its stop line: kept on longer, it held the junction's second set of lights red.
5. **Check and drive.** See `ROUTES.md`.
