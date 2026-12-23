# How the Widnes route was built

Route 1 (22 December 2026, the build-all order, row 114 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled off Everite Road. DVSA's position (content/centres/test-centres.json, WA8 8PT, 5,673 tests) is by the car park west of Everite Road, reached by an unnamed way in from Everite Road; routepov.com gives Everite Road, WA8 8PT, and all 9 of its recorded traces use Everite Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/widnes-evidence.json`.

## 2. Choose

Everite Road is on every trace, Ditchfield Road and Hale Road on 8 of 9 and Ditton Road on 4. The loop goes up Everite Road, along Ditchfield Road, down Hale Road and along Ditton Road, and comes back up Saint Michael's Road (not on the list) to the Hale Road lights and Ditchfield Road: 3.4 km.

## 3. Build

`node tools/scenes/build_scene.mjs widnes-route-1 "Widnes" 53.3640 -2.7740 1000 w.osm 53.361655,-2.771968 53.361610,-2.771576` on OpenStreetMap data fetched 22 December 2026, with `osm-patches.json` applied (the test centre's way in named).
Start {'x': 135, 'z': 261, 'headingDeg': 80}; through points [[199, 27], [450, 12], [536, 288], [434, 651], [617, 671], [775, 320], [450, 12], [186, 116], [135, 261]].

## 4. Check and drive

See `ROUTES.md`.
