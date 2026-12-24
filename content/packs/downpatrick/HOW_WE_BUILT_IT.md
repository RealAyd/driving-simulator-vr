# How the Downpatrick route was built

Route 1 (23 December 2026, row 266 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/downpatrick-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs downpatrick-route-1 "Downpatrick" 54.320309 -5.704314 850 <osm> 54.316320,-5.703760`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/downpatrick.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The Ardglass Road pedestrian moved further on: at the first place a background car stood waiting for them.
5. **Check and drive.** See `ROUTES.md`.
