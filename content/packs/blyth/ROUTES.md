# Blyth decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 92) from the Blyth test centre, Unit 3
Sextant House, Freehold Street, Blyth NE24 3BA (checked on gov.uk's Find a driving test centre, 22 December 2026).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/blyth-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 13 recorded traces from Freehold Street (Percy Street 11, Cowpen
Road 10, Broadway Circle 9, Dene View Drive, Hodgsons Road, Maddison Street, Plessey Road and Princess Louise Road 8).
So every road is *likely*, none *confirmed*. fskdriving.co.uk and YouTube were not read in this pass.

## Plessey Road and Broadway Circle (scene `blyth-route-1`, 3.1 km)

From Freehold Street south down Plessey Road to the Rotary Way roundabout, right on to Broadway, north to Broadway
Circle, right on to Princess Louise Road, east to Union Street, left up Union Street to the Bridge Street lights,
right along Bridge Street, and back by Percy Street and Carlton Street to Freehold Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Zebra crossing: Plessey Road | A pedestrian crossing | Interior mirror, slow and stop; look both ways, go once clear |
| 2 | Pull up on Plessey Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, turn right (third exit): Plessey Road to Broadway | A white car coming round from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Roundabout, turn right (third exit): Broadway to Princess Louise Road | A blue car coming round from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Pedestrian stepping out: Princess Louise Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging left: Princess Louise Road on to Union Street | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, right turn: Union Street at Bridge Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: a zebra crossing (1), the pull-up and move-off pair (2, 3), two roundabouts (4, 5), a pedestrian stepping
out (6), emerging left (7) and lights with a right turn (8). **Not here: a mini-roundabout and emerging right**: the
scene's two mini-roundabouts (Renwick Road at Waterloo Road, King Street at Regent Street) are off this loop.

**Known junctions** (1 of 8): Broadway Circle (5), named by the source. **Under the bar of 2**: the source names roads
only, and Broadway Circle is the one place on this loop where two traced roads meet (Princess Louise Road joins it);
Plessey Road and Princess Louise Road do not meet each other, and Percy Street is only passed along. The checker
reports this as NOT MET; the owner decides (ROUTE_TEMPLATE_RULES section 3).

**Start and finish.** Leaves from Freehold Street by the centre (342, -431 in the scene) towards Plessey Road; comes
back along the other arm of Freehold Street past the centre and ends about 30 m beyond it.

### Checker

`node tools/centres/check_route.mjs blyth-1`: 3.1 km; **61%** on likely roads (Plessey Road 1,057 m, Princess Louise
Road 486 m, Broadway Circle 250 m, Percy Street 95 m); **1 of 8 at known junctions (NOT MET, above)**; spacing met
(closest 305 m, the pull-up and move-off pair aside); the review checks (next-road wording, gaps, the road user waited
for) pass.

### Drive

`ROUTES=blyth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **5 of 6** on the last
run (the rules, the planned way, the right answers and both traffic patterns pass). Skip ahead run: a background car backing for the
learner's car on Princess Louise Road comes within 0.1 m of it. Earlier runs failed elsewhere (a car standing nose to
nose with the learner's at Broadway Circle's Princess Louise Road arm), so the traffic on this loop is not yet
reliable. **Not listed.**

Fixed on the way (in the route): the car's line moved 0.6 m left leaving the Rotary Way roundabout for Broadway (the
planned lane touched the splitter island's bollard) and leaving Broadway Circle; the start put on the carriageway.

Not fixed (engine limits, recorded): Broadway Circle is not built as a roundabout by the engine (it is too big: its
ring is one-way roads), so the car is not held at its give way line by the engine's roundabout rules and gives no exit
signal there.

## Release check, route 1 (23 December 2026): not ready

The checker has one NOT MET: 1 of 8 challenges at a known junction, where the owner's bar is 2 (see Known junctions
above). **Unlisted** (no button) until the owner decides, or a source names a second junction on this loop. With the
app's own parked cars the plain drive and traffic patterns 4 and 14 pass; **Skip ahead fails** in traffic (not worked on,
as the route cannot be listed yet). The alone check was not run.
