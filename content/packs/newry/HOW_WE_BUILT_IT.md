# How the Newry route was built

Route 1 (23 December 2026, row 279 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/newry-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs newry-route-1 "Newry" 54.183611 -6.318591 1000 <osm> 54.188040,-6.315290`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/newry.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** Two splitter islands the map does not have taken out (`split.py`: Crieve Road way 1179800074 and Hilltown Road way 1179800072, both `none-at-end`; do this again after a rebuild). The one on Rathfriland Road is on the map, so it stays and the car passes it 0.85 m further left.
5. **Check and drive.** See `ROUTES.md`.
