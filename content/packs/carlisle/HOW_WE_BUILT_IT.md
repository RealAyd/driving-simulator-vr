# How the Carlisle route was built

Route 1 (22 December 2026, the build-all order, row 150 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the drafting tools in
`tools/centres/draft/`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (read 22 December 2026) gives Port Road Business Park, CA2 7AF; DVSA's position is
on the business park's road. The older route lists found on other pages leave from Hillcrest Avenue (an old site) and
are not used.

One source names roads (routepov.com, 15 traces), so every road is likely.
`content/sources/pass2/carlisle-evidence.json`.

## 2. Choose

Caldcotes, Port Road, the business park and Wigton Road are the traced roads that lead back to the centre; Church
Street, Bridge Street and Castle Way carry on into the city's one-way system. Two ways back from Wigton Road were
planned: by Raffles Avenue (52%) and by Creighton Avenue and Brookside (49%). No loop tried did better.

## 3. Build

`node tools/scenes/build_scene.mjs carlisle-route-1 "Carlisle" 54.893227 -2.955002 950 ...` on OpenStreetMap data
fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The pull-up on Wigton Road was 2 m from Bassenthwaite Street's mouth | Moved back between two side roads, 16 m clear of each |
| Only one challenge was at a known junction | The first challenge is the Caldcotes roundabout's lights and the last the crossing by Infirmary Street |
| The start was on the footway | Moved on to the lane |
