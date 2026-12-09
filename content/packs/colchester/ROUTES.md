# Colchester decision routes

Two "Decisions only" practice routes from the Colchester test centre on Grange Way, CO2 8HF (DVSA's centre data as
quoted on passrates.uk, updated May 2026, matched by two local schools' pages; gov.uk's centre finder gave back its
empty form from this machine: *to recheck on the gov.uk centre finder*). Two routes per centre (the owner's decision, 8
December 2026); together they carry the whole mix. Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/colchester-evidence.json`, December 2026. Practice routes, not confirmed test
routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre's building is in OpenStreetMap (way 352587533, tagged as a driving test centre) 53 m
north-east of the postcode's position, on an unnamed access road (way 32985947) off Grange Way. Both routes start on
that road, facing out, turn left on to Grange Way (Grange Way ends to the right), and finish back on it, turned in from
Grange Way. *To confirm: where tests start and finish.*

**Evidence.** The route lists (drivingtesttips.biz, routes 1 to 15; intensivelessons.co.uk and two DRIVE IN UK videos
repeat them) start and end at Grange Way. Two local schools' pages (Mutlows Driving School, Costello's Driving School)
are first-hand and confirm Grange Way, Whitehall Road, Old Heath Road, Military Road and the Whitehall Road and Old
Heath Road mini-roundabout, among others further away.

## Route 1: Old Heath Road and the Hythe (scene `colchester-route-1`, 4.9 km)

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

## Route 1: checker

`node tools/centres/check_route.mjs colchester-1`: passes (4.9 km, 74% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met, the full mix).

## Route 1: choices

- **Why this route.** The roads the lists and the schools name nearest the centre, south-west to the Hythe, carry the
  whole mix within 1.5 km: Old Heath Road has the zebra, a clear straight for the pull-up and the lights; the Hythe has
  a T-junction, a roundabout and a mini-roundabout, and Whitehall Road brings it back to Grange Way.
- **Left out.** The roads north of the town (St Andrew's Avenue, Ipswich Road, Greenstead Roundabout), 2 km or more
  away; the Mersea Road mini-roundabouts to the south (a possible second route).

## Route 1: found on the map

- **The test centre's way out** is an unnamed access road; the car turns left out of it on to Grange Way with Commerce
  Way just to the left.
- **Harsnett Road and Port Lane have cars parked** along them: the car passes them on its own side.
- **Crossings the scene draws as zebras** stand on Old Heath Road (between the pull-up and the lights) and on Whitehall
  Road on the way back: the map has them as uncontrolled crossings. *For the app: an unmarked crossing drawn as a
  zebra.* They are not challenges.

## Route 1: drives

`ROUTES=colchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead). Without
traffic: a pass with no faults, every pause as depicted (16 pauses, each road user within 0.2 m of its point), nothing
hit, nothing off the road, the closest scripted road user the cyclist passing the car pulled up (2.62 m). With traffic:
nothing of it in a junction in hand at any pause, nothing touching (the closest 0.59 m in pattern 4, a car waiting at a
busy junction on Haven Road as the car passed; 0.38 m in pattern 14, a car on Whitehall Road on the way out; 1.15 m with
Skip ahead), the longest stand 45 s (pattern 4, held at the bend from Maudlyn Road into Hythe Quay), and 6 skips with
Skip ahead.

The first runs and what they changed are in `HOW_WE_BUILT_IT.md` section 5.

## Route 2: Fingringhoe Road and Mersea Road (scene `colchester-route-2`, 8.3 km)

