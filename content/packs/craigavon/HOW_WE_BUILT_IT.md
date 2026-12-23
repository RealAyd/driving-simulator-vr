# How the Craigavon route was built

Route 1 (23 December 2026, row 265 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/craigavon-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs craigavon-route-1 "Craigavon" 54.446467 -6.420744 1050 <osm> 54.449090,-6.413390`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/craigavon.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The better traced loop, down Seagoe Road (97%), cannot be driven: the planner has no way to turn round at its far end.
5. **Check and drive.** See `ROUTES.md`.
