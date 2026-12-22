# How the Perth (Arran Road) route was built

Route 1 (22 December 2026, the build-all order, row 169 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Arran Road, North Muirton Industrial Estate, Perth PH1 3DZ; DVSA's position agrees. routepov.com has 24 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/perth-arran-road-evidence.json`.

## 2. Choose

Arran Road and Dunkeld Road are on every trace and meet at the lights south of the centre. The only way back between them without a U-turn is Bute Drive, which is not among the eight, so the share is 53%. The other traced roads are in the city centre, or over the A9 by the Inveralmond Roundabout.

## 3. Build

`node tools/scenes/build_scene.mjs perth-arran-road-route-1 "Perth (Arran Road) test centre" 56.41402 -3.45387 1000 <osm> 56.41671,-3.45858 56.41572,-3.45793`
on OpenStreetMap data fetched 22 December 2026. No map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
