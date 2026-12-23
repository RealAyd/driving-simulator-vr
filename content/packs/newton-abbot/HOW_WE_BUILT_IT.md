# How the Newton Abbot route was built

Route 1 (22 December 2026, the build-all order, row 103 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is beside Brunel Road (6,263 tests, TQ12 4YQ); routepov.com gives Vander House, Brunel Road, and its
traces start there. One source, so every road is likely. `content/sources/pass2/newton-abbot-evidence.json`.

## 2. Choose

The 15 traces are long (9 to 19 km) and head for Penn Inn Roundabout and the A380; a loop of the usual length can only
use what is next to the centre: Brunel Road and Torquay Road (every trace) and Queen Street (7). The loop leaves by the
lights on to Torquay Road, goes up Station Road to Queen Street, and comes back by Quay Road and Forde Road to the far
end of Brunel Road, so that Brunel Road is driven end to end: 2.4 km, 52% on traced roads. A shorter loop by Forde
Close would be all Brunel Road but too short for eight challenges 300 m apart; one through Penn Inn Roundabout was left
out (see `ROUTES.md`).

The eight directions are each 302 m after the last: the route has room for no more, and none to spare.

## 3. Build

`python3 -I tools/centres/fetch_osm.py <scratch>/newton-abbot.osm 50.529316 -3.59750 600 3`, then
`node tools/scenes/build_scene.mjs newton-abbot-route-1 "Newton Abbot" 50.529316 -3.59750 600 <scratch>/newton-abbot.osm 50.527438,-3.596795 50.5265,-3.5975`
on OpenStreetMap data fetched 22 December 2026. The scene is built round a point 220 m north of the centre, so the
whole loop and the run-ups of its road users are inside it. No map fixes were needed (no `osm-patches.json`).

Quay Road's bridge under the railway and Torquay Road's over it are mapped on other levels; the scene is flat, and
both drive as plain road.

## 4. Check and drive

See `ROUTES.md`.
