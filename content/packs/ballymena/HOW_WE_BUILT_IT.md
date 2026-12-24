# How the Ballymena route was built

Route 1 (23 December 2026, row 259 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/ballymena-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs ballymena-route-1 "Ballymena" 54.857138 -6.267677 1050 <osm> 54.851910,-6.257300`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/ballymena.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The pull-up moved clear of the Chichester Park Central crossroads; a quiet circle where Larne Road meets the first roundabout.
5. **Check and drive.** See `ROUTES.md`.
