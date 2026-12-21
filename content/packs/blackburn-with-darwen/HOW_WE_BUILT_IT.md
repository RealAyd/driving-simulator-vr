# How the Blackburn with Darwen route was built

Route 1 (21 December 2026, the build-all order, row 48 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Commercial Road by the M65 Junction 4 (8,885 tests); routepov.com gives Blackburn Interchange,
Commercial Road, and all 16 traces use Commercial Road, Earcroft Interchange and Mary Leaver Way. drivingtesttips.biz's
list is for the older Blackburn site. `content/sources/pass2/blackburn-with-darwen-evidence.json`.

## 2. Choose

Commercial Road is a dead end both ways on the map, so every route leaves and returns by its roundabout. Out by Mary
Leaver Way and Earcroft Way to the Blackburn Road lights, south on Blackburn Road, round by Anchor Road, Anchor Avenue
and Hector Road, and back by Blackburn Road, Earcroft Way, the Earcroft Interchange and Mary Leaver Way. Paul Rink Way and
Lower Eccleshill Road, also traced, have no link back to Commercial Road but the interchange.

## 3. Build

`node tools/scenes/build_scene.mjs blackburn-with-darwen-route-1 "Blackburn with Darwen" 53.71317 -2.47636 1100 b.osm 53.71317,-2.47636`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
