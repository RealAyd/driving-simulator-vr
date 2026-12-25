# Pembroke Dock decision routes

Two "Decisions only" practice routes from the Pembroke Dock test centre, The Captain Superintendent's Building, Royal
Dockyard, SA72 6TD (Driving Test Tips centre page; DVSA data shows the centre testing in 2025-26; gov.uk not reachable
from the build machine, *to recheck*). Two routes per centre (the owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`);
together they carry the whole mix. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/pembroke-dock-evidence.json`, November 2026. Practice routes, not confirmed test routes. How they
were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`. In Wales: road signs and markings as in
England for this app.

**Start and finish.** The SA72 6TD point is on Admiralty Way inside the old Royal Dockyard, 90 m north of the Admiralty
Way mini-roundabout. Both routes start on Admiralty Way there, facing the mini-roundabout, and come back up Admiralty
Way, finishing about 60 m north of where they started. *To confirm: the centre's building and where tests start and finish
within the dockyard.*

**Evidence.** Every road and junction in the evidence file is *likely* (one author; the second site copies it). The
lists' routes all start and finish on Pier Road, 0.9 km east, so they probably describe an earlier site: how the route
leaves and returns rests on the map.

## Route 1: Bush Street and London Road (scene `pembroke-dock-route-1`, 4.9 km)

Down Admiralty Way, ahead at the mini-roundabout into Melville Terrace, Melville Street, left at the Market Street
mini-roundabout, right out of Market Street, Albion Square, Albion Road, ahead at the Laws Street mini-roundabout along
Bush Street (pulling up and moving off), left on to Ferry Lane, left at the London Road lights over the crossing, London
Road through the Waterloo roundabout, first exit at the Pier Road roundabout into Water Street, right at the Dimond
Street crossroads, Dimond Street, Queen Street, left out on to Commercial Row, Market Place, Meyrick Owen Way, right at
the mini-roundabout and up Admiralty Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Admiralty Way mini-roundabout, ahead into Melville Terrace | A red car coming along Whites Farm Way from the right, going straight over | Interior mirror, no signal; look right, give way; look right again, go |
| 2 | Emerging right out of Market Street | A orange car coming along Market Place from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pull up on Bush Street, on the straight before St Peter's Road | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, then left into St John's Road | Mirror and blind spot, wait; again, go |
| 5 | Ferry Lane at the London Road lights, left over the crossing | Green; a pedestrian still on the crossing in front, in the car's lane | Mirrors, signal left; look along the crossing, give way; look again, go |
| 6 | Pier Road roundabout, first exit into Water Street | A black car coming round from Pier Road, from the right, to Water Street | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Dimond Street crossroads, right turn into Dimond Street | A brown car coming up Laws Street opposite, going straight over | Mirrors, signal right, position; wait; look into Dimond Street, go |
| 8 | Emerging left out of Queen Street on to Commercial Row | A blue car coming down Commercial Row from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix** (rule 4), all on this route: traffic lights (5), a large roundabout (6) and a mini-roundabout (1), emerging
right (2) and left (8), a right turn across oncoming traffic (7), a pedestrian crossing (5, the signal crossing at the
mouth of Ferry Lane at the lights), and the pull-up and move-off pair (3, 4). The Pier Road roundabout is small (about
35 m across) but a full roundabout with four arms; the Waterloo roundabout, larger, is 150 m from the London Road lights,
too close for both to be challenges, and is driven through.

**Known junctions** (6 of 8, by the checker): the Admiralty Way mini-roundabout (1), the Market Street end of the road
(2; the checker matches it to the Market Street mini-roundabout just before), the London Road / Ferry Lane lights (5),
the Pier Road roundabout (6), the Water Street / Dimond Street crossroads (7) and the Queen Street end of the road at
Commercial Row (8).

**Overlap** (rule 3): 81% of 4.9 km on likely roads (Bush Street 1.03 km, London Road 0.81, Ferry Lane 0.37, Queen Street
0.37, Water Street 0.26, Admiralty Way 0.25, and Melville Street, Market Street, Albion Square, Dimond Street, Commercial
Row). Not named: Albion Road (0.42 km), Meyrick Owen Way (0.27 km, probably newer than the lists), Market Place and the
roundabouts' rings.

## Route 1: checker

`node tools/centres/check_route.mjs pembroke-dock-1`: passes (4.9 km, 81% on likely roads, 6 of 8 at known junctions,
spacing met, nothing missing from the mix).

## Route 1: choices

- **Why this way round.** Bush Street can be entered from Ferry Lane only northbound (the right turn in from Ferry Lane
  southbound doubles back past the planner's sharpest turn), so the loop runs Bush Street, Ferry Lane, London Road west.
  That makes the London Road lights a left turn: the lights carry the crossing, and the right turn across oncoming
  traffic is at the Dimond Street crossroads (a turn the lists make too).
- **Left out.** Pembroke town (Main Street, Northgate Street, the Bush Hill lights; 2.5 to 4 km away: a route there runs
  past 7 km); the Pembroke Ferry roundabouts and the Cleddau Bridge approach (A477 trunk road); the London Road and
  Western Way pelicans (driven through).

## Route 1: found on the map

Fixes in `osm-patches.json`:

- **The Pier Road roundabout** has a small structure mapped on its island, so it was not found as a roundabout (a loop of
  one-way roads the planner would not drive): the building tag dropped.
- **The Waterloo roundabout's London Road entry from the east** is a short unnamed piece (32 m), which the planner will
  not turn on to: named London Road.
- **Water Street at the Pier Road roundabout** began with a 9.6 m piece the lane path could not use: the car's line cut
  the corner on to the pavement. One node moved 8.5 m south along the road.

## Route 1: drives

Without traffic (before the Melville Street corner `shift`): passed, no faults, 17 pauses as depicted, nothing hit, no red light run, closest scripted road user the cyclist at 3.14 m; the car's side touched the pavement at the Melville Terrace corner, since kept 1 m right (`HOW_WE_BUILT_IT.md` section 5). The drives with traffic (patterns 4 and 14) and with Skip ahead are
run by the main session (`ROUTES=pembroke-dock-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`).

## Route 2: Llanion and Waterloo Road (scene `pembroke-dock-route-2`, 5.3 km)

Down Admiralty Way, left at the mini-roundabout into Meyrick Owen Way, Market Place, Commercial Row and Western Way over
its signal crossing, ahead at the Pier Road roundabout, Tremeyrick Street, right at the Tremeyrick Street
mini-roundabout on to Essex Road, right (third exit) at the Pembroke Ferry roundabout on to Waterloo Road (pulling up and
moving off), through the Waterloo roundabout on to London Road over its signal crossing, and back by the Pier Road
roundabout, Western Way, Commercial Row, Market Place and Meyrick Owen Way, right at the mini-roundabout and up Admiralty
Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Admiralty Way mini-roundabout, left into Meyrick Owen Way | A red car coming along Whites Farm Way from the right, turning right into Melville Terrace | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Western Way signal crossing | Red; a pedestrian crossing from the left | Interior mirror, then slow down and stop; on green, look both ways, go |
| 3 | Tremeyrick Street mini-roundabout, right on to Essex Road | A green car coming down Essex Road from the right, into Tremeyrick Street | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Pembroke Ferry roundabout, right (third exit) on to Waterloo Road | A black car coming round from Waterloo Road, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Pull up on Waterloo Road, on the straight, 25 m short of Shropshire Road | A grey car behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The grey car coming past | Mirrors, wait; mirror and blind spot, go |
| 7 | London Road signal crossing, past the Waterloo roundabout | Red; a pedestrian crossing from the left | Interior mirror, then slow down and stop; on green, look both ways, go |
| 8 | Admiralty Way mini-roundabout from Meyrick Owen Way, right into Admiralty Way | A blue car coming down Admiralty Way from the right, going on into Melville Terrace | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: traffic lights at two pedestrian crossings (2, 7), a large roundabout (4) and two mini-roundabouts (1, 3,
8), and the pull-up and move-off pair (5, 6). **No emerging left or right, and no right turn across oncoming traffic, on
this route**: route 1 has all three (Market Street, Queen Street, the Dimond Street crossroads). Route 2 keeps to the
through roads east of the town centre, where the side roads it could use are route 1's.

**Known junctions** (5 of 8, by the checker): the Admiralty Way mini-roundabout (1, 8), the Tremeyrick Street
mini-roundabout (3) and the Pembroke Ferry roundabout (4). The checker also counts the Western Way crossing (2) at the
Pier Road roundabout, since the challenge runs on through it (below); the crossing itself is 240 m short of it. The London
Road crossing (7) is on a road the evidence names but is not a junction.

**Overlap** (rule 3): 80% of 5.3 km on likely roads (Western Way 1.28 km, Waterloo Road 0.73, London Road 0.68, Essex
Road 0.57, Commercial Row 0.54, Meyrick Owen Way 0.54, Admiralty Way 0.25, Tremeyrick Street 0.23). Not named: Market
Place and the roundabouts' rings.

**The two routes together**: route 1 goes through the town (Bush Street, Ferry Lane, Water Street, Dimond Street),
route 2 round it to the east (Western Way, Essex Road, Waterloo Road). They share the Admiralty Way mini-roundabout (ahead
on route 1, left and right on route 2), Commercial Row, Market Place and the Pier Road roundabout (a challenge only on
route 1). 16 different scenarios.

## Route 2: checker

`node tools/centres/check_route.mjs pembroke-dock-2`: passes (5.3 km, 80% on likely roads, 5 of 8 at known junctions,
spacing met, the closest pair 306 m); not in the mix: emerging left and right and the right turn, as above.

## Route 2: choices

- **Why this loop.** Route 1 left out the two pelicans (Western Way, London Road) and the Pembroke Ferry roundabout;
  Western Way, Essex Road and Waterloo Road join them in one loop that starts and ends as route 1 does.
- **The Pembroke Ferry roundabout** is the town end of the A477 roundabouts; the route turns on to Waterloo Road there and
  does not go on to the Cleddau Bridge approach.
- **The pull-up.** Waterloo Road on the straight, 300 m past the roundabout, no side roads and no cars parked along it in
  the scene. Waterloo Road is driven once, so the stop is moved in to the kerb (a `shift`): the runner snaps a stop to the
  nearest point on the whole path, so no stop on this route is moved on a road the route drives both ways (Western Way,
  Commercial Row, Market Place and Meyrick Owen Way are driven both ways; their stops are the crossing's line and the
  mini-roundabout's, left unshifted).
- **Kept quiet past the Western Way crossing.** The Western Way crossing challenge runs on through the Pier Road
  roundabout and the left turn from London Road into Tremeyrick Street, 14 m past the roundabout, with background traffic
  kept out of both: with traffic coming through that junction there was no room for the car to turn in, and it stood
  there for good.
- **Driven through.** The Pier Road roundabout both ways (route 1's challenge) and the Waterloo roundabout (150 m from
  the London Road crossing).

## Route 2: found on the map

- **The scene** is 1.9 km square round the loop, from the same download and map fixes as route 1; no new fixes.
- **The line** is kept in from the splitter islands' bollards into and out of the Pier Road roundabout from Western Way,
  and out of the Pembroke Ferry roundabout on to Waterloo Road, and wide of the kerb's corner from Market Place into
  Commercial Row (`shift`s).
- **The line coming back into the Pier Road roundabout** from London Road is taken 0.6 m wider before the left kink at
  the entry: the car cut it on to the pavement.
- **The red car** comes along Whites Farm Way from just past the cars parked in its lane, 50 m from the mini-roundabout.
- **The green car** turning out of the Tremeyrick Street mini-roundabout past the car waiting at its line is kept 0.5 m
  out from it (2.17 m away before, under the 2.2 m the drive test allows).
- **The grey car** passing the car at the kerb on Waterloo Road keeps to its lane and moves out round the car, then back.

## Route 2: drives

`CENTRE=pembroke-dock ROUTES=pembroke-dock-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead). Earlier runs failed: the red car's path ran through cars parked on Whites Farm Way; the Western Way
crossing's end point snapped to the way back, so the next challenge was never in hand and the green car came and went
before the car reached the Tremeyrick Street line; in traffic the car stood for good at the turn into Tremeyrick Street;
the green car passed 2.17 m from the car at its line; and the car's centre crossed the pavement coming back into the
Pier Road roundabout. Each is fixed as above.

