# Mitcham (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 15). Built from OpenStreetMap data and
the published evidence in `content/sources/pass2/mitcham-london-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site: not settled.** DVSA's entry (13,825 tests) puts the centre by Mitcham Common, postcode CR0 3AQ.
routepov.com gives 101 Waddon Way, Croydon CR9 4HH, about 4 km south, and all 19 of its recorded test traces start there,
by Purley Way. The route starts there, on the access road off Purley Way; gov.uk's centre finder could not be opened
from this machine (*to recheck there*: the centre may have moved).

**Evidence.** One source names roads: routepov.com's 15 recorded traces with road counts (Purley Way 15, Waddon Way 15,
Brighton Road 10, Foxley Lane 8, Kingsway, Princes Way, Purley Road and Queensway 7). So every road is *likely*, none
*confirmed*.

## Purley Way and Pampisford Road (scene `mitcham-london-route-1`, 3.9 km)

Left at the lights on to Purley Way, south to Edgehill Road, left at the Pampisford Road mini-roundabout, north up
Pampisford Road, left at the Haling Park Road roundabout on to Waddon Way, west along Waddon Way, left at the lights on
to Purley Way and back into the access road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: traffic lights, left turn on to Purley Way | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Mini-roundabout, left turn: Edgehill Road on to Pampisford Road | A white car from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Pull up on Pampisford Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Pampisford Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Roundabout, left turn (first exit): Pampisford Road on to Waddon Way | A red car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Pedestrian stepping out: Waddon Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, left turn: Waddon Way on to Purley Way | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix** (rule 4): lights (1, 8), a mini-roundabout (2), the pull-up and move-off pair (3, 4), pedestrians stepping
out (5, 7), a roundabout (6). **Not here: emerging, a right turn and a pedestrian crossing**: Purley Way is a dual
carriageway with lights at every junction near the centre, and Pampisford Road's side roads join it rather than the
other way round.

**Known junctions** (2 of 8): the Haling Park Road roundabout where Waddon Way ends (6) and the Purley Way and Waddon
Way lights (8), each *our reading*.

### Checker

`node tools/centres/check_route.mjs mitcham-london-1`: 3.9 km; **56%** on likely roads (Purley Way 1358 m, Waddon Way
850 m); **2 of 8 at known junctions**; spacing met (closest 330 m, the pull-up and move-off pair aside). All rules met.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=mitcham-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. The Haling Park Road roundabout now passes. Every drive fails on the sharp left from Waddon Way on to Purley Way (wheel on the pavement at -333.9, -682.3), as recorded below. Still unlisted (not in `src/decision/routes/index.ts`).

Before it:

The right-answers drive reaches every pause as depicted but fails, so the traffic and Skip ahead runs were not taken
further. **Unlisted** (not in `src/decision/routes/index.ts`, no button) until these are fixed:

- **Roundabout lane path.** The first exit from Pampisford Road on to Waddon Way at the Haling Park Road roundabout
  is planned outside the ring, over the splitter islands: the car hits the bollards on the Pampisford Road and Waddon
  Way arms (scene (416.6, -651.7) and (404.7, -659.2)).
- The car crosses a red light at the Purley Way and Edgehill Road lights (-174.8, 663.8), which carry no challenge.
- The sharp left from Waddon Way on to Purley Way puts a wheel on the pavement at (-333.9, -682.3).
