# How the Yeovil route was built

Route 1 (22 December 2026, the build-all order, row 111 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled at Abbey Manor Business Centre, off Preston Road by Abbots Meade. DVSA's position (content/centres/test-centres.json, BA20 2EN, 5,754 tests) is beside Abbots Meade, just north of Preston Road; routepov.com gives Suite 2, Abbey Manor Business Centre, Preston Road, BA20 2EN, and all 13 of its recorded traces use Preston Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/yeovil-evidence.json`.

## 2. Choose

Preston Road is on every trace, Thorne Lane on 8 of 13 and Western Avenue on 5. No shorter loop reaches half on traced roads: the estate roads between Preston Road and Thorne Lane (Stourton Way, White Mead) do not join Larkhill Road, and the planner makes no U-turn at a roundabout. So the loop is the big one: Preston Road, Western Avenue, Thorne Lane, back down Larkhill Road (not on the list) to the Preston Road lights: 4.8 km. The scene was rebuilt larger and further north to hold Thorne Lane.

## 3. Build

`node tools/scenes/build_scene.mjs yeovil-route-1 "Yeovil" 50.9482 -2.6630 1150 y2.osm 50.94372,-2.6609` on OpenStreetMap data fetched 22 December 2026.
Start {'x': 98.86, 'z': 495.04, 'headingDeg': 184.33}; through points [[-192, 528], [-512, 66], [-598, -425], [-493, -748], [-30, -801], [294, -508], [542, -25], [583, 256], [348, 528], [95, 520]].

## 4. Check and drive

See `ROUTES.md`.
