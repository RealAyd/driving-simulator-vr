# How the Ashfield route was built

Route 1 (23 December 2026, row 41 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** gov.uk's centre finder and DVSA's position agree. One source, `content/sources/pass2/ashfield-evidence.json`.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops from the centre with the most traced road, and the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then the fixes in `osm-patches.json`, then
   `node tools/scenes/build_scene.mjs ashfield-route-1 "Ashfield" 53.128872 -1.237856 1150 <osm> 53.12456,-1.23651`. The challenges were written by
   `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/ashfield.spec.json`.
4. **Put right.** The B6139 south of the A38 is Coxmoor Road, the centre's own address, but has no name on the map: named in `osm-patches.json`. **The 99% share counts it as traced**; Coxmoor Road is not among the page's eight most used roads, so without it the share is about 68%.
5. **Check and drive.** See `ROUTES.md`.
