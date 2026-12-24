# How the Lincoln route was built

Route 1 (22 December 2026, the build-all order, row 98 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Warwick (Wedgenock House) route.

## 1. The site, and the evidence (pass 2)

gov.uk gives Earlsfield Close, off Sadler Road, LN6 3RT; DVSA's position is on Earlsfield Close, OpenStreetMap has a
"DVSA Driving Test Centre" building at its end, and all 15 of routepov.com's traces use Earlsfield Close and Sadler
Road. One thin source, so every road is likely. `content/sources/pass2/lincoln-evidence.json`.

## 2. Choose

Sadler Road, Doddington Road and Kingsley Road make a triangle of 2.3 km, all on traced roads, but it holds seven
challenges 300 m apart, not eight. Whisby Road (not on a trace) is added to carry the loop round by the Doddington Road
lights and the Kingsley Road roundabout: 4.0 km, 63% on traced roads. Tritton Road, Skellingthorpe Road and the two
named roundabouts are further out.

## 3. Build

`node tools/scenes/build_scene.mjs lincoln-route-1 "Lincoln" 53.2030 -0.6070 1100 ...` on OpenStreetMap data fetched
22 December 2026 (`fetch_osm.py`, 3 x 3 tiles; the scene is centred 400 m east of the centre so the Whisby Road lights
are in it). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| A road user on a straight road, planned through points all on that road, turned off at the first junction | Its path is the road's own centreline, offset into the left lane |
| The oncoming car passed 2.0 m from the car waiting to turn right into Earlsfield Close (parked cars ease the car's way to the centre line) | The challenge dropped; a pedestrian stepping out on Kingsley Road instead |
| With traffic, a car crept past the car on Whisby Road just after the right turn at the lights | The challenge's quiet circles cover Whisby Road's first 60 m |
| With traffic, on the rebuilt lanes, a background car was in the way out of the Kingsley Road roundabout | The roundabout's quiet circles cover it |
| The cyclist's path passed a car parked on the far kerb where the car pulled up on Kingsley Road | The pull-up moved to Whisby Road, clear of parked cars on both sides |
