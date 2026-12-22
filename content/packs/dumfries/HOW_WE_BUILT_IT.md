# How the Dumfries route was built

Route 1 (22 December 2026, the build-all order, row 166 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 161 Brooms Road, Dumfries DG1 2SH (read 22 December 2026). DVSA's position
(2,798 tests) is there. routepov.com gives the same address. One source, so every road is likely.
`content/sources/pass2/dumfries-evidence.json`.

## 2. Choose

Brooms Road, Annan Road and Lockerbie Road are traced and near the test centre; Cornwall Mount and St Mary's Street
join them on one side and Balmoral Avenue on the other. The way round by Greenbrae Loaning cannot be driven (its last
length to Annan Road is one way). The Dumfries Bypass, the Cuckoo Bridge Roundabout and Edinburgh Road are outside the
scene or across the town.

## 3. Build

`python3 -I tools/centres/fetch_osm.py dumfries.osm 55.06925 -3.59671 1100 4`, then `tools/scenes/build_scene.mjs dumfries-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
