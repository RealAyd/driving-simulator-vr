# How the Merthyr Tydfil route was built

Route 1 (22 December 2026, the build-all order, row 149 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Merthyr Industrial Park, Pentrebach, CF48 4DR;
DVSA's position is on the estate road there. The older route lists found on other pages leave from Glebeland Place in
the town centre (an old site) and are not used.

One source names roads (routepov.com, 17 traces), so every road is likely.
`content/sources/pass2/merthyr-tydfil-evidence.json`.

## 2. Choose

Merthyr Road is on every trace and is the only traced road near the centre apart from Pentrebach Road, which carries
on into the town. The return by the retail park road and Leo's Roundabout (about 1.2 km, untraced) turns the route
round with two roundabouts, not a U-turn. Going back by Dyffryn Road was 44% on traced roads.

## 3. Build

`node tools/scenes/build_scene.mjs merthyr-tydfil-route-1 "Merthyr Tydfil" 51.725470 -3.359980 1050 ...` on
OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles), with the map fixes in `osm-patches.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| Both roundabouts have a service road leaving them on the map, which the scene does not draw, so an exit number could be miscounted | The examiner says turn right, with no number |
| The planner could not enter Leo's Roundabout | Its approach is named (map fix) |
| The road user at the Pentrebach Road roundabout could not be planned from the retail park road or out to the west (short unnamed arms) | It comes in from Pentrebach Road and goes all the way round |
| A wheel on the pavement at the corner of the estate road | The line is moved 0.5 m away from the kerb |
