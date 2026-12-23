# How the Scunthorpe route was built

Route 1 (22 December 2026, the build-all order, row 107 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

routepov.com gives Onward Way, off Warren Road, DN15 6XH, and Warren Road is on all 25 of its traces; DVSA's postcode is
the same (5,837 tests). DVSA's position in `content/centres/test-centres.json` is the postcode's, about 330 m south-east
of the site and on no road, so the start is the end of the centre's road on the map. One source, so every road is
likely. `content/sources/pass2/scunthorpe-evidence.json`.

## 2. Choose

Warren Road (every trace), Normanby Road, Frodingham Road and Old Crosby make a loop round the streets west of the
centre, clockwise so that the turn off Normanby Road is a right turn across oncoming traffic. The planner cannot turn at
a crossroads of two through ways, and every street from Normanby Road meets Frodingham Road at one (Berkeley Street) or
stops short of it (Sheffield Street), so the route crosses Frodingham Road on Berkeley Street and comes back to it by
Elizabeth Street and Parkinson Avenue, a T-junction. That costs evidence: 57%. Brigg Road, Ashby Road, Oswald Road and
Howdens Hill are 0.7 to 1.5 km out.

## 3. Build

```sh
python3 -I tools/centres/fetch_osm.py sc.osm 53.59825 -0.64655 1300 3 --patches content/packs/scunthorpe/osm-patches.json
node tools/scenes/build_scene.mjs scunthorpe-route-1 "Scunthorpe" 53.596274 -0.652378 640 sc.osm 53.600424,-0.649759 53.600415,-0.649199
```

On OpenStreetMap data fetched 22 December 2026. The scene reaches south to the Doncaster Road lights so that Frodingham
Road carries traffic past the end of Parkinson Avenue.

## 4. Check and drive

See `ROUTES.md`.
