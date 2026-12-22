# Bromley (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 28) from the Bromley test centre,
121-123 Burnt Ash Lane, Bromley BR1 5AB (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/bromley-london-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 14 recorded traces, starting at 117 to 119 Burnt Ash Lane (Bromley
Road, Burnt Ash Lane and Masons Hill 14, High Street and Kentish Way 13, London Road, Plaistow Lane and Tweedy Road 11).
So every road is *likely*, none *confirmed*.

## Burnt Ash Lane and Plaistow Lane (scene `bromley-london-route-1`, 3.4 km) — unlisted

South down Burnt Ash Lane, east along Plaistow Lane, up Edward Road and back down Garden Road, west along Plaistow
Lane, through the College Road gyratory and north up Burnt Ash Lane to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Burnt Ash Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Burnt Ash Lane, by Plaistow Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Plaistow Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Edward Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Garden Road on to Plaistow Lane | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Burnt Ash Lane, by London Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Burnt Ash Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix: narrow.** The pull-up and move-off pair (1, 2), pedestrians stepping out (3 to 5, 7, 8), emerging right (6).
The traced roads near the centre have no lights or crossings on this loop; Bromley Road, Masons Hill, High Street and
Kentish Way (lights and roundabouts in the town centre) are about 1.5 km south and would make a second route.

### Checker

`node tools/centres/check_route.mjs bromley-london-1`: 3.4 km; **60%** on likely roads (Burnt Ash Lane 1295 m, Plaistow
Lane 756 m); 2 of 8 at known junctions (3 and 7); spacing met. All rules met but the mix.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=bromley-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**, unchanged: the Burnt Ash Lane to Plaistow Lane turn (pavement at -152.9, -23.0) is an ordinary one-way junction, not a roundabout. (A keep-left bollard the roundabout layout used to put there, taking the junction for an arm of the oval ring 66 m away, is gone.) Still unlisted.

Before it:

`ROUTES=bromley-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. **Unlisted** (no button).

- A wheel on the pavement turning from Burnt Ash Lane on to Plaistow Lane (about -152.9, -23.0): the planned lane through
  the one-way piece of the junction clips its island. Easing the car's way 1.2 m either side hit the walls instead; the
  way round by College Road could not be planned. An engine fix to the lane path through narrow one-way junction pieces
  is needed.
- In traffic pattern 14 a background car creeps past 0.20 m from the car waiting at the Edward Road, Garden Road and
  Lodge Road junction (the limit is over 0.25 m): a quiet circle there will be needed.
