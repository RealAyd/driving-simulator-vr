# How the Dunoon route was built

Route 1 (23 December 2026, the build-all order, row 230 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests. Its postcode, PA23 8BP, is in the middle of Dunoon, 2.5 km south, and DVSA's position follows it; the business park is at Sandbank, PA23 8PB, where OpenStreetMap maps the centre itself (Unit 20, Highland Avenue). The traces' High Road and Shore Road agree. That position is used here. routepov.com's 5 recorded traces name George Street 5, Marine Parade 5, Shore Road 5, Alexandra Parade 4, Argyll Street 4, Church Street 4, High Road 4, Pier Esplanade 4. An older published route list (intensivelessons.co.uk, undated) names 31 roads, used for their names only. `content/sources/pass2/dunoon-evidence.json`.

## 2. Choose

The eight roads used most run from Sandbank to the middle of Dunoon and back, 7.5 km at the shortest trace. High Road and Shore Road are the two of them by the centre. Rankin's Brae, Fir Brae and Ferry Road, all on the older list, join them into a loop from the business park. 3.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py dunoon.osm 55.97479 -4.93622 1700 2`, then
`node tools/scenes/build_scene.mjs dunoon-route-1 "Dunoon" 55.97614 -4.94264 950 dunoon.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/dunoon.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
