# How the Steeton route was built

Route 1 (22 December 2026, the build-all order, row 146 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Station Road, Steeton, BD20 6RW; DVSA's position is
at the end of Steeton Grove, off Station Road. The older route lists found on other pages leave from Belgrave Road,
Keighley (an old site) and are not used.

One source names roads (routepov.com, 11 traces), so every road is likely.
`content/sources/pass2/steeton-evidence.json`.

## 2. Choose

Steeton Grove, Station Road and Skipton Road are on all 11 traces. The Aire Valley Bypass, Keighley Road, Main Road
and High Street lead away with no short loop back, so the turn-round is the Thornhill Road, Halsteads Way and Clough
Avenue block (640 m, untraced), which also gives the right turn and the emerge left.

## 3. Build

`node tools/scenes/build_scene.mjs steeton-route-1 "Steeton" 53.897663 -1.951512 950 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The pull-up on Steeton Grove was near parked cars, and then on the bend | It is on the straight on Skipton Road, clear of the side roads and the bus stops |
| With traffic (pattern 4), a car turning into East Parade met the car on its way to the lights | The first lights instruction is given 150 m before the line, with a quiet circle over East Parade's mouth |
