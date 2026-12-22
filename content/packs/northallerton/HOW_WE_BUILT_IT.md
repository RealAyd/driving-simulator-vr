# How the Northallerton route was built

Route 1 (22 December 2026, the build-all order, row 174 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Elder House, East Road, Northallerton DL6 1NU; DVSA's position agrees. routepov.com has 19 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/northallerton-evidence.json`.

## 2. Choose

East Road, Bullamoor Road, Brompton Road and High Street are traced and close to the centre; Forest Road, Oak Grove and Turker Lane join the first pair to the second. Crosby Road, Stokesley Road, North Moor Road and Darlington Road lie further out.

## 3. Build

`node tools/scenes/build_scene.mjs northallerton-route-1 "Northallerton test centre" 54.34099 -1.43444 800 <osm> 54.34018,-1.4319 54.34081,-1.43213`
on OpenStreetMap data fetched 22 December 2026. No map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
