# How the Newport (Isle of Wight) route was built

Route 1 (22 December 2026, the build-all order, row 145 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives the Innovation Centre, St Cross Business Park, PO30
5WB; the map has the Innovation Centre by Monks Brook, where DVSA's position is. Older addresses on other pages
(Somerton, Riverway, Medina Avenue) are not used.

One source names roads (routepov.com, 17 traces), so every road is likely.
`content/sources/pass2/newport-isle-of-wight-evidence.json`.

## 2. Choose

Dodnor Lane, Monks Brook, Medina Way, River Way and Daish Way are traced roads that close into a loop, by the slip
road off Medina Way and Manners View (untraced, 375 m). Carisbrooke Road and St Georges Way are further south, past
the Coppins Bridge gyratory, and are not needed.

## 3. Build

`node tools/scenes/build_scene.mjs newport-isle-of-wight-route-1 "Newport (Isle of Wight)" 50.708248 -1.296090 1000
...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles), with the map fixes in
`osm-patches.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The Dodnor Lane mini-roundabout's give way pause was on the mini-roundabout itself | The line is where the car first reaches it |
| The pull-up on Manners View was on a bend, over 1 m from the kerb | It is on River Way, nearly straight, clear of the side roads and the bus stop |
| The planner went on past the slip road to Coppins Bridge | The slip road is named (map fix) |
| The car's line round both small roundabouts touches a splitter bollard | The line is moved left by up to 0.75 m just at each (`shifts`); leaving the River Way roundabout it swings right first |
| A wheel on the pavement turning left at the Medina Way lights and into the centre | The line is moved 0.5 m away from the kerb at each |
| With traffic, the car touched splitter bollards when it arrived at a different speed | The line is moved a little earlier and further at each, clear of a parked car |
| With traffic, cars squeezed past the car between parked cars on Daish Way | Traffic is kept off Manners View and Daish Way from the pedestrian to the mini-roundabout |
