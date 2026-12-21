# How the Horsforth route was built

Route 1 (21 December 2026, the build-all order, row 18 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Low Lane (11,935 tests); routepov.com gives Woodside House, 261 Low Lane, and all 15 traces start
at 242 to 248 Low Lane. One source, so every road is likely. `content/sources/pass2/horsforth-evidence.json`.

## 2. Choose

Low Lane (every trace) to the Horsforth roundabout, west along Broadway, and back by Alexandra Road and Broadgate Lane:
the shortest loop on Low Lane and Broadway without a U-turn. Ring Road West Park, Otley Road, New Road Side and
Kirkstall Lane are 0.5 to 1.5 km out. 2.3 km, so the challenges sit close to the 300 m spacing.

## 3. Build

`node tools/scenes/build_scene.mjs horsforth-route-1 ...` on OpenStreetMap data fetched 21 December 2026.

## 4. Check and drive

See `ROUTES.md`.
