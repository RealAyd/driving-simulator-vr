# How the Hamilton route was built

Route 1 (22 December 2026, the build-all order, row 118 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Warwick (Wedgenock House) route.

## 1. The site, and the evidence (pass 2)

gov.uk gives 30 Selkirk Street, South, ML3 6RQ; DVSA's position is on Selkirk Street, off Tuphall Road, and all 25 of
routepov.com's traces use Tuphall Road. One source, so every road is likely.
`content/sources/pass2/hamilton-evidence.json`.

## 2. Choose

Tuphall Road, Graham Street, Kemp Street, Auchincampbell Road, Union Street and Wellhall Road are the traced way out to
the west (2.3 km). No traced road brings the loop back: Chantinghall Road, Bent Road and Glebe Street do (1.7 km), so
57% of the route is on traced roads. The way back first ran along Quarry Street to the Quarry Street mini-roundabout,
but the turn there back into Tuphall Road is nearly a U-turn; it comes back by Burns Street and South Park Road to the
west end of Tuphall Road instead. Hillhouse Road and Burnbank Road are further west and north.

## 3. Build

`node tools/scenes/build_scene.mjs hamilton-route-1 "Hamilton" 55.7731 -4.0476 1100 ...` on OpenStreetMap data fetched
22 December 2026 (`fetch_osm.py`, 3 x 3 tiles; the scene is centred 500 m north-west of the centre so Wellhall Road is
in it). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| A wheel on the pavement turning left from Graham Street into Kemp Street | The car's way eased 0.8 m to the right through the corner (`shifts`, a negative value) |
| "Turn left" at the Quarry Street mini-roundabout would send a learner into Quarry Street, the first exit | The direction is "take the second exit", with no signal on the approach |
| With traffic, a background car stood on the Chantinghall Road mini-roundabout when the scene stopped (pattern 14) | The direction is given earlier, so the junction is kept clear for longer; Chantinghall Road is kept quiet after it until the car is through |
| With traffic, a car in Burns Street's mouth passed 0.2 m from the car turning in from Glebe Street (pattern 4) | The last lights challenge's quiet circles cover that corner, and it ends in Burns Street |
| On the rebuilt lanes, a car waiting on the way in stood inside that challenge's quiet circle when the scene stopped | The circle on the car's own approach is 8 m |
