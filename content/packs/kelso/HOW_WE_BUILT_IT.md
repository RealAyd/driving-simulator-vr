# How the Kelso route was built

Route 1 (23 December 2026, the build-all order, row 215 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 16 recorded traces name Yetholm Road 16, Hunter's Bridge 12, Rotary Way 12, Bridge Street 8, Bullet Loan 8, Edinburgh Road 8, Pipewell Brae 7, Kelso Bridge 6. `content/sources/pass2/kelso-evidence.json`.

## 2. Choose

Yetholm Road, Kelso Bridge, Bridge Street, Bullet Loan, Hunter's Bridge and Rotary Way are six of the eight roads used most and join up as one loop round the town over both bridges. Woodmarket is one way, so the loop runs clockwise. Edinburgh Road and Pipewell Brae are north of it. 3.8 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py kelso.osm 55.59081 -2.42488 1700 2 --patches content/packs/kelso/osm-patches.json`, then
`node tools/scenes/build_scene.mjs kelso-route-1 "Kelso" 55.5962 -2.42488 1100 kelso.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Bullet Loan). A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Coldstream Road). A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Pinnaclehill Rounabout). A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Shedden Park Road). A short unnamed link: the route planner will not route through an unnamed way under 40 m, so it takes its road number. Coalmarket's last 9 m, between the middle of the Rose Lane mini-roundabout and Shedden Park Road: it lies wholly inside the junction, and the planner drove it out and back. Without it Shedden Park Road meets the junction itself. Shedden Park Road's end brought 5 m on to the Rose Lane mini-roundabout, in place of the 9 m of Coalmarket taken out.

The route files were generated from a short spec (`tools/centres/draft/specs/kelso.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
