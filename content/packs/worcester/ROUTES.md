# Worcester decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 33) from the Worcester test centre,
Stanier Road, Warndon, Worcester WR4 9FE (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/worcester-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 13 recorded traces (routepov.com). Roads used most: Brindley Road and Stanier Road 13 of 13, Blackpole Road and Woodgreen Drive 10, Cotswold Way 9, Berkeley Way, Grange Way and Nunnery Way 8. So every road is *likely*, none *confirmed*.

## Brindley Road and Berkeley Way (scene `worcester-route-1`, 2.6 km) — unlisted

West from Stanier Road and down Brindley Road to its roundabout, east along Berkeley Way to the Wainwright Road roundabouts, back west along Wainwright Road and down Brindley Road to Stanier Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Signal crossing: Berkeley Way | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 2 | Signal crossing: Berkeley Way | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 3 | Pedestrian stepping out: Wainwright Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Wainwright Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Wainwright Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pull up on Wainwright Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Pedestrian stepping out: Brindley Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The pull-up** (6, 7). Berkeley Way is 50 mph, too fast to be asked to stop on, so it is on Wainwright Road. It is given 166 m after the pedestrian before it (5), and the one on Brindley Road (8) 201 m after the move-off: under the usual 300 m, the most room found at a safe place on this loop.

### Checker

`node tools/centres/check_route.mjs worcester-1`: 2.6 km; **54%** on likely roads (Wainwright Road 1170 m, Berkeley Way 1025 m, Brindley Road 262 m, Stanier Road 119 m, St Nicholas Lane 30 m, primary-1823544 11 m, Knightsbridge Park 3 m, unclassified-55425424 3 m); 2 of 8 at known junctions;
the spacing as above. All rules met.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=worcester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (plan and authoring). The Wainwright Road roundabouts now pass in every drive; each drive then fails at an ordinary T-junction: turning right from Brindley Road into Stanier Road the car's middle goes over the kerb at (76.7, -101.7). The planned way there is the same as before the fix (the roundabout fault came first and hid it). Still unlisted.

Before it:

`ROUTES=worcester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. **Unlisted** (no button).

- Roundabout lane path: at the Berkeley Way and Wainwright Road roundabouts (about 1103.6, 34.9) the car's planned way round puts a wheel on the island (about 1087.6, 27.0), in every drive.

The mix is narrow (pedestrians stepping out on Wainwright Road): it has no lights or side-road junctions on this stretch; Woodgreen Drive and Cotswold Way, traced too, would carry a second route.
