# How the Ludlow route was built

Route 1 (22 December 2026, the build-all order, row 152 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Unit 1, The Business Quarter, Eco Park Road, SY8
1FD; DVSA's position is on Eco Park Road. The older route lists found on other pages leave from Broad Street (an old
site) and are not used.

One source names roads (routepov.com, 10 traces), so every road is likely.
`content/sources/pass2/ludlow-evidence.json`.

## 2. Choose

Eco Park Road, Sheet Road and Temeside make a loop by Weeping Cross Lane and Foldgate Lane. The Ludlow Bypass (7 of
10) is 60 mph road with no junctions for 1.3 km; Corve Street and Bull Ring are in the town's one-way streets.

## 3. Build

`node tools/scenes/build_scene.mjs ludlow-route-1 "Ludlow" 52.365571 -2.702563 1000 ...` on OpenStreetMap data fetched
22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| At the Weeping Cross Lane end there is no road on the right for the road user to come along | A pedestrian stepping out on Temeside instead |
| A wheel on the pavement turning into Weeping Cross Lane | The line is moved 0.5 m away from the kerb |
| At Steventon Road the road user was still in the junction at the clear moment | Timed to where the two ways cross: clear 24 m after |
