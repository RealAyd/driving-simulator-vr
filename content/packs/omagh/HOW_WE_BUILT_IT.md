# How the Omagh route was built

Route 1 (23 December 2026, row 281 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/omagh-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs omagh-route-1 "Omagh" 54.608398 -7.326882 550 <osm> 54.610060,-7.328340`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/omagh.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** A quiet circle on the estate road's bend, where two cars do not pass. Three of the eight are someone stepping out.
5. **Check and drive.** See `ROUTES.md`.
