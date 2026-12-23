# How the Armagh route was built

Route 1 (23 December 2026, row 256 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/armagh-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs armagh-route-1 "Armagh" 54.347947 -6.630072 1250 <osm> 54.347603,-6.631240`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/armagh.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** **Seven challenges** (the owner's decision): eight do not fit 300 m apart on 2.0 km. A longer loop by Stockingman's Hill Road is 68% on traced roads and leaves the town out.
5. **Check and drive.** See `ROUTES.md`.
