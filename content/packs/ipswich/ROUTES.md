# Ipswich decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 30) from the Ipswich test centre,
Wentworth Road, Ransomes Europark, Ipswich IP3 9SW (gov.uk's centre finder could not be opened from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/ipswich-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces, 14 starting at 38 Bluestem Road (Central
Avenue, Felixstowe Road, Ransomes Way and Wentworth Road 15, Fore Street 13, Bishops Hill, Derby Road and Fore Hamlet
10). So every road is *likely*, none *confirmed*.

## Central Avenue and Ransomes Way (scene `ipswich-route-1`, 2.6 km)

West along Wentworth Road and Central Avenue through its two roundabouts, south down Ransomes Way, and back east along
Bluestem Road to the Central Avenue and Wentworth Road roundabout.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Central Avenue, by Wentworth Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pull up on Central Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Central Avenue, by the Ransomes Way roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Mini-roundabout, left: Bluestem Road at Foxtail Road | A black car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pedestrian stepping out: Bluestem Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Bluestem Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Bluestem Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix: narrow.** Pedestrians stepping out (1, 4, 6 to 8), the pull-up and move-off pair (2, 3), a mini-roundabout
(5). No lights or crossings on these roads; Felixstowe Road (traced on every test) would carry them in a second route.

### Checker

`node tools/centres/check_route.mjs ipswich-1`: 2.6 km; **57%** on likely roads (Central Avenue 923 m, Ransomes Way
307 m, Wentworth Road 261 m); 2 of 8 at known junctions (1 and 4); spacing met. All rules met but the mix.

### Drive

`ROUTES=ipswich-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** after the roundabout lane layout fix of 22 December 2026 (island edge square to the ring, ways on and off fitted clear of the kerb corners and splitter bollards). Listed
(button in `sim/index.html`).

Before it, back at the Central Avenue and Wentworth Road roundabout the car's planned way round put a wheel on the
island (about 52.7, 28.3), in every drive.

Fixed on the way: the black car's path started further back along Foxtail Road (it was past its point when the pause
came).
