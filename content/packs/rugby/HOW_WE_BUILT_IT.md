# How the Rugby route was built

Route 1 (22 December 2026, the build-all order, row 75 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill and Horsforth routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give Aspect House, 66B Somers Road, CV22 7DH; DVSA's position is on the
Somers Road estate loop (7,174 tests). routepov.com's 28 traces are the one source, so every road is likely.
`content/sources/pass2/rugby-evidence.json`.

## 2. Choose

Somers Road reaches only Addison Road. South of it Addison Road runs to Bilton Road; north, to Lawford Road at a
mini-roundabout. Bilton Road and Lawford Road are joined on the east by Bloxam Gardens and Seabroke Avenue, which
closes a loop with every turn a left until the right turn back into Somers Road. The Western Relief Road (a dual
carriageway with a signalled junction at Lawford Road) was left for a second route. The estate road is a loop, so the
route leaves by its west side and comes back by its east side to end at the centre.

## 3. Build

`node tools/scenes/build_scene.mjs rugby-route-1 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`,
3 x 3 tiles round 52.37104, -1.28752, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
