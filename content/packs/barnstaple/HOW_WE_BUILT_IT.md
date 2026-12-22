# How the Barnstaple route was built

Route 1 (22 December 2026, the build-all order, row 151 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Unit 1A, Benning Court, off Riverside Road, EX31
1AB; the map has Benning Court there, by DVSA's position. The older route lists found on other pages leave from
Portmarsh Lane (an old site) and are not used.

One source names roads (routepov.com, 10 traces), so every road is likely.
`content/sources/pass2/barnstaple-evidence.json`.

## 2. Choose

Benning Court, Riverside Road, the Western Bypass, Braunton Road, Pilton Causeway and Pilland Way are on 7 to 10 of
the 10 traces. Rolle Street, Pilton Quay and Fair View (untraced, about 770 m) close the loop.

## 3. Build

`node tools/scenes/build_scene.mjs barnstaple-route-1 "Barnstaple" 51.084571 -4.071855 1000 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles), with the map fixes in `osm-patches.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The planner stopped at the end of Rolle Street, and again before Pilton Quay | The short unnamed pieces are named (map fix) |
| The pull-up on Riverside Road was 6 m from Pilland Way's mouth | Moved back: 23 m clear |
| The car on Riverside Road passed too close to parked cars | It is planned round them |
| A wheel on the pavement turning on to the Western Bypass and into Benning Court | The line is moved 0.9 m and 0.5 m away from the kerb |
| With traffic, the car swung wide into Pilton Quay, past a car waiting at the lights there | The line is moved 0.8 m to the left on that turn |
| With traffic and with Skip ahead, a car at another arm stood inside the quiet circles of the Rolle Street roundabout and the Fair View lights | The circles are smaller: the roundabout itself, and the car's own approach |
