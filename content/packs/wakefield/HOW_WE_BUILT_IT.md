# How the Wakefield route was built

Route 1 (22 December 2026, the build-all order, row 68 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill and Horsforth routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give Mothers Way, Silkwood Park, Ossett WF5 9TR; OpenStreetMap has the
DVSA building and its grounds there (7,650 tests). routepov.com's 15 traces are the one source, so every road is likely.
`content/sources/pass2/wakefield-evidence.json`.

## 2. Choose

Mothers Way and The Wilfred reach only Albert Drive, which runs between two roundabouts. East of it the traced roads
make a loop: Goldsmith Avenue, Wakefield Road, then Dewsbury Road (not in the traces' top eight) to Flanshaw Lane, and
back by Flanshaw Way. The Flushdyke interchange to the west was left out.

## 3. Build

`node tools/scenes/build_scene.mjs wakefield-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 53.6812, -1.53898, half 1250 m: the square is centred east of the test centre, to
take in Flanshaw Lane). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
