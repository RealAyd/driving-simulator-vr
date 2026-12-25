# Portsmouth decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 23) from the Portsmouth test centre,
Portsmouth Marriott Hotel, Southampton Road, Cosham, Portsmouth PO6 4SH (gov.uk's centre finder could not be opened from
this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/portsmouth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 18 recorded traces, all starting at 1 Southampton Road (Southampton
Road 18, Northern Road 17, Compass Road 16, London Road 15, Portsbridge Roundabout and Western Road 14, Copnor Road and
Eastern Road 12). So every road is *likely*, none *confirmed*.

## Southampton Road, Northern Road and Western Road (scene `portsmouth-route-1`, 5.2 km) — unlisted

West along Southampton Road, right at the Compass Road lights and round Compass Road back on to Southampton Road, east
to the Spur Road roundabout, south down Northern Road to the Portsbridge Roundabout, and north-west along Western Road
back to the Southampton Road lights.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Southampton Road into Compass Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pedestrian stepping out: Compass Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, ahead: Southampton Road at Allaway Avenue | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Signal crossing: Southampton Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 5 | Pull up on Northern Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Signal crossing: Northern Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 8 | Traffic lights, ahead: Western Road on to Southampton Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

**The mix**: lights (1, 3, 8), signal crossings (4, 7), a pedestrian stepping out (2), the pull-up and move-off pair
(5, 6). **Not here: a roundabout or mini-roundabout challenge and emerging left or right** (the Spur Road and Portsbridge
roundabouts are driven but carry no challenge).

### Checker

`node tools/centres/check_route.mjs portsmouth-1`: 5.2 km; **85%** on likely roads (Southampton Road 1699 m, Western
Road 1219 m, Northern Road 980 m, Compass Road 491 m, Portsbridge Roundabout 430 m); 2 of 8 at known junctions (1 and 8);
spacing met. All rules met.

### Drive

`ROUTES=portsmouth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. **Unlisted** (no button).

- A wheel on the pavement on Northern Road (about 793.9, -87.2), where the southbound carriageway rejoins the two-way
  road just after the Spur Road roundabout and its second roundabout: the planned lane cuts the kerb.
- In both traffic patterns and with Skip ahead the drive did not finish in the time allowed (2,400 s driven), so the
  pauses and result could not be checked; the 5.2 km loop with three roundabouts and the Portsbridge gyratory is long
  for the drive test.
