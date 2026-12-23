# Middlesbrough decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 47) from the Middlesbrough test centre,
Maxwell Road, South Bank, Middlesbrough TS3 8TE (gov.uk's centre finder could not be opened from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/middlesbrough-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources name roads: routepov.com's 34 recorded traces (Sotherby Road 33 of 34, Cargo Fleet Lane 32,
Maxwell Road 31) and drivingtesttips.biz's written routes. So Maxwell Road, Sotherby Road and Cargo Fleet Lane are
*confirmed*; South Bank Road *likely*.

## South Bank Road and Sotherby Road (scene `middlesbrough-route-1`, 2.3 km) — unlisted

Left out of Maxwell Road on to Sotherby Road, right into Telford Road, west along South Bank Road, left at the Cargo
Fleet Lane lights, south down Cargo Fleet Lane, left on to Sotherby Road and east along it, right into Maxwell Road (not a challenge).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, left turn: Maxwell Road on to Sotherby Road | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Telford Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pedestrian stepping out: South Bank Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Traffic lights, left turn: South Bank Road on to Cargo Fleet Lane | Red light | Mirrors, signal left; stop at the line; look both ways at green, go |
| 5 | Pull up on Cargo Fleet Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Sotherby Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Sotherby Road, by Maxwell Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging left (1), pedestrians (2, 3, 7, 8), lights (4), the pull-up and move-off pair (5, 6). **Not here:
a roundabout, a mini-roundabout, emerging right, a right turn and a pedestrian crossing**: none on this loop (the scene
has no mini-roundabouts; the Cargo Fleet Lane Roundabout and the Skipper's Lane side would carry a second route). The
right turn back into Maxwell Road was a challenge at first, but the oncoming car on Sotherby Road has to pull out round
the cars parked on its side and passed 1.2 m from the car waiting to turn.

**Known junctions** (3 of 8): Maxwell Road at Sotherby Road (1, 8, confirmed) and the South Bank Road and Cargo Fleet
Lane lights (4).

### Checker

`node tools/centres/check_route.mjs middlesbrough-1`: 2.3 km; **89%** on confirmed or likely roads (Sotherby Road 738 m,
South Bank Road 637 m, Cargo Fleet Lane 489 m, Maxwell Road 163 m); 3 of 8 at known junctions; spacing met. All rules
met.

### Drive

`ROUTES=middlesbrough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (the authoring rules and the
planned way pass). **Unlisted** (no button).

- A wheel on the pavement turning right from Sotherby Road into Telford Road (about -147.7, -78.8): the planned lane
  cuts the corner, in every drive. Every challenge before it comes as depicted.
- With traffic (pattern 4) the drive did not finish in the time allowed, and with Skip ahead pressed no skip was offered.

Fixed on the way: the black car at the first challenge was paced from the wrong junction (the map has no junction disc
where Maxwell Road meets Sotherby Road), and a background car met the car turning from Cargo Fleet Lane on to Sotherby
Road (a quiet circle there from the move-off until the car is past).