## Route 3: Pennar and Military Road (scene `pembroke-dock-route-3`, 4.2 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Down Admiralty Way, straight ahead at the mini-roundabout and at the
Melville Street crossroads, left at the end of Melville Terrace on to Victoria Road, Bellevue Terrace and Treowen Road,
right into Military Road (pulling up and moving off), left at the Links Drive mini-roundabout into Stranraer Lane, round
by Stranraer Road and Stranraer Avenue, straight ahead at the mini-roundabout, left out of Military Road on to Treowen
Road, back up Bellevue Terrace and Victoria Road, right into Pembroke Street, left at the Pembroke Street
mini-roundabout into Melville Street, right at the crossroads into Melville Terrace and straight ahead at the Admiralty
Way mini-roundabout. Departure 51.694603, -4.952243 (as routes 1 and 2); return 51.695032, -4.952109, on Admiralty Way
50 m north of it.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: Melville Terrace, left at its end on to Victoria Road | 51.691551, -4.953422 | An orange car coming along Victoria Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Treowen Road, right into Military Road | 51.685266, -4.948834 | A black car coming up Ferry Road towards the car | Mirrors, signal, position; wait; look into Military Road, go |
| 3 | Pull up on Military Road, between Phillips Lane and Davies Lane | 51.685742, -4.953983 | The side roads either side | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | 51.685742, -4.953983 | A cyclist coming along Military Road from behind | Mirror and blind spot, wait; again, go |
| 5 | Links Drive mini-roundabout, straight ahead along Military Road | 51.685954, -4.956006 | A green car coming up Stranraer Lane from the right, over into Links Drive | Interior mirror, no signal; look right, give way; look right again, go |
| 6 | Military Road, left at its end on to Treowen Road | 51.685198, -4.949114 | A pedestrian crossing Treowen Road where the car turns in | Mirrors, signal left; wait; look right and left, left mirror, go |
| 7 | Pembroke Street mini-roundabout, left into Melville Street | 51.691894, -4.948662 | A white car coming down Pembroke Street, going round into Melville Street | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Admiralty Way mini-roundabout from Melville Terrace, straight ahead | 51.693711, -4.952652 | A blue car coming along Meyrick Owen Way from the right, over into Whites Farm Way | Interior mirror, no signal; look right, give way; look right again, go |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning in, wait for the person crossing the road the car turns into (6).

