# How the Blyth route was built

Route 1 (22 December 2026, the build-all order, row 92 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Unit 3 Sextant House, Freehold Street, Blyth, NE24 3BA (22 December 2026),
which matches DVSA's position (6,493 tests), routepov.com's address and the 'Driving Test Centre' office mapped on
Freehold Street. One source, so every road is likely. `content/sources/pass2/blyth-evidence.json`.

## 2. Choose

Plessey Road, Broadway Circle and Princess Louise Road make most of a loop south and west of the centre, closed by
Broadway (not traced) and Union Street; Percy Street, the road most traces use, is on the way back. Cowpen Road, Dene
View Drive and Hodgsons Road are in Cowpen, north-west, out of a short loop's reach; Maddison Street is north of the
centre.

## 3. Build

`node tools/scenes/build_scene.mjs blyth-route-1 ...` (620 m round 55.123627, -1.509304) on OpenStreetMap data fetched
22 December 2026. `src/decision/routes/blythRoute1.ts` and `blythRoute1Paths.ts`.

## 4. Check and drive

See `ROUTES.md`.
