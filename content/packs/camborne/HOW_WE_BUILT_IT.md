# How the Camborne route was built

Route 1 (22 December 2026, the build-all order, row 105 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position (5,967 tests, TR15 3QS) is on the Carn Brea Leisure Centre site, off Station Road in Pool, between
Camborne and Redruth; routepov.com gives "Carn Brea Hubb, Carn Brea, Station Road, Pool" and 29 recorded traces. One
source, so every road is likely. `content/sources/pass2/camborne-evidence.json`.

## 2. Choose

The leisure centre's drive comes out on Carn Brea Avenue, which runs on as Carn Brea Lane to Wilson Way (every trace).
From there: north up Wilson Way to Agar Road (25 of 29), east along Agar Road to the Druid's Road lights, down Druid's
Road to the A3047 (Wilson Way again), west to the roundabout, Dudnance Lane (20 of 29) and back up Station Road: the
shortest loop that has the area's lights, a signal crossing, the roundabout and a right turn across traffic, with no road
driven twice. Driven clockwise on the map (out by Carn Brea Lane, back by Station Road): the other way
round, the planned way circles the Station Road mini-roundabout to turn left, and runs over a bollard at the roundabout
(`ROUTES.md`). Fore Street and the Pool mini-roundabouts are 200 m west of the loop; Barncoose Terrace, Pendarves Street
and Kerrier Way are 1 to 1.5 km out.

## 3. Build

```sh
python3 -I tools/centres/fetch_osm.py <scratch>/cam.osm 50.2265 -5.2690 1200 3
node tools/scenes/build_scene.mjs camborne-route-1 "Camborne" 50.2265 -5.26226 620 <scratch>/cam.osm 50.224685,-5.267091 50.225018,-5.266389
```

on OpenStreetMap data fetched 22 December 2026. No map fixes were needed (no `osm-patches.json`). The scripted road
users' paths are lane paths planned on the scene's roads (`src/decision/routes/camborneRoute1Paths.ts`).

## 4. Check and drive

See `ROUTES.md`.
