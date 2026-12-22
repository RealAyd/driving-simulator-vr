# How the Galashiels route was built

Route 1 (22 December 2026, the build-all order, row 176 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives 1 Croft Street, Galashiels TD1 3BH; DVSA's position agrees. routepov.com has 19 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/galashiels-evidence.json`.

## 2. Choose

Abbotsford Road, Currie Road, Melrose Road, Croft Street and Station Brae are traced and round the centre; Kingsknowes and Tweedbank are 2 km out.

## 3. Build

`node tools/scenes/build_scene.mjs galashiels-route-1 "Galashiels test centre" 55.61349 -2.80028 850 <osm> 55.61263,-2.80235 55.61196,-2.80108`
on OpenStreetMap data fetched 22 December 2026. Three short pieces of the A7 between the two roundabouts (ways 32793965, 39237355, 39237357) have a number but no name: named "A7", since the planner does not turn on to a short road with no name (`osm-patches.json`). Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
