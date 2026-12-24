# How the Llantrisant route was built

Route 1 (23 December 2026, row 51 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/llantrisant-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs llantrisant-route-1 "Llantrisant" 51.521585 -3.370980 700 <osm> 51.52419,-3.36506`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/llantrisant.spec.json`.
4. **Put right.** The give way line at the Miskin mini-roundabout set further back (School Road curves into it); quiet circles by Manor Hill and New Mill Corner, where background cars jammed the narrow turns; the pull-up moved along Miskin Crescent.
5. **Check and drive.** See `ROUTES.md`.
