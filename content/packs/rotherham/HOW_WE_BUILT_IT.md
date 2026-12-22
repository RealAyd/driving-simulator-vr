# How the Rotherham route was built

Route 1 (22 December 2026, the build-all order, row 108 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Mangham Way. DVSA's position (content/centres/test-centres.json, S61 4RL, 5,817 tests) is on Mangham Way; routepov.com gives Mangham Way, off Mangham Road, S61 4RL, and all 20 of its recorded traces use Mangham Way and Mangham Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/rotherham-evidence.json`.

## 2. Choose

Mangham Way and Mangham Road (every trace) lead west to the Car Hill roundabout; Greasbrough Road and Greasbrough Street (13 of 20) run south from it. Greasbrough Road's southern end does not join Centenary Way on the map, so the loop turns round by Hope Street and Tenter Street off Greasbrough Street (not traced) and comes back the same way: 3.0 km, the shortest loop on the traced roads without a U-turn.

## 3. Build

`node tools/scenes/build_scene.mjs rotherham-route-1 "Rotherham" 53.4400 -1.3560 800 rotherham.osm 53.44222,-1.35813` on OpenStreetMap data fetched 22 December 2026.
Start {'x': -115.89, 'z': -264.27, 'headingDeg': 325.94}; through points [[-250, -330], [-385, 455], [-555, 545], [-600, 597], [-385, 455], [-250, -330], [-100, -240]].

## 4. Check and drive

See `ROUTES.md`.
