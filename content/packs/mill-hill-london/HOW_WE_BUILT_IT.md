# How the Mill Hill (London) route was built

Route 1 (21 December 2026, the build-all order, row 50 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Bunns Lane (8,688 tests); routepov.com gives Unit 9, Grannard Business Centre, Bunns Lane, and all
32 traces use Bunns Lane; drivingtesttips.biz's routes leave and return by Bunns Lane and the Lyndhurst Avenue
mini-roundabout. `content/sources/pass2/mill-hill-london-evidence.json`.

## 2. Choose

North on Bunns Lane to The Broadway (traced, three signal crossings), Mill Hill Circus and Watford Way (traced) south;
the first way off Watford Way back to Bunns Lane is The Rise, Parkside, Hillside Grove and Copthall Drive, then west along
Bunns Lane to the centre. Lyndhurst Avenue and Deansbrook Road, west, would carry a second route.

## 3. Build

`node tools/scenes/build_scene.mjs mill-hill-london-route-1 "Mill Hill (London)" 51.6103 -0.24698 1100 mh.osm 51.6103,-0.24698`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
