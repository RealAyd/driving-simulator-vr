# How the Nelson route was built

Route 1 (22 December 2026, the build-all order, row 97 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Warwick (Wedgenock House) route.

## 1. The site, and the evidence (pass 2)

gov.uk gives Pendle Business Centre, Commercial Road, BB9 9BT; DVSA's position is on Commercial Road. OpenStreetMap
still has a "DSA Driving Test Centre" point 500 m west, off Hibson Road: an old site, not used. One source names roads
(routepov.com, 34 traces; 19 start and finish at the centre), so every road is likely.
`content/sources/pass2/nelson-evidence.json`.

## 2. Choose

Netherfield Road, Hibson Road, Lomeshaye Road and Manchester Road are the traced roads within reach (Burnley Road,
Colne Road and Briercliffe Road are in Brierfield and Burnley). Three loops were planned before this one:

- By Water Street and Brook Street, back by Broadway and Sagar Street (2.2 km, 56%): the Netherfield Road and Sagar
  Street roundabout is planned over its splitter-island bollards in every direction.
- By Brunswick Street, straight back by Broadway and Railway Street (2.0 km, 58%): room for six challenges 300 m apart.
- That loop with Holme Street, Chapel Street and Barkerhouse Road to the north-east (2.9 km): 49.8% on traced roads.

This one adds the block south-west of the Manchester Road lights (Hargreaves Street, School Street, Lomeshaye Road's
western arm): 2.7 km, 54%. The streets inside the block (Every Street, Farrer Street) cross at crossroads the planner
cannot turn at, so the block is driven round its outside.

## 3. Build

`node tools/scenes/build_scene.mjs nelson-route-1 "Nelson" 53.8340 -2.2130 1100 ...` on OpenStreetMap data fetched
22 December 2026 (`fetch_osm.py`, 3 x 3 tiles), with the one map fix in `osm-patches.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The car stood for good at a red light: it stops for the light a little short of where the challenge's stop was put | The stop is 6.5 m back from the stop line |
| School Street on to Lomeshaye Road is nearly straight on, not a give way: no emerging-right challenge there | A pedestrian stepping out on Hargreaves Street instead |
| With traffic, the car turning left from Lomeshaye Road's western arm brushed a bus at the opposite stop line | That turn is a lights challenge of its own, so the junction is kept clear while the car is there |
| With traffic, a car waiting to come out of Railway Street and the car waiting to turn in stood facing each other | The right turn's quiet circles cover Railway Street's mouth |
| With traffic, a car crept past the car on Yorkshire Street on the way back | The move-off's quiet circles cover Yorkshire Street until the car is on Commercial Road |
| With traffic, on the rebuilt lanes, a background car met the car in the narrow street after the Hargreaves Street pedestrian | That challenge keeps the next 100 m quiet until the car is through |
| With Skip ahead, the road user coming round the Hibson Road mini-roundabout met traffic where its path ended | Its path ends 35 m past the mini-roundabout |
| With Skip ahead, a car waiting at the opposite stop line stood inside the first lights challenge's quiet circle when the scene stopped | That circle covers the car's own approach only (12 m) |
