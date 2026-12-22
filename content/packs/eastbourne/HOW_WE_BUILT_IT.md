# How the Eastbourne route was built

Route 1 (22 December 2026, the build-all order, row 117 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Warwick (Wedgenock House) route.

## 1. The site, and the evidence (pass 2)

gov.uk gives 1 Coastguard Cottages, 84 Wartling Road, BN22 7PT; DVSA's position is on Wartling Road about 200 m west of
the Sovereign Roundabout, and all 41 of routepov.com's traces use Wartling Road. One source, so every road is likely.
`content/sources/pass2/eastbourne-evidence.json`.

## 2. Choose

Wartling Road, the Sovereign Roundabout, Royal Parade, Seaside and Lottbridge Drove make the loop; Beamsley Road joins
Royal Parade to Seaside. Driven the other way round (Lottbridge Drove first) the loop has only left turns, so it is
driven by Royal Parade first: both roundabouts are then taken to the right. Highfield Link, Willingdon Road and the
Lottbridge Roundabout are further out.

## 3. Build

`node tools/scenes/build_scene.mjs eastbourne-route-1 "Eastbourne" 50.7803 0.3069 1100 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes. The planned way was checked against the
roundabouts' splitter islands before the challenges were placed: nothing touched.

## 4. Check and drive

See `ROUTES.md`.