New examiner sentences: "When you're ready, drive on, go straight ahead at the mini-roundabout and at the crossroads,
then turn left at the end of the road, please." and "At the mini-roundabout, go straight ahead, please." (voice clips:
`node tools/voice/make_voice.mjs`).

**Different from routes 1 and 2**: west and south, into Pennar (Victoria Road, Treowen Road, Military Road, Stranraer
Lane, Stranraer Road, Stranraer Avenue, Ferry Road's end), which neither drives. Shared: the start; Melville Terrace,
driven south past Melville Street where route 1 turns left into it, and back north at the end; Melville Street, driven
west here and east by route 1; the Admiralty Way mini-roundabout, met from Melville Terrace (route 1 goes ahead from
Admiralty Way, route 2 turns right from Meyrick Owen Way). Military Road, Treowen Road, Bellevue Terrace and Victoria Road
are driven both ways, with different decisions each way (a right turn and a pull-up going out; a mini-roundabout and an
emerging left turn coming back). **The mix**: three mini-roundabouts (5, 7, 8),
emerging left twice (1, 6), a right turn across oncoming traffic (2), the pull-up and move-off (3, 4). No lights, no
roundabout, no pedestrian crossing and no emerging right in Pennar: routes 1 and 2 have all four.

**Known junctions** (2 of 8, by the checker): the Pembroke Street mini-roundabout (7) and the Admiralty Way
mini-roundabout (8). **Overlap**: 91% of 4.2 km on likely roads (Military Road 1.04 km, Treowen Road 0.78, Victoria Road
0.52, Melville Terrace 0.38, Bellevue Terrace 0.36, Melville Street 0.31, Admiralty Way 0.24, Pembroke Street 0.15).
Not named in the lists: Stranraer Lane, Stranraer Road, Stranraer Avenue and Links Drive. Map:
`content/sources/pass2/pembroke-dock/pembroke-dock-route-3.png`. Evidence: the sources above; routepov, fskdriving and
YouTube not searched again this pass.

## Route 3: checker

`node tools/centres/check_route.mjs pembroke-dock-3`: passes (4.2 km, 91% on likely roads, 2 of 8 at known junctions,
spacing met); not in the mix: lights, roundabout, emerging right and crossing, as above.

## Route 3: choices

- **Why this loop.** Routes 1 and 2 keep to the town and the A4139 east of it; Pennar, south-west, is on the route
  lists (Treowen Road, Military Road, Ferry Road, Victoria Road) and neither drives it.
- **Military Road east of the Links Drive mini-roundabout** is unnamed on the map; its continuation west of the
  mini-roundabout is Military Road. Named so in `osm-patches.json`, *to confirm on the street plates*.
- **Stranraer Road** is one-way westward between Stranraer Lane and Gay's Lane, so the way round is Stranraer Lane,
  Stranraer Road west and Stranraer Avenue, back on to Military Road at the mini-roundabout from the west. Stranraer
  Avenue meets an unnamed service road 12 m before Military Road: the right turn out is driven, not a challenge.
- **Spacing.** Military Road is 480 m between Treowen Road and the mini-roundabout: too short for a challenge at each
  end and the pull-up between (300 m apart), so the mini-roundabout is a challenge only coming back, and the left turn
  into Stranraer Lane is driven.
- **Driven, not challenges.** The Admiralty Way mini-roundabout and the Melville Street crossroads on the way out (the
  first two things the car comes to), the Bufferland Terrace junction both ways, the turn from Victoria Road into
  Pembroke Street, the Market Street mini-roundabout and the right turn into Melville Terrace coming back.

## Route 3: found on the map

- **The scene** is 1.7 km square round the loop, from a fresh download with the centre's fixes (`HOW_WE_BUILT_IT.md`).
- **The line** is kept off the near corner turning left out of Military Road on to Treowen Road (a `shift`: it touched
  the pavement), and pulled in to the kerb on Military Road for the pull-up.
- **In traffic** the car stood for good at the corner from Stranraer Road into Stranraer Avenue, and traffic crept past
  it waiting to turn from Victoria Road into Pembroke Street: the Stranraer loop is kept quiet from the move-off to the
  mini-roundabout, and the Pembroke Street turn with the mini-roundabout after it.

## Route 3: drives

`ROUTES=pembroke-dock-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules,
the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead).
Earlier runs failed: the car's line touched the pavement turning left out of Military Road; in traffic the car stood
for good at the corner into Stranraer Avenue; and with Skip ahead traffic crept past the car waiting to turn into
Pembroke Street, 0.23 m away. Each is fixed as above.

## Route 4: High Street and Pembroke Road (scene `pembroke-dock-route-4`, 6.4 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Down Admiralty Way, straight ahead at the mini-roundabout, left at
the Melville Street crossroads, along Melville Street over the Market Street mini-roundabout and right at the Pembroke
Street mini-roundabout, Pembroke Street, Victoria Road and Bellevue Terrace, left into Bufferland Terrace and along High
Street (pulling up and moving off), Pembroke Road over its signal crossing, left at the Bush Hill lights on to Ferry Lane
over the crossing, left into Bush Street, the length of Bush Street west, right at the Laws Street mini-roundabout,
Laws Street over its zebra and the Dimond Street crossroads into Water Street, the first exit at the Pier Road
roundabout on to Western Way, and home by Commercial Row, Market Place and Meyrick Owen Way, right at the
mini-roundabout into Admiralty Way. Departure 51.694603, -4.952243 (as routes 1 to 3); return 51.695064, -4.952094, on Admiralty
Way 60 m north of it.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: Melville Terrace at the crossroads, left into Melville Street | 51.692787, -4.952987 | A red car coming along Fort Road from the right, over into Melville Street | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on High Street, between High Street Close and Britannia Road | 51.688119, -4.943144 | The side roads either side | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | 51.688119, -4.943144 | A grey car coming along High Street from behind | Mirror and blind spot, wait; again, go |
| 4 | Pembroke Road signal crossing | 51.687062, -4.927391 | Red; a pedestrian crossing from the left | Interior mirror, then slow down and stop; on green, look both ways, go |
| 5 | Pembroke Road at the Bush Hill lights, left on to Ferry Lane over the crossing | 51.686175, -4.922009 | Green; a pedestrian still on the crossing over the left-turn lane | Mirrors, signal left; look along the crossing, give way; look again, go |
| 6 | Ferry Lane, left into Bush Street | 51.690326, -4.925344 | A pedestrian crossing the end of Bush Street | Mirrors, signal left; look into Bush Street, give way; look again, go |
| 7 | Laws Street mini-roundabout from Bush Street, right into Laws Street | 51.691650, -4.940232 | A blue car coming down Laws Street from the right, straight over | Mirrors, signal right; look right, give way; look both ways, go |
| 8 | Pier Road roundabout from Water Street, first exit on to Western Way | 51.695924, -4.939274 | A black car coming round from London Road, on the right | Mirrors, signal left; look right, give way; look both ways, go |

New examiner sentences: "When you're ready, drive on, go straight ahead at the mini-roundabout, then turn left at the
crossroads, please." (voice clip: `node tools/voice/make_voice.mjs`); the rest are in use on other routes.

**Different from routes 1 to 3**: south-east, on High Street and Pembroke Road to the Bush Hill lights, which none drives,
with the Pembroke Road crossing, the Bush Hill lights (from the route lists' Pembroke Road) and the left turn into Bush
Street, where people cross its end. Shared: the way out to Melville Terrace (routes 1 and 3); Melville Street east (route
1, which turns left at the Market Street mini-roundabout where route 4 goes on); Pembroke Street, Victoria Road and
Bellevue Terrace (route 3, which goes on into Treowen Road where route 4 turns left); Bush Street, driven west here and
east by route 1; the Laws Street mini-roundabout (route 1 goes straight over from Albion Road); Water Street north (route
1 drives it south) and the Pier Road roundabout (route 1 takes the first exit from London Road, route 2 goes over from
Western Way); and the way home from Western Way, as route 2's. **The mix**: a signal crossing (4), traffic lights with a
crossing (5), someone crossing a side road (6), a mini-roundabout (7), a roundabout (8), emerging left (1) and the
pull-up and move-off (2, 3). No right turn across oncoming traffic and no emerging right: route 3 has the right turn,
route 1 both.

**Known junctions** (3 of 8, by the checker): the Bush Hill lights (5), the Laws Street mini-roundabout (7) and the
Pier Road roundabout (8). **Overlap**: 93% of 6.4 km on likely roads (Pembroke Road 1.32 km, Bush Street 1.05, Western
Way 0.64, Ferry Lane 0.51, High Street 0.48, Melville Street 0.31, Meyrick Owen Way 0.27, Commercial Row 0.27). Map:
`content/sources/pass2/pembroke-dock/pembroke-dock-route-4.png`. Evidence: the sources above; routepov, fskdriving and
YouTube not searched again this pass.

## Route 4: checker

`node tools/centres/check_route.mjs pembroke-dock-4`: passes (6.4 km, 93% on likely roads, 3 of 8 at known junctions,
spacing met); not in the mix: emerging right and the right turn, as above.

## Route 4: choices

- **Why this way.** Pembroke Road and the Bush Hill lights are on the route lists and on none of routes 1 to 3; Bush
  Street west and Laws Street bring the car back through the town to the Pier Road roundabout without the Waterloo and
  Pembroke Ferry roundabouts (route 2).
- **The Bush Hill lights.** Pembroke Road splits before the junction: the left-turn lane into Ferry Lane has its own
  stop line and a signal crossing at its mouth, where the pedestrian is (5). Bush Hill and Pembroke town stay out
  (a route there runs past 8 km).
- **Bush Street from Ferry Lane** is a small triangle of one-way pieces; the car turns in by the southern one, where the
  map has a crossing point at the dropped kerbs.
- **Driven, not challenges.** The Admiralty Way mini-roundabout on the way out, the Market Street and Pembroke Street
  mini-roundabouts (under 300 m after challenge 1), the Bufferland Terrace junction, the Laws Street zebra and the
  Dimond Street crossroads (under 300 m after challenge 7), and the Western Way signal crossing and the Admiralty Way
  mini-roundabout coming home (route 2's challenges).

## Route 4: found on the map

- **The scene** is 2.4 km square round the loop, from route 3's download and fixes; no new fixes.
- **The line** is pulled in to the kerb on High Street for the pull-up; the grey car passing keeps to its lane and moves
  out round the car, then back.

## Route 4: drives

`ROUTES=pembroke-dock-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass at the first full run (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead).

## Open items

- The address on gov.uk, the centre's building and where tests start and finish within the dockyard.
- A first-hand source (instructor video, learner account) to confirm any road; and the route lists' dates.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
