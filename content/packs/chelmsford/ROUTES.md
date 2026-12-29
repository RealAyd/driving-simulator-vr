# Chelmsford decision routes

Two "Decisions only" practice routes from the Chelmsford test centre at Unit 12, Cromar Way, CM1 2GL (car tests moved
there from Hanbury Road on 5 October 2026: DVSA notice published by the Motor Schools Association, 2 October 2026).
Built from OpenStreetMap data, November 2026. Practice routes, not confirmed test routes. How they were chosen and
built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** Cromar Way is a dead end off Waterhouse Lane, with traffic lights where it meets it, so both
routes leave and come back that way. The map has no gate for Unit 12 itself, so the drive starts on Cromar Way outside
units 12 to 13 and finishes back on Cromar Way short of them. *To confirm: the centre's own way in and out.*

## Route 1: south and Moulsham (scene `chelmsford-route-1`, 5.7 km)

Cromar Way, left on to Waterhouse Lane, Westway, the Britvic Roundabout, London Road, the Miami Roundabout, Moulsham
Street, right into St John's Road, Mildmay Road, Hamlet Road (pulling up and moving off), left down Moulsham Street, Southborough Road, New London
Road, Writtle Road, Westway, Waterhouse Lane, right into Cromar Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Cromar Way lights, turn left | Red light; a pedestrian still crossing the end of Cromar Way as it turns green | Mirrors, signal left, stop; on green, give way until they are across; left mirror, go |
| 2 | Writtle Road lights on Waterhouse Lane, ahead | Red as you approach | Interior mirror, slow down, stop; on green, look across the junction, go |
| 3 | Britvic Roundabout, first exit | A orange car coming round from the Widford arm | Mirrors, signal left; give way; look right again, go |
| 4 | Moulsham Street, right into St John's Road at the crossroads | A blue car coming down the one-way part of Moulsham Street | Mirrors, signal right, position; wait for it; look into St John's Road, go |
| 5 | Pull up on Hamlet Road, past Lady Lane | | Choose well past Lady Lane, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | A cyclist coming up Hamlet Road behind, turning into Upper Roman Road | Mirror and blind spot, wait; again, go |
| 7 | Hamlet Road, left on to Moulsham Street (one-way, from the right) | A grey car coming down Moulsham Street | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Moulsham Street zebra crossing at St John's Road | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |

Found on the map: Moulsham Street north of St John's Road is **one-way southbound**, so the loop goes up it only as
far as the crossroads and comes back down it from Hamlet Road. Hamlet Road has a STOP line at its Lady Lane end (not
on this route: the route enters Hamlet Road from Mildmay Road). St John's Road has cars parked along its far kerb every
25 m or so: no room for anyone to pass a car pulled up there, so the pull-up is on Hamlet Road.

## Route 2: north by Rainsford and Melbourne (scene `chelmsford-route-2`, 7.6 km)

Cromar Way, right on to Waterhouse Lane, Rainsford Lane, straight over the Parkway lights into Primrose Hill, left on
to Rainsford Road, Roxwell Road, right at the Chignal Road lights, right into Melbourne Avenue, the North Avenue
roundabout, North Avenue, right on to Kings Road, Swiss Avenue, Park Avenue, left on to Rainsford Road, Parkway,
Rainsford Lane, Waterhouse Lane, left into Cromar Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Cromar Way lights, turn right | Red light | Mirrors, signal right, stop; on green, look both ways along Waterhouse Lane, go |
| 2 | Primrose Hill, left on to Rainsford Road | Someone crossing the end of Primrose Hill; then a green car coming along Rainsford Road from the right | Mirrors, signal left, give way to the pedestrian; look right, give way; look right and left, go |
| 3 | Chignal Road lights, turn right | Green; a blue car coming the other way along Roxwell Road | Mirrors, signal right, position; wait in the junction; look into Chignal Road, go |
| 4 | Pull up on Melbourne Avenue, past Pines Road | A grey car behind | Choose past Pines Road, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The grey car coming past | Mirrors, wait; mirror and blind spot, go |
| 6 | Melbourne Avenue zebra crossing by Salerno Way | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 7 | North Avenue roundabout, second exit (ahead) | A orange car coming up North Avenue and round from the right | Interior mirror, no signal; give way; look right again, go |
| 8 | North Avenue, right on to Kings Road | A black car coming along Kings Road from the right | Mirrors, signal right; look right, give way; look right, left and right, go |

