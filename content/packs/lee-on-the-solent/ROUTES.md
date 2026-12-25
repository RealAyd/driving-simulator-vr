# Lee On The Solent decision route

One "Decisions only" practice route (the build-all order, row 34) from the Lee On The Solent test centre, The Richard Sainsbury Building, Daedalus Argus Gate, Daedalus Drive, Lee on the Solent, PO13 9JY
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/lee-on-the-solent-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 5 recorded traces (routepov.com), a small number. Roads used most: Broom Way and Daedalus Drive 5, Stubbington Lane 4, Gosport Road, Mays Lane, Peak Lane, Privett Road and Rowner Road 3.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Stubbington Lane and Broom Way (scene `lee-on-the-solent-route-1`, 5.7 km): ready

West along Daedalus Drive, right at the lights up Stubbington Lane, right at the Stubbington roundabout and along Gosport Road, round Peel Common Roundabout, down Broom Way, and right at the lights into Daedalus Drive. The planner ends it 570 m short of the test centre, on the same road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Daedalus Drive on to Stubbington Lane | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pull up on Stubbington Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, right: Stubbington Lane at the Stubbington roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Pedestrian crossing (lights): Gosport Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Roundabout, ahead: Gosport Road at the Daedalus Way roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Traffic lights, right: Peel Common Roundabout on to Broom Way | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 8 | Traffic lights, right: Broom Way on to Daedalus Drive | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix:** right turns at lights (1, 7, 8), the pull-up and move-off pair (2, 3), roundabouts (4, 6) and a signal crossing (5). Not here: a mini-roundabout (none near) and emerging: every junction on the loop has lights or a roundabout.

### Checker

`node tools/centres/check_route.mjs lee-on-the-solent-1`: 5.7 km; **93%** on likely roads (Gosport Road 1747 m, Stubbington Lane 1620 m, Broom Way 1039 m, Daedalus Drive 915 m, Peel Common Roundabout 166 m, secondary-1011968575 61 m, b3334-16584910 39 m, tertiary-590589717 27 m); 4 of 8 at known junctions
(Daedalus Drive and Stubbington Lane lights; Stubbington Lane and Gosport Road roundabout; Peel Common Roundabout; Broom Way and Daedalus Drive lights). All rules met.

### Drives

`ROUTES=lee-on-the-solent-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=lee-on-the-solent-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).

### After the review, 25 December 2026

Challenge 4 said "take the third exit", which depends on how the exits are counted (a slip road leaves there too). It now says "turn right".
