# How the Heysham route was built

Route 1 (22 December 2026, the build-all order, row 148 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Lancaster Training Services, 5 Penrod Way, LA3 2UZ;
the map has that site on Penrod Way, where DVSA's position is. The older route lists found on other pages leave from
Sugham Lane (an old site) and are not used.

One source names roads (routepov.com, 38 traces), so every road is likely.
`content/sources/pass2/heysham-evidence.json`.

## 2. Choose

Penrod Way, Port Way, Rothesay Road, Trumacar Lane, Middleton Road and Smithy Lane are each on 31 to 34 of the 38
traces and make a loop round the centre. Heysham Road (35) and Oxcliffe Road (30) carry on north and are not needed.

## 3. Build

`node tools/scenes/build_scene.mjs heysham-route-1 "Heysham" 54.040114 -2.899306 900 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The pull-up on Smithy Lane was on a curve | It is on the straight between Moon Bay Wharf and Barrows Lane, over 40 m from each |
| With traffic, the car met another face to face on the narrow stretch by Barrows Lane | Traffic is kept off that stretch from the move-off until the car is through |
| The oncoming car passed 1.8 m from the car waiting to turn into Smithy Lane, which was still out round parked cars | The car waits 14 m further on, back in its lane |
| A wheel on the pavement turning from Middleton Way into Middleton Road | The line is moved 0.5 m away from the kerb |
