# How the Cheltenham route was built

Route 1 (22 December 2026, the build-all order, row 90 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Bishopsgate House, 94 All Saints Road, Cheltenham, GL52 2HQ, the site not moved. One source names roads: routepov.com's 22 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/cheltenham-evidence.json`.

## 2. Choose

Pittville Circus Road, Pittville Circus and Prestbury Road lead north from the centre and Hewlett Road and All Saints' Road bring the drive back from the east; Cromwell Road, Severn Road and Cleeve View Road join the two. High Street and London Road are in the town centre's one-way streets and lights; they are left for a second route.

## 3. Build

`node tools/scenes/build_scene.mjs cheltenham-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 51.9035, -2.064, half 800 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