Out of the test centre left on to Grange Way, left on to Whitehall Road, left at the mini-roundabout on to Old Heath
Road, south over the Abbot's Road mini-roundabout and on along Fingringhoe Road (pulling up and moving off), right into
Weir Lane, right out of Weir Lane on to Blackheath, ahead at the Berechurch Hall Road mini-roundabout, north up Mersea
Road over the Queensland Drive mini-roundabout and the zebra crossing by Stansted Road, right at the Abbot's Road
mini-roundabout, Abbot's Road, left at the Old Heath Road mini-roundabout, right at the Whitehall Road mini-roundabout,
right into Grange Way and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Grange Way | A pedestrian walking along the Grange Way footway across the way out, from the left | Mirrors, signal left; give way (they are in view); look both ways, go |
| 2 | Whitehall Road mini-roundabout, left on to Old Heath Road | A green car coming down Old Heath Road, from the right, going on south | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Pull up on Fingringhoe Road, on the straight past the bend | A grey car behind | Choose the straight past the bend, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The grey car coming past at 40 mph | Mirrors, wait; mirror and blind spot, go |
| 5 | Fingringhoe Road, right into Weir Lane | A red car coming up Fingringhoe Road the other way, going ahead | Mirrors, signal right; wait; look into Weir Lane, go |
| 6 | Weir Lane, right on to Blackheath | A black car coming down Blackheath from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Mersea Road zebra crossing by Stansted Road | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 8 | Abbot's Road mini-roundabout, right into Abbot's Road | A white car coming along Abbot's Road, from the right, turning across towards the town | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: mini-roundabouts (2, 8), emerging left (1) and right (6), a right turn across oncoming traffic (5), a zebra
crossing (7), and the pull-up and move-off pair (3, 4). **No traffic lights or large roundabout on this route** (route 1
has the Old Heath Road lights and the Haven Road roundabout): the area south of the test centre has none, and the ones
north of it are route 1's. Leaving the test centre is the same turn as route 1 (the only way out: Grange Way ends to the
right), with a different hazard.

**Known junctions** (4 of 8): the test centre's way out (1), the Whitehall Road / Old Heath Road mini-roundabout (2,
confirmed; route 1 turns right there, route 2 left), the Mersea Road / Stansted Road mini-roundabout (7, the zebra is
just before it) and the Abbot's Road / Mersea Road mini-roundabout (8). Driven through: the Old Heath Road / Abbot's Road
mini-roundabout (twice), the Old Heath Road / Fingringhoe Road / Rowhedge Road junction, the Berechurch Hall Road and
Queensland Drive mini-roundabouts (all named).

**Overlap** (rule 3): 71% of 8.3 km on confirmed or likely roads (Fingringhoe Road 1.57 km, Mersea Road 1.26, Abbot's
Road 1.23, Old Heath Road 0.97, Grange Way 0.52, Whitehall Road 0.38). Not named: Weir Lane (1.47 km, the only road
between Fingringhoe Road and Mersea Road south of the Middlewick ranges) and Blackheath (0.70 km, Mersea Road's
continuation south of the Berechurch Hall Road mini-roundabout).

**The two routes together**: route 1 goes north and west (Old Heath Road to the lights, the Hythe), route 2 south
(Fingringhoe Road, Weir Lane, Mersea Road). They share Grange Way and the stretch of Whitehall Road every route needs to
leave and return, and both pass the Whitehall Road / Old Heath Road mini-roundabout (route 1 right, route 2 left).
16 different scenarios.

## Route 2: checker

`node tools/centres/check_route.mjs colchester-2`: passes (8.3 km, 71% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met; not in the mix: lights, roundabout, as above).

## Route 2: choices

- **Why this loop.** The evidence's roads south of the centre (Old Heath Road, Fingringhoe Road, Mersea Road, Abbot's
  Road and the Mersea Road mini-roundabouts) make a loop only by Weir Lane: Fingringhoe Road and Mersea Road are not
  joined further north (the Middlewick ranges lie between).
- **The right turn.** Weir Lane leaves Fingringhoe Road at a bend by a short link; the car turns right off the bend,
  across the northbound lane.
- **The pull-up.** Fingringhoe Road on the 40 mph straight after the bend: no side roads, no cars parked in the scene.
- **The zebra.** Mersea Road has two zebras between the Berechurch Hall Road and Stansted Road mini-roundabouts; the
  second, 30 m short of the Stansted Road mini-roundabout, is the challenge.

## Route 2: found on the map

- **The scene** is 2.4 km square round the loop's middle, south-west of the test centre (no map fixes needed).
- **Waypoints** off a road's line are not taken by the planner: each is placed on the road it means.
- **The grey car** passing the car at the kerb on Fingringhoe Road keeps to its lane and moves out to 0.7 m right of the
  middle of the road round the car, then back.

## Route 2: drives

`CENTRE=colchester ROUTES=colchester-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead). The first run passed all but traffic pattern 4: background cars were coming towards the car through the
Whitehall Road, Stansted Road and Abbot's Road mini-roundabouts when it paused. Each challenge's quiet circles were
extended up the roads they come along (Old Heath Road north, Mersea Road and Stansted Road beyond the zebra, Abbot's
Road east and Mersea Road north), then all 6 pass.

## Open items

- The address on gov.uk's centre finder; where tests start and finish.
- Give way markings and the roundabouts' lane markings are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
