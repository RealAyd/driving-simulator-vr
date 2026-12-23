# How the Sunderland route was built

Route 1 (23 December 2026, row 45 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/sunderland-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs sunderland-route-1 "Sunderland" 54.920152 -1.431776 750 <osm> 54.92123,-1.42865`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/sunderland.spec.json`.
4. **Put right.** Nothing: every drive passed as first built. The earlier block was for loops of 15 to 35% or under 1 km; this one, by Castletown Road and Dene Road, was not tried then.
5. **Check and drive.** See `ROUTES.md`.
