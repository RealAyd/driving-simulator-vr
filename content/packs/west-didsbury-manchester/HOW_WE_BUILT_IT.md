# How the West Didsbury (Manchester) route was built

Route 1 (22 December 2026, the build-all order, row 12 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Unit 11, Christie Park, West Didsbury, Manchester M21 7QY; DVSA's position agrees. routepov.com has 30 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/west-didsbury-manchester-evidence.json`.

## 2. Choose

The row was blocked before because the planner looped round the Princess Road lights. Started on Christie Way, where the centre is, it goes straight through them. Barlow Moor Road is on every trace; Palatine Road, Lapwing Lane and Burton Road make the shortest loop back to it.

## 3. Build

`node tools/scenes/build_scene.mjs west-didsbury-manchester-route-1 "West Didsbury test centre" 53.4265 -2.2505 1000 <osm> 53.42472,-2.2589 53.4252,-2.2588`
on OpenStreetMap data fetched 22 December 2026. No map fixes: every link at the Princess Road lights has a name. Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
