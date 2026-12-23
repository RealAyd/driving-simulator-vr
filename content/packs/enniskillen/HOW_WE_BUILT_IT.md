# How the Enniskillen route was built

Route 1 (23 December 2026, row 267 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/enniskillen-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs enniskillen-route-1 "Enniskillen" 54.352866 -7.624241 1150 <osm> 54.356190,-7.613080`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/enniskillen.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** Two splitter islands at the Coa Road Roundabout, which the map does not have, taken out (`tools/centres/finish/split.py`: Coa Road way 226796892 `none-at-end`, Lower Chanterhill Road way 204728239 `none-at-start`; do this again after a rebuild).
5. **Check and drive.** See `ROUTES.md`.
