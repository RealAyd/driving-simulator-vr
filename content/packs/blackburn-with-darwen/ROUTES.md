# Blackburn with Darwen decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 48) from the Blackburn with Darwen test
centre, Blackburn Interchange, Commercial Road, off Junction 4 M65, Darwen BB3 0DB (gov.uk's centre finder could not be
opened from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/blackburn-with-darwen-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 16 recorded traces (Commercial Road, Earcroft Interchange and Mary
Leaver Way 16 of 16, Blackburn Road and Earcroft Way 15). So every road is *likely*, none *confirmed*.

## Earcroft Way and Blackburn Road (scene `blackburn-with-darwen-route-1`, 3.1 km)

North on Commercial Road to its roundabout, west to Mary Leaver Way, south, left on to Earcroft Way, left at the
Blackburn Road lights, south on Blackburn Road, left into Anchor Road and round by Anchor Avenue and Hector Road, right
back on to Blackburn Road, right at the lights on to Earcroft Way, through the Earcroft Interchange, north up Mary Leaver
Way and back by Commercial Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Commercial Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, left turn: Earcroft Way on to Blackburn Road | Red light | Mirrors, signal left; stop at the line; look both ways at green, go |
| 3 | Pedestrian stepping out: Blackburn Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Anchor Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging, right turn: Hector Road on to Blackburn Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pull up on Mary Leaver Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Pedestrian stepping out: Commercial Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The pull-up** (6, 7). On Earcroft Way a car at the kerb leaves others 1.6 m, too little to pass, so it is on Mary Leaver Way, in the gap between the parked cars. The pedestrian on Commercial Road (8) is given 172 m after the move-off: under the usual 300 m, as the car has only the roundabout and Commercial Road left before the centre.

**The mix**: pedestrians (1, 3, 4, 8), lights (2), emerging right (5), the pull-up and move-off pair (6, 7). **Not
here: a roundabout as a challenge, emerging left, a right turn and a pedestrian crossing**: the loop drives five
roundabouts (Commercial Road, Mary Leaver Way, the Earcroft Interchange), all within 300 m of another challenge or, at
the interchange, signal-controlled with several lanes; Commercial Road and Mary Leaver Way have no side road to turn
right into.

**Known junctions** (3 of 8): the Earcroft Way and Blackburn Road lights (2), and Mary Leaver Way at Earcroft Way (6, 7) (*our reading*).

### Checker

`node tools/centres/check_route.mjs blackburn-with-darwen-1`: 3.1 km; **76%** on likely roads (Blackburn Road 678 m,
Earcroft Way 531 m, Commercial Road 489 m, Mary Leaver Way 334 m, Earcroft Interchange 303 m); 3 of 8 at known
junctions; the spacing as above. All rules met.

### Drive

`ROUTES=blackburn-with-darwen-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): with traffic, background cars came within 0.2 m of the car on Mary Leaver Way and by
the Commercial Road roundabout on the way back (quiet circles there from the move-off until the car passes them), and
one met the car turning into Anchor Road (a quiet circle at its mouth from the Blackburn Road pedestrian until the car is
in); the lights' quiet circle is kept to the middle of the junction (a car queued at another arm's stop line was inside
the usual one when the scene stopped).
