# How the Southall (London) route was built

Route 1 (22 December 2026, the build-all order, row 93 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 295 Allenby Road, Southall, UB1 2HD (22 December 2026), which matches DVSA's
position (6,461 tests) and routepov.com's address. One source, so every road is likely.
`content/sources/pass2/southall-london-evidence.json`.

## 2. Choose

Allenby Road, Ruislip Road and Mornington Road make a triangle round the centre of about 1.9 km, too short for eight
challenges 300 m apart, so the loop runs on along Ruislip Road to The Broadway and comes back to Mornington Road
through the streets south of it (Mansell Road, Ellesmere Road, Portland Crescent, Fermoy Road). Uxbridge Road, Western
Avenue (the A40), Greenford Road and Church Road are further out.

## 3. Build

`node tools/scenes/build_scene.mjs southall-london-route-1 ...` (650 m round 51.528096, -0.361751) on OpenStreetMap
data fetched 22 December 2026. `src/decision/routes/southallLondonRoute1.ts` and `southallLondonRoute1Paths.ts` (road
users' paths planned on the scene's roads).

## 4. Check and drive

See `ROUTES.md`.
