# How the Rochdale (Manchester) route was built

Route 1 (21 December 2026, the build-all order, row 37 of `content/centres/BUILD_ALL.md`, second attempt), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Chingford (London) and
Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

routepov.com gives Globe House, Moss Bridge Road (29 traces); DVSA's position (OL16 5EB) falls 300 m west on York Street,
read as the postcode's centre. drivingtesttips.biz's four lists start by Wallhead Road at the Kingsway and Milnrow Road
junction, taken as an older site. `content/sources/pass2/rochdale-manchester-evidence.json`.

## 2. Choose

The first attempt found that Kingsway south of the centre is a grade-separated trunk road and that a loop by Oldham
Road and Moss Bridge Road gave room for only five challenges 300 m apart. This one goes north instead: Kingsway (the
signalled two-way stretch, not the interchange), Milnrow Road west, and back by Church Road, Channing Street, York
Street, Crawford Street and Vavasour Street, the way route list 3 comes back along Milnrow Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py <scratch>/ro.osm 53.6110 -2.1370 1000 3`, then
`node tools/scenes/build_scene.mjs rochdale-manchester-route-1 "Rochdale (Manchester)" 53.6110 -2.1370 1000
<scratch>/ro.osm 53.60992,-2.13992`, on OpenStreetMap data fetched 21 December 2026. No map fixes. The route starts
on Moss Bridge Road 20 m past where the way back ends, so the car does not start on its own finishing stretch.

## 4. Check and drive

See `ROUTES.md`.
