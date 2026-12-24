# How the Chorley route was built

Route 1 (22 December 2026, the build-all order, row 120 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Warwick (Wedgenock House) route.

## 1. The site, and the evidence (pass 2)

gov.uk gives Rossall Road, PR6 0BT; DVSA's position is on Rossall Road, a 46 m cul-de-sac east of Eaves Lane (Cobden
Street is opposite), and all 44 of routepov.com's traces use Eaves Lane. One source, so every road is likely.
`content/sources/pass2/chorley-evidence.json`.

## 2. Choose

Eaves Lane, Harpers Lane, the A6 (Clifford Street) and Lyons Lane make the loop. Clockwise, the planner first cut the
Harpers Lane roundabout out by Erskine Road and St Peter's Street (44% on traced roads), and made to use it the planned
way ran over the Botany Brow island's nose; anticlockwise it is clear at all seven roundabouts. Preston Road and Euxton
Lane are further north.

## 3. Build

`node tools/scenes/build_scene.mjs chorley-route-1 "Chorley" 53.6575 -2.6186 1100 ...` on OpenStreetMap data fetched
22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| A wheel on the pavement leaving the Lyons Lane roundabout into Lyons Lane | The car's way eased 0.7 m to the right through the exit (`shifts`, a negative value) |
| With traffic (pattern 14), a car held at the edge of the Rossall Road junction and the car waiting to turn right each waited for the other, and the drive did not finish | The right turn's quiet circles cover the junction and 30 m of Eaves Lane beyond it |
