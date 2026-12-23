# How the Sevenoaks route was built

Route 1 (23 December 2026, row 96 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/sevenoaks-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then the fixes in `osm-patches.json`, then
   `node tools/scenes/build_scene.mjs sevenoaks-route-1 "Sevenoaks" 51.275094 0.190507 850 <osm> 51.27213,0.18864`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/sevenoaks.spec.json`.
4. **Put right.** The first lights challenge ends at the stop line, so the junction's second set of lights is not held red. This row was blocked before because the planner could not turn right out of Argyle Road or round the London Road and High Street fork: the short links there have no name on the map, and naming them by their road number (`osm-patches.json`) opened both.
5. **Check and drive.** See `ROUTES.md`.
