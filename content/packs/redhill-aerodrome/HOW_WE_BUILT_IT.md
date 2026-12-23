# How the Redhill Aerodrome route was built

Route 1 (23 December 2026, row 135 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/redhill-aerodrome-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then the fixes in `osm-patches.json`, then
   `node tools/scenes/build_scene.mjs redhill-aerodrome-route-1 "Redhill Aerodrome" 51.215571 -0.151974 1250 <osm> 51.21602,-0.13835 - 1001201896`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/redhill-aerodrome.spec.json`.
4. **Put right.** The aerodrome's way in is private and unnamed on the map: kept in the scene and named (`osm-patches.json`), so the route starts and ends by it. The car met at the Bushfield Drive turn moved nearer its own kerb; a quiet circle on Bushfield Drive, where background cars stopped the learner at a bend.
5. **Check and drive.** See `ROUTES.md`.
