# Belvedere decision routes

Four "Decisions only" practice routes from the Belvedere (London) test centre at 33 Woolwich Road, Belvedere DA17 5EE
(DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz, intensivelessons.co.uk and driveJohnson's;
gov.uk's centre finder could not be opened from this machine: *to recheck on the gov.uk centre finder*). Two routes per
centre (the owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/belvedere-london-evidence.json`, December 2026. Practice routes, not confirmed test
routes. How it was chosen and built, and why this is the Belvedere centre and not Erith: `HOW_WE_BUILT_IT.md`. The
format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre is on the one-way service road on the south side of Woolwich Road (the A206), named
Woolwich Road on the map (way 5180220, one-way west, one lane), entered from Albert Road (one-way north) and running out
on to the A206 about 130 m west. The route starts on the service road outside the centre, facing west, drives to its end
and turns left on to Woolwich Road, as the lists' "Slip Rd, end of road, left" and the instructor's tip (a one-way street
at the start) describe. It comes back down Nuxley Road and up Albert Road, turns left into the service road and finishes
on it about 45 m past the start: the route planner always runs a route on 80 m past its last junction. *To confirm:
where tests start and finish on the service road.*

**Evidence.** One route-list publisher (drivingtesttips.biz, routes 1 to 15, copied by intensivelessons.co.uk, so
counted once), whose lists start and end at the current site; one instructor's tip (driveJohnson's) on the one-way start;
one learner's account naming no roads. So the centre's way out is *confirmed* (two sources) and every road and other
junction is *likely*.

## Route 1: Knee Hill and Abbey Road (scene `belvedere-london-route-1`, 6.2 km)

Along the service road and left on to Woolwich Road, west over the zebra crossing by New Road, right at the Knee Hill
lights into Knee Hill and up the hill, ahead at the Knee Hill roundabout under the Harrow Manorway flyover, right into
Abbey Wood Road and along Abbey Road, pulling up and moving off between Carrill Way and Elstree Gardens, then Gilbert
Road, St Augustine's Road, Heron Hill, Upper Abbey Road and Abbey Crescent, right at its end on to Picardy Road, down
Picardy Road, ahead at the mini-roundabout into Nuxley Road, Albert Road and left into the service road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, along the service road and left on to Woolwich Road | An orange car coming along Woolwich Road from behind on the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Woolwich Road, the zebra crossing by New Road | A pedestrian stepping on from the car's side | Interior mirror, slow down, wait; check both ways, go |
| 3 | Woolwich Road at the Knee Hill lights, right into Knee Hill (traffic lights) | Green; a grey car coming down Bostall Hill opposite, straight over | Mirrors, signal right, position; wait in the junction; look into Knee Hill, go |
| 4 | Knee Hill roundabout, second exit, ahead on Knee Hill | A black car coming round from Harrow Manorway, from the right, off to McLeod Road | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Pull up on Abbey Road, between Carrill Way and Elstree Gardens | Carrill Way's mouth behind | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | A cyclist coming along Abbey Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 7 | Abbey Crescent, right on to Picardy Road | A blue car coming up Picardy Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Picardy Road at the mini-roundabout by Erith Road, second exit, ahead into Nuxley Road | A green car coming along the A206 from the right, ahead on to Erith Road | Interior mirror, no signal; look right, give way; look right again, go |

**The mix** (rule 4), all of it: traffic lights and a right turn across oncoming traffic (3), a large roundabout (4), a
mini-roundabout (8), emerging left (1) and right (7), a pedestrian crossing (2) and the pull-up and move-off pair (5,
6).

**Known junctions** (rule 3): the checker counts 4 of 8: the centre's way out (1; the checker matches it to the
Woolwich Road / Heron Hill / Albert Road mini-roundabout, the nearest known junction on its list, 60 m east; the way out
itself is the evidence's one confirmed junction), the Knee Hill lights (3), the Knee Hill roundabout (4) and the Picardy
Road / Erith Road / Nuxley Road mini-roundabout (8). Not used: the Woolwich Road mini-roundabout by Heron Hill, Bedonwell
Road, Brampton Road and Long Lane to the south, and Lower Road, Bronze Age Way and Eastern Way to the north, which a
second route could take.

**Overlap** (rule 3): 92% of 6.2 km on likely roads (Woolwich Road 1.56 km, Abbey Road 1.54, Knee Hill 0.94, Picardy
Road 0.54, Nuxley Road 0.38, Albert Road 0.29 (with the 25 m link named for it in `osm-patches.json`), St Augustine's Road 0.23, and Abbey Wood Road, Gilbert Road and Heron
Hill). Not named by any source: Upper Abbey Road (0.44 km) and Abbey Crescent.

**Not copied.** The lists use Knee Hill, Abbey Road, Heron Hill, Picardy Road and Nuxley Road in many orders; no list
runs this way round, and none uses Upper Abbey Road or Abbey Crescent. The start and the finish follow the lists because
the one-way roads round the centre allow nothing else.

## Route 1: checker

`node tools/centres/check_route.mjs belvedere-london-1`: passes (6.2 km, 92% on likely roads, 4 of 8 at known
junctions, spacing met, the whole mix).

## Route 1: choices

- **Why this route.** The way out is fixed by the one-way service road, and the lists' busiest roads are west of the
  centre: Woolwich Road to the Knee Hill lights (with a zebra on the way), Knee Hill and its roundabout. Abbey Road gives
  a long straight with nothing parked for the pull-up, the estate roads beyond it give an emerging right turn on to a
  main road (Picardy Road), and the Picardy Road mini-roundabout, the lists' "Erith Rd mini roundabout", brings the car
  back by Nuxley Road and Albert Road, the lists' way in.
- **The zebra on Woolwich Road.** No source names it; it is on the map (a zebra by New Road) and on every way west.
- **The roundabout's second exit.** Going ahead (no signal on the approach) rather than turning, so the route has a
  roundabout and a mini-roundabout both taken ahead, and turns left and right at the other junctions.
- **The pull-up.** Abbey Road has no cars parked and no street furniture at the kerb from Carrill Way to Elstree
  Gardens; the pull-up is 150 m past Carrill Way and 100 m short of Elstree Gardens. The car is shifted 0.5 m to the
  kerb, so the cyclist passes 2.7 m from the car's middle.
- **Left out.** The Woolwich Road mini-roundabout by Heron Hill and Albert Road (the lists' first junction on many routes;
  the route passes 60 m from it at the start and finish); Bostall Hill and Brampton Road; Lower Road, Bronze Age Way and
  Eastern Way.

## Route 2: Bedonwell Road and Brook Street (scene `belvedere-london-route-2`, 4.3 km)

Along the service road and left on to Woolwich Road, left into Westergate Road, left on to Bedonwell Road, Orchard
Avenue and Bedonwell Road to its roundabout, pulling up and moving off past Osborne Road on the way, Parsonage Manorway,
left on to Brook Street, left on to Erith Road, over the zebra, left at the Picardy Road mini-roundabout into Nuxley
Road, Albert Road and left into the service road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, along the service road and left on to Woolwich Road | A cyclist coming along Woolwich Road from behind on the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Westergate Road, left on to Bedonwell Road | A blue car coming down Bedonwell Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Pull up on Bedonwell Road, past Osborne Road | | Choose past Osborne Road, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming along Bedonwell Road behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Parsonage Manorway, left on to Brook Street | A grey car coming up Brook Street from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Brook Street, left on to Erith Road | A white car coming along Erith Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Erith Road at the Picardy Road mini-roundabout, left into Nuxley Road | A green car coming down Picardy Road, from the right, round into Nuxley Road | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Albert Road, left into the test centre's service road | A pedestrian walking along the footway across its mouth | Mirrors, signal left; give way; look into the road, turn |

**The mix**: a mini-roundabout (7), emerging left (1, 2, 5, 6), the pull-up and move-off pair (3, 4), and a pedestrian
at a side road's mouth (8). **Not on this route**: traffic lights, a roundabout, emerging right, a right turn across
oncoming traffic and a pedestrian crossing as challenges (route 1 has them all: the Knee Hill lights, the Knee Hill
roundabout, Abbey Crescent on to Picardy Road and the Woolwich Road zebra). The area decides it: the service road is
one-way west on to Woolwich Road and the only way back into it is up Albert Road from Nuxley Road, which is one-way
south from the Picardy Road mini-roundabout, so a route that leaves west and comes back by Erith Road goes round
clockwise, and every junction on the way is a left turn. There are no lights east or south of the centre within reach;
the Bedonwell Road roundabout (driven) is a ring of one-way pieces the scene builder does not read as a roundabout; and
the Erith Road zebra (driven) is 17 m short of the mini-roundabout, too close for a challenge of its own.

**Known junctions** (rule 3): 3 of 8: the centre's way out (1, at the Woolwich Road mini-roundabout as for route 1), the
Picardy Road mini-roundabout (7, from Erith Road where route 1 comes from Picardy Road) and the end of Albert Road at the
service road (8, by the same mini-roundabout).

**Overlap** (rule 3): 99% of 4.3 km on likely roads (Woolwich Road 0.80 km, Brook Street 0.70, Bedonwell Road 0.64,
Parsonage Manorway 0.57, Nuxley Road 0.38, Erith Road 0.29, Albert Road 0.29, Westergate Road); Orchard Avenue (0.39 km)
is counted by the checker under its "Orchard" match and is named in the lists.

**The two routes together**: they share the way out and the way back in (forced by the one-way roads) and Woolwich
Road for 250 m west of the centre; route 1 then goes north-west (Knee Hill, Abbey Road), route 2 south and east. 16
different scenarios; the first is at the same place on both (with a cyclist here, a car on route 1).

**Not copied.** The lists use Bedonwell Road, Brook Street and Erith Road in other orders; no list runs this way round.

## Route 2: checker

`node tools/centres/check_route.mjs belvedere-london-2`: passes.

```
belvedere-london-2 (Belvedere: Bedonwell Road and Brook Street): 4.3 km
  On confirmed or likely roads: 99%
  1. leave-test-centre            emerging-left              0 m  at Woolwich Road mini-roundabout
  2. westergate-emerge            emerging-left            882 m (+882)
  3. bedonwell-pull-up            pull-up                 1421 m (+539)
  4. bedonwell-move-off           move-off                1505 m (+84)
  5. brook-emerge                 emerging-left           2593 m (+1088)
  6. erith-emerge                 emerging-left           3243 m (+650)
  7. picardy-mini                 mini-roundabout         3547 m (+304)  at Picardy Road mini-roundabout
  8. centre-left                  mini-roundabout         4180 m (+633)  at Woolwich Road mini-roundabout
  At known junctions: 3 of 8
  Mix: not on this route: lights, roundabout, emerging-right, right-turn, crossing
```

(The checker types the last challenge "mini-roundabout" because it is within 35 m of the Woolwich Road
mini-roundabout; it is a left turn into a side road with a pedestrian at its mouth.)

## Route 3: Picardy Road and Lower Road (scene `belvedere-london-route-3`, 5.0 km)

North-east, where routes 1 and 2 go west and south: along the service road and left on to Woolwich Road, left into
Harold Avenue, Barnfield Road, Nuxley Road and Albert Road back to the Woolwich Road mini-roundabout, ahead into Heron
Hill, Lessness Park, Orchard Road and Kentish Road, left on to Picardy Road and up it, right on to Lower Road, through
the Picardy Manorway junction, right into Poplar Mount, Halt Robin Road west (pulling up and moving off), Upper Park
Road, right on to Erith Road, left at the Picardy Road mini-roundabout into Nuxley Road, Albert Road and left into the
service road. Route map: `content/sources/pass2/belvedere-london/belvedere-london-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, along the service road and left on to Woolwich Road (51.483879, 0.141522) | A white van coming along Woolwich Road from behind on the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Albert Road at the Woolwich Road mini-roundabout, second exit, ahead into Heron Hill (51.484057, 0.143264) | A red car coming along Woolwich Road from the right, through the mini-roundabout | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Kentish Road, left on to Picardy Road (51.487283, 0.149875) | A silver car coming up Picardy Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Picardy Road, right on to Lower Road (51.490903, 0.151736) | A blue car coming along Lower Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Lower Road, right into Poplar Mount (51.490319, 0.159237) | A green car coming along Lower Road towards the car | Mirrors, signal right; wait; look, go |
| 6 | Pull up on Halt Robin Road, east of Gideon Close (51.488852, 0.153434) | | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | A cyclist coming along Halt Robin Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 8 | Upper Park Road, right on to Erith Road (51.484498, 0.152976) | A black car coming along Erith Road from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix** (rule 4): a mini-roundabout (2), emerging left (1, 3) and right (4, 8), a right turn across oncoming traffic
(5) and the pull-up and move-off pair (6, 7). Not on route 3: traffic lights, a roundabout and a pedestrian crossing;
route 1 has all three.

**Known junctions** (rule 3): 2 of 8 by the checker: the centre's way out (1) and the Woolwich Road mini-roundabout by
Heron Hill (2), the lists' first junction on many routes, which routes 1 and 2 leave out. Met.

**Overlap** (rule 3): 65% of 5.0 km on likely roads (Albert Road 0.59 km, Lower Road 0.54, Nuxley Road 0.50, Picardy
Road 0.45, Erith Road 0.33, Harold Avenue 0.32, and Woolwich Road and Heron Hill). Not named by any source: Upper Park
Road (0.48 km), Halt Robin Road (0.33 km), Barnfield Road, Lessness Park, Orchard Road, Kentish Road and Poplar Mount.

**Different from routes 1 and 2** (the owner's rule on shared roads).
- **The way out** (1) is the only one, as on routes 1 and 2; the road user differs (a van, where they have a car and a
  cyclist).
- **Picardy Road**: route 1 comes on to it from Abbey Crescent and drives it south; route 3 comes on to it from Kentish
  Road (3) and drives it north to Lower Road.
- **Erith Road, the Picardy Road mini-roundabout, Nuxley Road and Albert Road** at the end: route 2 comes the same way
  (its challenges 7 and 8 are the mini-roundabout and the turn into the service road); route 3 drives them with no
  decision and turns on to Erith Road from Upper Park Road (8), where route 2 comes from Brook Street.
- **Albert Road and the Woolwich Road mini-roundabout**: route 3 alone goes ahead at the mini-roundabout (2), which
  neither other route uses.
- Everything else is route 3's alone: Harold Avenue, Barnfield Road, Heron Hill's south end, Lessness Park, Orchard Road,
  Kentish Road, Lower Road, Poplar Mount, Halt Robin Road and Upper Park Road.

## Route 3: checker

`node tools/centres/check_route.mjs belvedere-london-3`: 5.0 km, 65% on likely roads, 2 of 8 at known junctions,
spacing met; one note: no lights, roundabout or crossing (route 1 has them).

## Route 3: choices

- **Why this route.** North-east of the centre (Picardy Road north, Lower Road, Halt Robin Road) is the area routes 1
  and 2 leave alone; route 1's notes name Lower Road for another route.
- **The way round to the mini-roundabout.** The service road is one-way west, so the car can only reach the Woolwich Road
  mini-roundabout and Heron Hill by going round: Harold Avenue, Barnfield Road, Nuxley Road and Albert Road, the lists'
  way in. North of Woolwich Road west of the centre, Gloucester Road and Court Avenue lead nowhere useful.
- **The Picardy Manorway junction** (Lower Road's small one-way loop round Picardy Manorway's end) is driven through,
  not a challenge: Poplar Mount is 250 m beyond it, and the right turn there is the decision.
- **The pull-up** is on Halt Robin Road 21 m east of Gideon Close and 30 m past Gladeswood Road (opposite), short of the cars parked on the far side further
  east, which leave the cyclist no room to come out round the car (the first choice, 130 m further east, failed the
  parked-car check for that reason).
- **Lines moved** (shifts): 0.8 m right at the corner from Harold Avenue into Barnfield Road, and 0.6 m left on Albert
  Road just before the mini-roundabout (the line touched the pavement at both); 0.5 m to the kerb at the pull-up.

## Route 3: drives

`CENTRE=belvedere-london ROUTES=belvedere-london-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`:
6 of 6 passed (21 December, 337 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 4: King Harolds Way and Little Heath Road (scene `belvedere-london-route-4`, 5.2 km)

South, where route 2 goes south-east: along the service road and left on to Woolwich Road, round by Harold Avenue,
Barnfield Road, Nuxley Road and Albert Road (as route 3), left at the Woolwich Road mini-roundabout back along Woolwich
Road, left into Bedonwell Road's west end, Leckwith Avenue, left on to King Harolds Way and on along Bedonwell Road, right
into Lenham Road, Stapleton Road, Hythe Avenue and The Pantiles, left on to Little Heath Road, the first exit at the
Bedonwell Road roundabout, Bedonwell Road north (pulling up and moving off), round its small roundabout by Nuxley Road,
Nuxley Road, Albert Road and left into the service road. Route map:
`content/sources/pass2/belvedere-london/belvedere-london-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, along the service road and left on to Woolwich Road (51.483879, 0.141523) | A grey car coming along Woolwich Road from behind on the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Albert Road at the Woolwich Road mini-roundabout, left on to Woolwich Road (51.484058, 0.143266) | A yellow car coming along Woolwich Road from the right, ahead through the mini-roundabout | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Woolwich Road, left into Bedonwell Road (51.481489, 0.131955) | A pedestrian walking along the footway across its mouth | Mirrors, signal left; give way; look into the road, turn |
| 4 | Leckwith Avenue, left on to King Harolds Way (51.477447, 0.133908) | A blue car coming along King Harolds Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Bedonwell Road, right into Lenham Road (51.478597, 0.138235) | A green car coming along Bedonwell Road towards the car | Mirrors, signal right; wait; look, go |
| 6 | Little Heath Road at the Bedonwell Road roundabout, first exit, left on to Bedonwell Road (51.473499, 0.145066) | None close (the way is clear) | Mirrors, signal left; look right, go |
| 7 | Pull up on Bedonwell Road, south of Hythe Avenue (51.476199, 0.144907) | | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 8 | Move off | A cyclist coming along Bedonwell Road from behind, past the car | Mirror and blind spot, wait; again, go |

**The mix** (rule 4): a roundabout (6), a mini-roundabout (2), emerging left (1, 4), turning left into a side road with a
pedestrian (3), a right turn across oncoming traffic (5) and the pull-up and move-off pair (7, 8). Not on route 4:
traffic lights, emerging right and a pedestrian crossing; route 1 has them.

**Known junctions** (rule 3): 2 of 8 by the checker: the centre's way out (1) and the Woolwich Road mini-roundabout (2).
No junction the evidence names lies south of Woolwich Road, so the route reaches the mini-roundabout by the loop route 3
uses (the only way to it from the one-way service road) and turns left there, where route 3 goes ahead. Met.

**Overlap** (rule 3): 87% of 5.2 km on likely roads (Woolwich Road 1.11 km, Bedonwell Road 1.03, Albert Road 0.56,
Nuxley Road 0.40, Harold Avenue 0.32, Leckwith Avenue 0.31, Lenham Road 0.28, Little Heath Road 0.27, The Pantiles,
Hythe Avenue and King Harolds Way). Not named by any source: Barnfield Road and Stapleton Road.

**Different from routes 1 to 3** (the owner's rule on shared roads).
- **The way out and the loop to the mini-roundabout** (Harold Avenue, Barnfield Road, Nuxley Road, Albert Road): forced by
  the one-way service road, shared with route 3. The decisions differ: route 3 goes ahead at the mini-roundabout into
  Heron Hill; route 4 turns left on to Woolwich Road (2).
- **Woolwich Road west of the centre**: routes 1 and 2 drive it too; route 1 has the zebra and the Knee Hill lights
  further west, route 2 turns into Westergate Road; route 4 turns into Bedonwell Road's west end (3), 100 m further on.
- **Bedonwell Road**: route 2 comes on to its main stretch from Orchard Avenue, just east of Lenham Road, and drives it
  to the roundabout by Nuxley Road; route 4 drives the 175 m before that, from King Harolds Way, turns off into Lenham
  Road (5), and later comes up Bedonwell Road's southern half from Little Heath Road, which route 2 never reaches.
- **Nuxley Road and Albert Road** at the end: as routes 1 to 3, the only way back to the service road.
- Everything else is route 4's alone: Leckwith Avenue, King Harolds Way, Lenham Road, Stapleton Road, Hythe Avenue, The
  Pantiles, Little Heath Road and the Little Heath Road roundabout.

## Route 4: checker

`node tools/centres/check_route.mjs belvedere-london-4`: 5.2 km, 87% on likely roads, 2 of 8 at known junctions,
spacing met; one note: no lights, emerging right or crossing (route 1 has them).

## Route 4: choices

- **Why this route.** The lists name many roads south of Woolwich Road (King Harolds Way, Lenham Road, Hythe Avenue,
  Little Heath Road, Bedonwell Road) that routes 1 and 2 do not drive.
- **The Little Heath Road roundabout** is clear (no scripted car): with traffic about, a car scripted round it could not
  be timed to the car's arrival.
- **The small roundabout by Nuxley Road** (Bedonwell Road's one-way loop at Nuxley Road) is driven, not a challenge: the
  pull-up and move-off come just before it.
- **The pull-up** is on Bedonwell Road 80 m south of Hythe Avenue, 0.5 m in to the kerb.
- **Lines moved** (shifts): as route 3 at the corner into Barnfield Road (0.8 m right) and on Albert Road before the
  mini-roundabout (0.6 m left); 0.6 m left at the Little Heath Road roundabout's entry (the splitter island's bollard)
  and round the small roundabout by Nuxley Road (its island's kerb).

## Route 4: drives

`CENTRE=belvedere-london ROUTES=belvedere-london-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`:
6 of 6 passed (21 December, 358 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Found on the map

- **The centre's road is the Woolwich Road service road** (way 5180220), one-way west with one lane, entered from Albert
  Road (way 26630556, one-way north). It joins the A206 at a shallow angle, so traffic on Woolwich Road comes from behind
  the car on the right at the end of it.
- **Harrow Manorway crosses Knee Hill on a flyover** at the roundabout's north side: Abbey Wood Road is reached from
  Knee Hill, not from Harrow Manorway.
- **The A206 has no way into the Picardy Road mini-roundabout in the scene's road network**: planning from the A206's
  west arm into the mini-roundabout (east on to Erith Road, or into Nuxley Road) finds no path, though the map shows the
  A206 meeting it. The car comes in from Picardy Road, which plans; the green car's path across the mini-roundabout was
  built by hand (`HOW_WE_BUILT_IT.md` section 4).
- **Woolwich Road at the Knee Hill lights is mapped as two one-way carriageways** side by side; the scene left a strip
  of pavement 0.25 m wide between them, across the right turn into Knee Hill. The westbound carriageway's nodes are
  moved 0.6 m north in `osm-patches.json` so the two meet.
- **Nuxley Road splits round a triangle at Albert Road.** The arm the planner took was a near U-turn round its tip on two
  3 m one-way lanes, which the car could not follow without crossing the tip's pavement. The other arm, a short one-way
  link straight into Albert Road, has no name on the map, so the planner would not turn into it: it is named Albert
  Road in `osm-patches.json`, and the route uses it.
- **The tight corners** off the Knee Hill roundabout (a sharp exit past a splitter island's bollard) and from Knee Hill
  into Abbey Wood Road (street name posts on the inside corner) needed the line moved (`shifts`: 0.3 m right and up to
  2 m left).
- **Victoria Street is a dead end** at its west end on the map, so it could not be used for the way back.

## Drives

`CENTRE=belvedere-london ROUTES=belvedere-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts
--testTimeout=600000`: 5 of 6 pass (the way clear of parked cars, and the drives without traffic, with traffic patterns
4 and 14, and with Skip ahead), 15 minutes. Without traffic: a pass with no faults, every pause as depicted, each road
user at its point, nothing hit, nothing off the road, no red light run, the closest scripted road user 2.73 m (the
cyclist).

The sixth, the authoring check, fails on the move-off's clear stage ("mirror-right, blind-spot-right, go": a minor
"No signal to move off"). Every route with a move-off fails it the same way on this branch (Sidcup's does): the shared
rule that moving off is always signalled (`src/decision/turnButtons.ts`) marks the signal across the challenge, while
the check assesses each stage alone. A shared fix, not one for this route.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): a strip of pavement between Woolwich Road's two mapped carriageways
at the Knee Hill lights, the street name posts at the corner into Abbey Wood Road, the sharp way off the Knee Hill
roundabout, the triangle where Nuxley Road splits at Albert Road, and a background car coming round the mini-roundabout
from Erith Road with traffic. Tested on the engine at commit 0c72c2b.

Route 2: `ROUTES=belvedere-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), first time.

## Open items

- The address on gov.uk's centre finder; where tests start and finish on the service road.
- A first-hand source naming roads.
- Whether the A206 really cannot enter the Picardy Road mini-roundabout in the planner (an engine or map question; the
  route does not need it).
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
- Route 2: whether tests use Bedonwell Road, Brook Street and Erith Road this way round; and the owner's view on a
  route whose junctions are all left turns (the one-way roads round the centre make it so).
