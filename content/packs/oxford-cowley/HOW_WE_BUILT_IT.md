# How the Oxford (Cowley) route was built

Route 1 (22 December 2026, the build-all order, row 95 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives James Wolfe Road, Cowley, Oxford, OX4 2PY (22 December 2026), which matches
DVSA's position (6,449 tests) and routepov.com's address. One source of 8 traces, so every road is likely.
`content/sources/pass2/oxford-cowley-evidence.json`.

## 2. Choose

The centre is on a spur off Hollow Way. The traced roads round it are Hollow Way, The Slade, Horspath Driftway and the
Eastern By-pass Road; the loop east by the by-pass cannot be planned, so the route goes north up The Slade and comes
back by the estate roads west of it (Peat Moors, Bulan Road, Dene Road).

## 3. Build

`node tools/scenes/build_scene.mjs oxford-cowley-route-1 ...` (700 m round 51.744982, -1.203115) on OpenStreetMap data
fetched 22 December 2026. `src/decision/routes/oxfordCowleyRoute1.ts` and `oxfordCowleyRoute1Paths.ts`.

## 4. Check and drive

See `ROUTES.md`.
