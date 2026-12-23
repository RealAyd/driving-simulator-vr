# How the Redditch route was built

Route 1 (22 December 2026, the build-all order, row 133 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Elm Road, B97 6HJ; DVSA's position (4,660 tests) is on the east side of Elm Road, where
OpenStreetMap has the centre's building and car park. routepov.com has 30 traces and lists the eight roads used most.
One source, so every road is likely. `content/sources/pass2/redditch-evidence.json`.

## 2. Choose

Near the centre the traced roads are Elm Road, Hewell Road, Clive Road, Birmingham Road and Bromsgrove Road; Alvechurch
Highway, Warwick Highway and Birchfield Road are fast roads further out. Bromsgrove Road has no way back from its west
end inside the scene but a one-way triangle (the road would be driven out and back, 900 m each way). The loop goes
north instead: Hewell Road, Windsor Road (not among the eight), Birmingham Road, Clive Road, and back by Hewell Road
and Unicorn Hill: 2.9 km, 61% on traced roads, with two small roundabouts and a mini-roundabout.

## 3. Build

`node tools/scenes/build_scene.mjs redditch-route-1 "Redditch test centre" 52.3084 -1.9479 850 <osm> 52.30820,-1.94670 52.30880,-1.94680 162477000`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 52.3084, -1.9479, half 850 m). No
map fixes (the car park's aisle, way 162477000, is kept in the scene; the route starts on Elm Road beside it). Each
challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

See `ROUTES.md`.
