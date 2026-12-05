# Colchester decision route

One "Decisions only" practice route from the Colchester test centre on Grange Way, CO2 8HF (DVSA's centre data as
quoted on passrates.uk, updated May 2026, matched by two local schools' pages; gov.uk's centre finder gave back its
empty form from this machine: *to recheck on the gov.uk centre finder*). One route per centre, carrying as much of the
mix as the area allows (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/colchester-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre's building is in OpenStreetMap (way 352587533, tagged as a driving test centre) 53 m
north-east of the postcode's position, on an unnamed access road (way 32985947) off Grange Way. The route starts on
that road, facing out, turns left on to Grange Way, and finishes back on it, turned in from Grange Way. *To confirm:
where tests start and finish.*

**Evidence.** The route lists (drivingtesttips.biz, routes 1 to 15; intensivelessons.co.uk and two DRIVE IN UK videos
repeat them) start and end at Grange Way. Two local schools' pages (Mutlows Driving School, Costello's Driving School)
are first-hand and confirm Grange Way, Whitehall Road, Old Heath Road, Military Road and the Whitehall Road and Old
Heath Road mini-roundabout, among others further away.

## Old Heath Road and the Hythe (scene `colchester-route-1`, 4.9 km)

Out of the test centre left on to Grange Way, right into Whitehall Road, right at the mini-roundabout on to Old Heath
Road, over the zebra, pulling up and moving off past Scarletts Road, right at the lights into Wimpole Road, Harsnett
Road and Port Lane down to the Hythe, right on to Hythe Hill, Maudlyn Road and Hythe Quay, ahead at the Haven Road
roundabout, up Haven Road, right at its mini-roundabout into Whitehall Road, left into Grange Way and right into the
test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Grange Way | An orange car coming along Grange Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | The zebra crossing on Old Heath Road, ahead | A pedestrian stepping on to the zebra | Interior mirror, slow down; wait; look both ways along it, go |
| 3 | Pull up on Old Heath Road, past Scarletts Road | (none) | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming past from behind | Mirror and blind spot, wait; again, go |
| 5 | The Old Heath Road lights, right into Wimpole Road | A grey car coming down Military Road opposite, going straight over | Mirrors, signal right, position; wait in the junction; look into Wimpole Road, go |
| 6 | Port Lane, right on to Hythe Hill | A blue car coming along Hythe Hill from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | The Haven Road roundabout, second exit, ahead on Haven Road | A black car coming round from Haven Road, on its way to Colne Causeway | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | The Haven Road mini-roundabout, right into Whitehall Road | A white car coming along Whitehall Road from the right, going ahead | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4): all of it. Traffic lights with a right turn across oncoming traffic (5), a zebra crossing (2), a
roundabout (7), a mini-roundabout (8), emerging left (1) and right (6), and the pull-up and move-off pair (3, 4).

**Known junctions** (rule 3): 5 of 8: the test centre's way out (1), the Whitehall Road and Old Heath Road
mini-roundabout before the zebra (2), the Old Heath Road lights (5), the Haven Road roundabout (7) and the Haven Road
and Whitehall Road mini-roundabout (8). Not used: Greenstead Roundabout, St Andrew's Avenue, Ipswich Road and the
Magdalen Street lights (all 2 km or more north), and the Mersea Road mini-roundabouts (a possible second route).

**Overlap** (rule 3): 74% of 4.9 km on confirmed or likely roads (Old Heath Road 1.10 km, Whitehall Road 0.69, Haven
Road 0.58, Grange Way 0.52, Hythe Quay 0.38, Hythe Hill 0.37, Harsnett Road 0.35, Port Lane 0.30).

## Checker

`node tools/centres/check_route.mjs colchester-1`: passes (4.9 km, 74% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met, the full mix).

## Choices

- **Why this route.** The roads the lists and the schools name nearest the centre, south-west to the Hythe, carry the
  whole mix within 1.5 km: Old Heath Road has the zebra, a clear straight for the pull-up and the lights; the Hythe has
  a T-junction, a roundabout and a mini-roundabout, and Whitehall Road brings it back to Grange Way.
- **Left out.** The roads north of the town (St Andrew's Avenue, Ipswich Road, Greenstead Roundabout), 2 km or more
  away; the Mersea Road mini-roundabouts to the south (a possible second route).

## Found on the map

- **The test centre's way out** is an unnamed access road; the car turns left out of it on to Grange Way with Commerce
  Way just to the left.
- **Harsnett Road and Port Lane have cars parked** along them: the car passes them on its own side.
- **Crossings the scene draws as zebras** stand on Old Heath Road (between the pull-up and the lights) and on Whitehall
  Road on the way back: the map has them as uncontrolled crossings. *For the app: an unmarked crossing drawn as a
  zebra.* They are not challenges.

## Drives

`ROUTES=colchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead). Without
traffic: a pass with no faults, every pause as depicted (16 pauses, each road user within 0.2 m of its point), nothing
hit, nothing off the road, the closest scripted road user the cyclist passing the car pulled up (2.62 m). With traffic:
nothing of it in a junction in hand at any pause, nothing touching (the closest 0.59 m in pattern 4, a car waiting at a
busy junction on Haven Road as the car passed; 0.38 m in pattern 14, a car on Whitehall Road on the way out; 1.15 m with
Skip ahead), the longest stand 45 s (pattern 4, held at the bend from Maudlyn Road into Hythe Quay), and 6 skips with
Skip ahead.

The first runs and what they changed are in `HOW_WE_BUILT_IT.md` section 5.

## Open items

- The address on gov.uk's centre finder; where tests start and finish.
- Give way markings and the roundabouts' lane markings are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
