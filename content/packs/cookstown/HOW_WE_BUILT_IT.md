# How the Cookstown route was built

Route 1 (23 December 2026, row 264 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/cookstown-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then the fixes in `osm-patches.json`, then
   `node tools/scenes/build_scene.mjs cookstown-route-1 "Cookstown" 54.632271 -6.749301 800 <osm> 54.627070,-6.758270`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/cookstown.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The short A29 pieces at the Sandholes Road roundabout have no name on the map: named in `osm-patches.json` so the planner can turn there. That roundabout is driven but has no challenge: the engine does not read it as one. Four of the eight are someone stepping out.
5. **Check and drive.** See `ROUTES.md`.
