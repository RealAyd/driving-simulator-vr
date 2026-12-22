# How the Hartlepool route was built

Route 1 (22 December 2026, the build-all order, row 112 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled off Mainsforth Terrace, by Ainsley Street. DVSA's position (content/centres/test-centres.json, TS25 1TZ, 5,725 tests) is 20 m east of Mainsforth Terrace, on Ainsley Street (the estate's way in); routepov.com gives Unit 20, Newburn Bridge Industrial Estate, Mainsforth Terrace, TS25 1TZ, and 33 of its 35 recorded traces use Mainsforth Terrace. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/hartlepool-evidence.json`.

## 2. Choose

Mainsforth Terrace is on 33 of 35 traces, Stockton Road on 25 and Burn Road on 24. The loop goes up Mainsforth Terrace, along Burn Road to its roundabout and down Stockton Road, and turns round by Oxford Street and Southburn Terrace (not traced; Oxford Street does not let the planner turn right on to Belle Vue Way), back by Stockton Road and Burn Road: 3.3 km.

## 3. Build

`node tools/scenes/build_scene.mjs hartlepool-route-1 "Hartlepool" 54.6800 -1.2060 950 h.osm 54.677018,-1.201185 54.677018,-1.201527 277525916` on OpenStreetMap data fetched 22 December 2026.
Start {'x': 312, 'z': 333.3, 'headingDeg': 270}; through points [[289, 215], [0, 176], [-548, 141], [-634, 360], [-444, 457], [0, 176], [289, 215], [321, 332]].

## 4. Check and drive

See `ROUTES.md`.
