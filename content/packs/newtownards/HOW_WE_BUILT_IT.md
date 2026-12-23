# How the Newtownards route was built

Route 1 (23 December 2026, row 280 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/newtownards-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs newtownards-route-1 "Newtownards" 54.587862 -5.697941 900 <osm> 54.584058,-5.708923`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/newtownards.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The Mill Street roundabout is driven but has no challenge: in one traffic pattern the car to give way to did not come in time, so the Nursery Road lights are used.
5. **Check and drive.** See `ROUTES.md`.
