# Norwich (Peachman Way) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 26) from the Norwich test centre, Plot
16A, Peachman Way, Broadland Business Park, Thorpe St Andrew, Norwich NR7 0WE (gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/norwich-peachman-way-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 21 recorded traces, starting at Peachman Way (Cranley Road 20,
Broadland Way 19, Green Lane and Green Lane North 18, Peachman Way 17, Plumstead Road East 16, Salhouse Road 11,
Plumstead Road 9). So every road is *likely*, none *confirmed*.

## Cranley Road, Broadland Way and Peachman Way (scene `norwich-peachman-way-route-1`, 3.3 km) — unlisted

South from Brook Road to its roundabout, east along Cranley Road, south down Broadland Way through the Peachman Way
roundabout to the Yarmouth Road roundabout, round by Maple Way and its roundabouts to Poppy Way, back to the Peachman
Way roundabout, and round Peachman Way to the Brook Road roundabout.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Cranley Road, by the Broadland Way roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pull up on Broadland Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Maple Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Maple Way, north | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: Poppy Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Peachman Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Peachman Way, by the Brook Road roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix: narrow.** Pedestrians stepping out (1, 4 to 8) and the pull-up and move-off pair (2, 3). Every junction on
these roads is a roundabout (seven on the loop) and no lights or crossings; a roundabout scenario is not yet in this
batch's tools. A route with roundabout challenges is the fix, once the roundabout lane path below works.

### Checker

`node tools/centres/check_route.mjs norwich-peachman-way-1`: 3.3 km; **60%** on likely roads (Broadland Way, Peachman Way,
Cranley Road); 2 of 8 at known junctions (1 and 8, by the Cranley Road and Brook Road roundabouts); spacing met. All
rules met but the mix.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=norwich-peachman-way-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. At the Maple Way roundabout the car keeps to the carriageway in the right-answers drive, but in both traffic patterns it waits at the give way line, sets off about a metre off its line and puts its middle on the kerb at the Maple Way first exit (361.2, 673.0) for a moment. Every drive also now clips the kerb by the small Brook Road roundabout at the start (-343.5, 99.7): on the way in, the island's chevrons had pulled the car's way over to the left, which kept it clear there. Still unlisted.

Before it:

`ROUTES=norwich-peachman-way-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **3 of 6**. **Unlisted** (no
button).

- Roundabout lane path: at the Maple Way roundabout (about 375, 668) the car's planned way round puts a wheel on the
  island's pavement (about 361.3, 673.3), in the right-answers drive and both traffic patterns.

## 23 December 2026: listed

Changed: islands our layout rule made up on Maple Way taken out; the line moved .6 m right at the Maple Way first exit. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
