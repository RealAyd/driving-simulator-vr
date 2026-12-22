# How the Winchester route was built

Route 1 (22 December 2026, the build-all order, row 147 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Christchurch Road, SO23 9SY; the map has a building
named Driving Test Centre there, and DVSA's position is on it.

One source names roads (routepov.com, 10 traces), so every road is likely.
`content/sources/pass2/winchester-evidence.json`.

## 2. Choose

Christchurch Road, St Cross Road, Southgate Street and Romsey Road make a loop, joined by Lower Stanmore Lane, High
Street and St James' Lane. Andover Road, Stockbridge Road, Jewry Street and Eastgate Street are on half the traces and
further north; adding them would double the length.

## 3. Build

`node tools/scenes/build_scene.mjs winchester-route-1 "Winchester" 51.058077 -1.324189 1000 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles), with the map fixes in `osm-patches.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| Turning right into the centre, the oncoming car passed 1 m from the waiting car, round cars parked at the kerb | Not used as a challenge: a pedestrian stepping out on Christchurch Road instead |
| Turning right from St James' Lane: one lane wide at the waiting place | Not used |
| Romsey Road leaves the mini-roundabout about 40 degrees to the left, and Upper High Street as far to the right: "follow the road ahead" did not say which | The examiner says turn left, and the learner signals left |
| The car from the right reached the learner's way later than the picture said (5.8 s), and had only just gone at the clear moment | Timed to where the two ways cross: 3.4 s before, 24 m after |
| The mini-roundabout's road user started on Romsey Road | Its start is given on Sussex Street, to the right |
| A wheel on the pavement turning into Lower Stanmore Lane | The line is moved 0.4 m away from the kerb |
