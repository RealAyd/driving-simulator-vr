# How the Belfast route was built

Route 1 (23 December 2026, row 260 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`, `tools/centres/README.md` and
`tools/centres/finish/README.md`.

1. **Site and evidence.** nidirect.gov.uk lists it for car tests. One source, `content/sources/pass2/belfast-evidence.json`. DVA does not publish its routes.
2. **Choose.** `tools/centres/draft/loops.py` searched the map for loops with the most traced road; the planner tried the best.
3. **Build.** OpenStreetMap data of 23 December 2026 (`fetch_osm.py`), then
   `node tools/scenes/build_scene.mjs belfast-route-1 "Belfast" 54.575943 -5.966669 1100 <osm> 54.573320,-5.963120`. The challenges were
   written by `tools/centres/draft/gen.mjs` from `tools/centres/draft/specs/belfast.spec.json`; the briefing then says DVA, not DVSA.
4. **Put right, and limits.** A challenge at the Boucher Road crossing on the way out was taken out: a background car stood in the queue there on every try. This is the Balmoral Road centre; Hydebank is another site.
5. **Check and drive.** See `ROUTES.md`.