Found on the map: from Rainsford Lane, Rainsford Road westbound is reached by Primrose Hill (one-way), straight over
the Parkway lights; North Avenue is a one-way pair with small roundabouts.

## Open items

- The test centre's own way in and out (Unit 12 has no gate in the map).
- Signal phases, give way markings and the exact crossing positions are taken from the map, not surveyed.
- The app's centre list keeps the name "Chelmsford (Hanbury Road)", with Cromar Way's position and postcode since 28 December 2026.

## Routes 3 and 4 (built 12 December 2026)

Two more routes (the owner's decision, 11 December 2026), each a different drive from routes 1 and 2, built to
`../OWNER_REVIEW_STANDARD.md` and the bar for new routes (at least 80% on confirmed or likely roads, at least 4 of 8 at
known junctions). Route maps: `content/sources/pass2/chelmsford/chelmsford-route-3.png` and
`chelmsford-route-4.png`.

**Evidence.** routepov.com has 16 GPS traces of real tests from Cromar Way, all recorded on 7 December 2026, after the
move (7.2 to 10.8 miles). They were read from the 16 route pages and matched to the map here
(`content/sources/pass2/chelmsford-evidence.json`, source s1). Roads: Waterhouse Lane and Cromar Way 16 of 16, Parkway
14, Rainsford Lane 13, Odeon Roundabout 12, Writtle Road 10, Springfield Road 9, Kings Meadow Roundabout, High Bridge
Road, Westway, the Britvic Roundabout, London Road and the Army & Navy Roundabout 8. FSK Driving has no page for this
centre. YouTube: the search finds videos from after the move (BETMY, Dean @ KLS Driver Training); their pages could not be
read here (bot check), so only the roads in their titles are used (Cromar Way, Galleywood Road, the Army & Navy).

**Start and finish.** Every trace starts and finishes on Cromar Way at 51.728878, 0.45824, 10 m from where routes 1 and
2 start; routes 3 and 4 start there too.

## Route 3: Victoria Road and the Odeon Roundabout (scene `chelmsford-route-3`, 6.9 km)

North and east: right out of Cromar Way at the lights, Waterhouse Lane and Rainsford Lane north (pulling up and moving
off), Rainsford Road, Coval Lane, Parkway east to the Market Roundabout, Victoria Road South, Duke Street, right at the
mini-roundabout on to Victoria Road, east to the Springfield Road lights, Springfield Road, the Kings Meadow roundabout,
High Bridge Road, right (third exit) at the Odeon Roundabout on to Parkway, New London Road, Writtle Road, Waterhouse
Lane and right into Cromar Way.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Pedestrian crossing at the traffic lights | Waterhouse Lane, the signal crossing south of Beeches Road, northbound (51.732530, 0.456310) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 13 of 16 traces |
| 2 | Pulling up on the left | Rainsford Lane, between Andrews Place and the signal crossing (51.736178, 0.460562) | None close | Choose past Andrews Place, mirrors, signal; handbrake, neutral, cancel signal | 13 of 16 pass Andrews Place |
| 3 | Moving off | Rainsford Lane, from the kerb (same place) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 2 |
| 4 | Mini-roundabout, right turn | Duke Street at the Victoria Road mini-roundabout, on to Victoria Road (51.736018, 0.469409) | A yellow car coming down Victoria Road and round into Duke Street | Mirrors, signal right; look right, give way; look right again, go | 2 of 16; Victoria Road 2 |
| 5 | Pedestrian crossing at the traffic lights | Victoria Road, the signal crossing by Regina Road, eastbound (51.736511, 0.478886) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 1 of 16 |
| 6 | Roundabout, right turn (third exit) | High Bridge Road at the Odeon Roundabout, on to Parkway west (51.729771, 0.476483) | A black car from Parkway west round to Parkway east | Mirrors, signal right; look right, give way; look right again, go | 12 of 16 |
| 7 | Pedestrian crossing at the traffic lights | New London Road, the signal crossing by Queen Street, southbound (51.727916, 0.465838) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 4 of 16 |
| 8 | Pedestrian crossing at the traffic lights | Waterhouse Lane, the signal crossing by Forest Drive, northbound (51.729977, 0.453544) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 16 of 16 |

**The mix**: a roundabout (6), a mini-roundabout (4), traffic lights with a pedestrian crossing (1, 5, 7, 8) and the
pull-up and move-off pair (2, 3). **Not on this route: emerging and a right turn across oncoming traffic.** Every
junction where this loop turns or comes out is controlled by lights or a roundabout (the Cromar Way, Coval Lane,
Springfield Road, Writtle Road and Waterhouse Lane lights; the Market and Kings Meadow roundabouts), and a turn at red then
green has no template that keeps the owner's red-light rule; routes 1 and 2 have emerging and the right turns. The High
Bridge Road zebra is 35 m before the Odeon Roundabout, too close to score both; the roundabout is scored.

**Checker**: `node tools/centres/check_route.mjs chelmsford-3`: 6.9 km, 99% on confirmed or likely roads, 8 of 8 at known
junctions, spacing met. Meets the bar.

**Different from routes 1 and 2.** Route 2 also leaves by Rainsford Lane, but goes straight over the Parkway lights into
Primrose Hill; route 3 turns off on to Rainsford Road and takes Parkway east. Route 1 also comes back by New London Road
and Writtle Road, with no challenge on them; route 3 is scored at the Queen Street crossing on New London Road. Its own
roads: Coval Lane, Parkway east, Victoria Road South, Duke Street, Victoria Road, Springfield Road, High Bridge Road and
the Odeon Roundabout.

**Examiner sentences** (all already said on other routes): "Follow the road ahead, please." (1, 5, 7, 8), "Pull up on the
left at a convenient place, please.", "Move off when you're ready, please.", "At the mini-roundabout, turn right,
please.", "At the roundabout, turn right, the third exit, please."

**Drives**: `CENTRE=chelmsford ROUTES=chelmsford-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6
passed (12 December). Tuning from the runs: the line 1 m right out of the Victoria Road mini-roundabout (it passed 0.9 m
from the speed limit post on the corner), 0.8 m out from the Odeon Roundabout's island (in the right-hand lane it ran over
the chevron posts on the island's edge), and 0.8 m right on Parkway past Coval Lane (with traffic, the car closed to 0.2 m
on a cyclist at the kerb there).

## Route 4: Princes Road and the Britvic Roundabout (scene `chelmsford-route-4`, 7.9 km)

South and east: left out of Cromar Way at the lights, Waterhouse Lane south, left at the lights on to Writtle Road east
(pulling up and moving off), left at the lights on to New London Road, Parkway (round the Market Roundabout, as the traces
do), ahead (second exit) at the Odeon Roundabout, Parkway to the Army & Navy, Van Dieman's Road, Princes Road, ahead
(second exit) at the Princes Road roundabout, Princes Road west to the Miami Roundabout, London Road and the Widford
Viaduct, right (second exit) at the Britvic Roundabout on to Westway, Waterhouse Lane and right into Cromar Way.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Pulling up on the left | Writtle Road, between Crompton Street and Cherry Garden Lane (51.726091, 0.457753) | None close | Choose past Crompton Street, mirrors, signal; handbrake, neutral, cancel signal | Writtle Road 10 of 16; 7 pass Crompton Street |
| 2 | Moving off | Writtle Road, from the kerb (same place) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 1 |
| 3 | Pedestrian crossing at the traffic lights | New London Road, the signal crossing by Southborough Road, northbound (51.726641, 0.463400) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 4 of 16 |
| 4 | Roundabout, ahead (second exit; High Bridge Road is the first) | Parkway at the Odeon Roundabout, from the west, on along Parkway east (51.729760, 0.475797) | A grey car from Parkway east round to High Bridge Road | Interior mirror, no signal; look right, give way; look right again, go | 12 of 16 |
| 5 | Pedestrian crossing at the traffic lights | Van Dieman's Road, the signal crossing south of the Army & Navy, southbound (51.726183, 0.480900) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 4 of 16 |
| 6 | Roundabout, ahead (second exit) | Princes Road at the Princes Road roundabout, from the north-east (51.723692, 0.477887) | A white car from Fortinbras Way round to Waterson Vale | Interior mirror, no signal; look right, give way; look right again, go | 4 of 16 |
| 7 | Pedestrian crossing at the traffic lights | Princes Road, the signal crossing by Moulsham Drive, westbound (51.721455, 0.471501) | Red; a pedestrian crossing from the left | Interior mirror, slow down, stop; on green, look both ways, go | 4 of 16 |
| 8 | Roundabout, right turn (second exit) | London Road at the Britvic Roundabout, from the east, on to Westway (51.720830, 0.453123) | An orange car from Westway round to London Road south | Mirrors, signal right; look right, give way; look right again, go | 8 of 16 |

**The mix**: roundabouts (4, 6, 8), traffic lights with a pedestrian crossing (3, 5, 7) and the pull-up and move-off
pair (1, 2). **Not on this route: a mini-roundabout, emerging and a right turn across oncoming traffic.** As on route 3,
every junction where the loop turns or comes out is controlled by lights or a roundabout (the Army & Navy and the Miami
Roundabout have lights on their entries); route 3 has the mini-roundabout, routes 1 and 2 emerging and the right turns.

**Checker**: `node tools/centres/check_route.mjs chelmsford-4`: 7.9 km, 99% on confirmed or likely roads, 6 of 8 at known
junctions, spacing met. Meets the bar.

**Different from routes 1 to 3.** Route 1 goes out by Westway, the Britvic Roundabout, London Road and the Miami
Roundabout and comes back by Writtle Road; route 4 drives those the other way round, and is scored at the Britvic
Roundabout from London Road (route 1: from Westway, first exit) and on Writtle Road eastbound (route 1 has no challenge
there). Route 3 comes back down New London Road (scored at the Queen Street crossing); route 4 goes up it (scored at the
Southborough Road crossing). Route 3 takes the Odeon Roundabout from High Bridge Road; route 4 from Parkway west. Its own
roads: Parkway east of the Odeon Roundabout, the Army & Navy, Van Dieman's Road, Princes Road and the Princes Road
roundabout.

**Examiner sentences** (all already said on other routes): "Pull up on the left at a convenient place, please.", "Move
off when you're ready, please.", "Follow the road ahead, please." (3, 5, 7), "At the roundabout, turn left, the first exit,
please.", "At the roundabout, take the second exit, please.", "At the roundabout, turn right, the second exit, please."

**Drives**: `CENTRE=chelmsford ROUTES=chelmsford-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6
passed (12 December). Tuning from the runs: the orange car's path laid along the Britvic Roundabout's own roads (the
planner had sent it off along London Road and back, through the car's give way line); the line 1.6 m left round the small
roundabout at Parkinson Drive on Writtle Road (it cut over the corner of the island) and 1.8 m out from the Army & Navy's
island (in the right-hand lane it ran over the chevron posts on the island's edge).
