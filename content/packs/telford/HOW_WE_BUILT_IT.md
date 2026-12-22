# How the Telford route was built

Route 1 (22 December 2026, the build-all order, row 115 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Hortonwood 35. DVSA's position (content/centres/test-centres.json, TF1 7FR, 5,663 tests) is on the north side of Hortonwood 35; routepov.com gives 35 Horton Wood, TF1 7FR, and all 29 of its recorded traces use Hortonwood 35 and Hortonwood 30. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/telford-evidence.json`.

## 2. Choose

Hortonwood 35 and Hortonwood 30 are on every trace, Queensway on 25 of 29, New Trench Road and Trench Lock on 20 and Hortonwood 37 on 17. They make one loop: Hortonwood 30 east to the Crow Brook Roundabout, Hortonwood 37, New Trench Road, Trench Lock, Queensway and Hortonwood 30 back: 4.7 km, 97% on traced roads.

## 3. Build

`node tools/scenes/build_scene.mjs telford-route-1 "Telford" 52.7180 -2.4660 1050 t.osm 52.71969,-2.46515` on OpenStreetMap data fetched 22 December 2026.
Start {'x': 57.28, 'z': -209.4, 'headingDeg': 269.89}; through points [[21, -102], [355, -172], [591, -41], [295, 416], [-122, 729], [-399, 379], [-405, 52], [-155, 15], [21, -71], [100, -211]].

## 4. Check and drive

See `ROUTES.md`.
