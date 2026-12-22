# How the Weston-super-Mare route was built

Route 1 (22 December 2026, the build-all order, row 109 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Sunnyside Road North. DVSA's position (content/centres/test-centres.json, BS23 3PZ, 5,807 tests) is on Sunnyside Road North; routepov.com gives Plot 11, Sunnyside Road, North Industrial Estate, BS23 3PZ, and all 8 of its recorded traces use Sunnyside Road North and Drove Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/weston-super-mare-evidence.json`.

## 2. Choose

Sunnyside Road North and Drove Road are on every trace, Brighton Road on 7 of 8, Hildesheim Bridge on 5 and Locking Road on 4. Sunnyside Road North's north end leads only west over Hildesheim Bridge, so the loop goes out by Brighton Road and Drove Road, over the bridge, round by Francis Fox Road (not traced, 70 m) to Locking Road, and back down Drove Road. The planner does not turn right from Drove Road into Brighton Road, so the way back is by Addicott Road (not traced, 220 m): 2.7 km.

## 3. Build

`node tools/scenes/build_scene.mjs weston-super-mare-route-1 "Weston-super-Mare" 51.3411 -2.9727 900 weston.osm 51.34107,-2.97268` on OpenStreetMap data fetched 22 December 2026.
Start {'x': 25.07, 'z': 6.66, 'headingDeg': 187.98}; through points [[134, 163], [291, -19], [202, -390], [46, -535], [200, -564], [383, -383], [291, -19], [150, 95], [23, 30]].

## 4. Check and drive

See `ROUTES.md`.
