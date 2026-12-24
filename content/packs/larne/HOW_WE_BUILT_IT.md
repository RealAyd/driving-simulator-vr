# How the Larne route was built

Route 1 (23 December 2026, row 272 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/larne-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs larne-route-1 "Larne" 54.851760 -5.834074 850 <osm> 54.851570,-5.844048`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/larne.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** The car met at the Donaghy's Lane turn moved nearer its own kerb. The app's position for the centre is about 150 m off Ballyboley Road: the route starts on the road.
5. **Check and drive.** See `ROUTES.md`.
