# How the Crieff route was built

Route 1 (23 December 2026, the build-all order, row 241 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Broich Road 10, East High Street 8, High Street 8, Highlandman Loan 8, Box Road 7, Burrell Street 6, Perth Road 5, King Street 4. An older published route list (intensivelessons.co.uk, undated) names 19 roads, used for their names only. `content/sources/pass2/crieff-evidence.json`.

## 2. Choose

Broich Road is on all 10 traces, High Street on 8, Box Road on 7 and Burrell Street on 6. Broich Terrace, Commissioner Street, Addison Terrace, Church Street and West High Street, on the older list, join them. Highlandman Loan, on 8, is out in the country to the east. 3.4 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py crieff.osm 56.36776 -3.84566 1700 2`, then
`node tools/scenes/build_scene.mjs crieff-route-1 "Crieff" 56.36893 -3.84031 620 crieff.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/crieff.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
