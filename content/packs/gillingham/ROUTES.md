# Gillingham decision routes

Two Scenarios practice routes (two per centre, the owner's decision of 8 December 2026) from the Gillingham test centre at Unit 1, Astra Park, Courteney Road, Gillingham
ME8 0EZ (postcode confirmed by the owner, 15 November 2026; gov.uk could not be reached from the build machine). The map
has the centre's building (postcode ME8 0EZ) beside Courteney Road, with its way out, a service road, joining Courteney
Road 190 m south of the small roundabout by Tesco. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/gillingham-evidence.json`, November 2026 (route 2 brought back in December 2026). Practice routes, not
confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** Both routes start in the way out, facing Courteney Road, turn right towards the roundabout by
Tesco and the Bowaters roundabout, and come back from Bowaters down Courteney Road. **The drives end on Courteney Road
just short of the roundabout by Tesco, 200 m from the centre**: the engine cannot yet drive the ring's tight exit
towards the centre (below). *To confirm: which way tests leave, and whether examiners use this way out or the one 15 m
north.*

## Route 1: Sovereign Boulevard, Ito Way and Featherby Road (scene `gillingham-route-1`, 4.5 km)

Out of the test centre, right on to Courteney Road, ahead at the roundabout by Tesco, second exit at the Bowaters
roundabout (traffic lights) on to Sovereign Boulevard (the A2) westbound, its pedestrian lights by Eastcourt Lane, right
at the Will Adams Roundabout on to Ito Way (the A289, 50 mph), round the Cornwallis Roundabout on to Beechings Way, right
through the central reservation into Featherby Road (pulling up and moving off), left on to Sovereign Boulevard
eastbound, and back by the Bowaters roundabout and Courteney Road to the roundabout by Tesco.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Courteney Road | A blue van coming down Courteney Road from the right; then a blue car coming up from the left | Look right, signal right, give way; look left, give way; look right and left, go |
| 2 | Bowaters roundabout, second exit on to Sovereign Boulevard (traffic lights) | Red light at the entry | Interior mirror, slow down, no signal, wait at the line; on green, look right round the roundabout, go |
| 3 | Sovereign Boulevard pedestrian lights by Eastcourt Lane | Red; a pedestrian crossing from the left | Interior mirror, slow down, wait; on green, look both ways, go |
| 4 | Will Adams Roundabout, right (third exit) on to Ito Way | A black car coming round from Ito Way, out to Will Adams Way | Mirrors, signal right, right-hand lane; look right, give way; look right again, go |
| 5 | Beechings Way, right through the central reservation into Featherby Road | A brown car coming along the other carriageway | Mirrors, signal right, position; wait in the gap; look left along the carriageway and into Featherby Road, go |
| 6 | Pull up on Featherby Road, past Chilham Road | A blue van behind | Choose past Chilham Road, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The blue van coming past, turning into Elmfield | Mirrors, wait; mirror and blind spot, go |
| 8 | Featherby Road, left on to Sovereign Boulevard (A2, 40 mph) | A red car coming along the dual carriageway from the right, through the Hotel Road pedestrian lights | Mirrors, signal left; look right, give way; look right again, go |

The mix: traffic lights (2, 3), a large roundabout (2 and 4), emerging right (1) and left (8), a right turn across
oncoming traffic (5), a pedestrian crossing (3), and the pull-up and move-off pair. **No mini-roundabout**: the area's
mini-roundabouts (Beechings Way at Eastcourt Lane, Goudhurst Road and Pump Lane, Hoath Lane) are all on the
north-east and south sides, away from this route's roads; taking one in would cost the right turn into Featherby Road or
the A289, and the large roundabouts (2, 4) stand in for it. Route 2 has two.

**Overlap** (rule 3, `check_route.mjs`): 3.5 km of 4.5 km (78%) on roads in the evidence file (Sovereign Boulevard 1.2
km, Featherby Road 1.1, Ito Way 1.1, Beechings Way). Not in it: Courteney Road and the Bowaters ring (0.75 km, the way out
and back, which the evidence rightly excludes), and the Will Adams and Cornwallis roundabouts.

## Route 2: Twydall, Beechings Way and Pump Lane (scene `gillingham-route-2`, 4.0 km)

Out of the test centre, right on to Courteney Road, first exit at the roundabout by Tesco, third exit at the Bowaters
roundabout on to Twydall Lane, over its zebra crossing, Twydall Green and Goudhurst Road, right at the Goudhurst Road
mini-roundabout on to Beechings Way, right at the Pump Lane mini-roundabout, Pump Lane (pulling up and moving off), right
on to London Road (the A2), its pedestrian lights, and back by the slip road to Courteney Road and the roundabout by Tesco.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the roundabout by Tesco, first exit | A green car out of the Tesco way in, coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Twydall Lane zebra crossing by Lewis Avenue | A pedestrian stepping on from the right | Interior mirror, slow down; stop and give way; look both ways, go |
| 3 | Goudhurst Road mini-roundabout, right on to Beechings Way | A brown car coming along Beechings Way from the right, going ahead | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Pump Lane mini-roundabout, right into Pump Lane | A red car coming up Pump Lane from the right, signalling right round the mini-roundabout | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Pull up on Pump Lane, past Aylward Way | A grey car behind | Choose past Aylward Way, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The grey car coming past, turning right into Begonia Avenue | Mirrors, wait; mirror and blind spot, go |
| 7 | Pump Lane, right on to London Road (A2, 40 mph) | A blue van coming along London Road from the right | Mirrors, signal right; look right, give way; look right, left and right, go |
| 8 | London Road pedestrian lights short of the Bowaters roundabout | Red; a pedestrian crossing from the left | Interior mirror, slow down, wait; on green, look both ways, go |

The mix: a roundabout (1), mini-roundabouts (3, 4), emerging right (7), a zebra (2), traffic lights at a pedestrian
crossing (8), and the pull-up and move-off pair. **No emerging left and no right turn across oncoming traffic on this
route** (route 1 has both, so the centre has the whole mix): its side-road junctions are left turns off the main roads,
and the only right turns are at the mini-roundabouts and on to London Road.

**Overlap**: 2.8 km of 4.0 km (70%) on roads in the evidence file (Pump Lane 0.84 km, Beechings Way 0.66, Twydall Lane
0.65, London Road 0.64). Not in it: Courteney Road and the Bowaters ring (the way out and back), Goudhurst Road and
Twydall Green (0.38 km, the link from Twydall Lane to Beechings Way).

**The two routes together**: they leave in different directions (route 1 west along the A2 and north up the A289,
route 2 north up Twydall Lane and east to Rainham) and share only Courteney Road, the roundabout by Tesco and the
Bowaters roundabout. 16 different scenarios. Beechings Way is on both, at different places (route 1 its dual west end,
route 2 its residential middle).

**Checker** (`node tools/centres/check_route.mjs gillingham-2`): 4.0 km, 70% on confirmed or likely roads, spacing met;
0 of 8 at known junctions (below); not on the route: emerging left and a right turn (route 1 has both).

**Drives** (`CENTRE=gillingham ROUTES=gillingham-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`): all six
pass (as authored, the plan clear of parked cars, the drive without traffic, patterns 4 and 14, Skip ahead), after two
fixes with traffic (`HOW_WE_BUILT_IT.md` section 5).

## The rule the area cannot meet: challenges at known junctions

`check_route.mjs` reports **0 of 8 at known junctions** on both routes (the rule asks for 3; a route the area cannot bring to 3 is
published with the reason kept here, the owner's decision in `../ROUTE_TEMPLATE_RULES.md` section 3). The evidence file places
only three junctions, far apart:

- **Will Adams Way roundabouts by Tesco** (s1, s5, s6): recorded at a point on Will Adams Way between its two small
  roundabouts, 100 m south of the A2's Will Adams Roundabout. Challenge 4 is at the Will Adams Roundabout
  itself, 140 m from the recorded point (the check counts 60 m).
- **Hempstead Valley Drive / Sharsted Way roundabouts** (s1, s4): 2.7 km south of the centre, outside any 2.4 km scene
  that holds the centre too.
- **Nelson Road / Gillingham Road junction** (s1, s4): in Gillingham town, 3 km north-west, the same.

No route round the centre can put three of its eight at these. What the sources say about the roads near the centre is
used instead (the routes were chosen with them):

- **The Bowaters roundabout** is named by two different authors (s4, first-hand and current; s5), so it is
  *confirmed* by the rules, but it is not recorded in the evidence file as a place. Route 1's challenge 2 is at it, and
  route 2 goes through it.
- **"The Tesco roundabout"** (s6, a learner) was taken by the evidence to be Will Adams Way. The Tesco store and its
  bus stop ("Tesco") are on Courteney Road, by the small roundabout 200 m north of the centre, on every way out: both
  routes go through it out and back, and route 2's challenge 1 is at it. *To confirm.*

Adding these two to the evidence file would put one challenge on each route at a known junction; still not three.

## Found on the map

- **The gap in Beechings Way's central reservation into Featherby Road**: its way leaves the eastbound carriageway 5 m
  east of where it reaches Featherby Road, so the car's rounded right turn crossed the reservation (pavement in the
  scene). Its east end was moved 5 m west along the carriageway in the downloaded data (`osm-patches.json`).
- **Courteney Road** is mapped unclassified, which the engine reads as a residential street: 6 m wide, cars parked
  along one kerb. It is the business park's through road and the busy link (and bus route) every test drives out and
  back on. Read as a main road (`osm-patches.json`: 6.4 m, a centre line, no kerb parking) from the test centre to the
  Bowaters roundabout, after the car met traffic easing round a parked car on the way back, and was squeezed between
  the kerb and the splitter island turning on to the roundabout by Tesco. *To confirm on the ground.*
- **The roundabout by Tesco** is small, and its ring has no lanes given, so the engine built it 6 m wide; turning on
  to it the car left the carriageway at the kerb corner or touched the splitter island's bollard. Its circulating
  carriageway is read as four lanes (`osm-patches.json`), and the way on to it now drives cleanly. The way off it
  towards the centre (three-quarters round, then a sharp left between the kerb corner and the splitter's bollard)
  still does not: the car's planned line there turns tighter than a car can, and every adjustment tried put it on the
  pavement or into the bollard. Both routes therefore end on Courteney Road just short of the roundabout. **Shared
  engine change needed** (build report): a smoother way off small roundabouts, or splitters set back from the exit.
- **Hoath Way** (A278, confirmed) runs beside Courteney Road but has no junction with it short of the Bowaters
  roundabout and the Hoath Lane roundabout 650 m south: a stretch of 50 mph dual carriageway with no decision on it, so
  neither route uses it. (The evidence file's name for it, "Hoath Way (A278) dual carriageway and its end roundabouts",
  is not matched to the map's "Hoath Way" by the checker, which reads names: worth recording as "Hoath Way".)

## Open items

- Which way out examiners use, and the way back in; the last 200 m back to the centre, once the engine can drive the
  roundabout by Tesco's exit.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- The evidence file: add the Bowaters roundabout (s4, s5) and the Courteney Road roundabout by Tesco (s6, to confirm).
- Played in the app and every paused picture screenshotted and checked; then staging and the owner's drive.

## Routes 3 and 4 (December 2026)

The owner's decision of 11 December 2026: two more routes per centre (`../ROUTE34_BUILD_BRIEF.md`), each a different
drive from every route before it, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`) and the bar for new
routes (at least 80% on confirmed or likely roads, at least 4 of 8 challenges at known junctions). Route 3 is built;
**route 4 is not** (below).

**Evidence, assessed for these routes (11 December 2026).**

- **routepov.com** (`s7`, centre page): 37 GPS traces of real tests from the centre, 5.6 to 76 miles. The page counts
  the roads they use: Courteney Road 37 of 37, Bowater Roundabout 36, Sovereign Boulevard 28, London Road 24, Hoath Way
  18, Maidstone Road 17, Gads Hill 16, Ito Way 16. The route pages are closed to automated reading by the site's robots
  file and were not read.
- **fskdriving.co.uk**: no page for this centre (FSK is a Greater Manchester school).
- **YouTube** (`s8` to `s17`): ten test-route videos (steerclear, Chimp On Cars, SheppeyDriving, Testroute, Driving
  Ambition Tony Wells, Driving with taz). Their pages could not be read here (YouTube answers this machine with its bot
  check), so only titles and the search listing's chapters were recorded. steerclear's chapters name the "Bowater
  Roundabout", the "Will Adams Roundabout" and "Hoath Way / Hoath Lane"; Driving Ambition's title "Hoath Way Roundabouts
  Gillingham Test Centre to Hempstead"; Chimp On Cars' titles the "Tesco Roundabout" with the Bowaters roundabout;
  Testroute's chapters open on Hoath Way and Courteney Road.
- Recorded from these: the Bowater Roundabout and the Hoath Way / Hoath Lane roundabout (two authors each) as confirmed
  places, the Will Adams Roundabout (one) as likely, Courteney Road and Hoath Way as confirmed roads; London Road,
  Maidstone Road, Sovereign Boulevard and Ito Way are now confirmed. Route 3 takes Courteney Road, the Bowaters
  roundabout, Hoath Way and its roundabout to Hempstead.

**Start and finish (as routes 1 and 2).** Departure: the centre's way out, facing Courteney Road, 51.365064, 0.579945
(facing 51.365088, 0.579513), right on to Courteney Road. Return: Courteney Road southbound from the Bowaters roundabout,
ending at 51.367243, 0.579998, short of the roundabout by Tesco as routes 1 and 2 (the engine cannot yet drive that
ring's exit towards the centre, "Found on the map").

### Route 3: Hoath Way and Hempstead Valley (scene `gillingham-route-3`, 5.9 km)

South: right out of the test centre on to Courteney Road, ahead at the roundabout by Tesco, first exit at the Bowaters roundabout (traffic lights) on to
Hoath Way southbound, the Hoath Way roundabout's third exit towards Hempstead Road, the Hempstead Valley Drive
mini-roundabout (second exit, ahead on Hempstead Road), Hempstead Road and Pine Grove, left at the end of Pine Grove on
to Hempstead Valley Drive (pulling up and moving off), back up Hempstead Road over the mini-roundabout, the Hoath Way
roundabout's first exit on to Hoath Way northbound, and the Bowaters roundabout's fourth exit (traffic lights) on to
Courteney Road.
Map: `content/sources/pass2/gillingham/gillingham-route-3.png`.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Roundabout at traffic lights, left turn (first exit) | Courteney Road at the Bowaters roundabout, on to Hoath Way (51.368064, 0.580638) | Red; a pedestrian crossing the way out on to Hoath Way | Mirrors, signal left, slow down; wait at the line; on green, left mirror and a look along the crossing, go | s7: 36 of 37 tests; s8, s9, s10, s11 (known) |
| 2 | Roundabout, right turn (third exit) | Hoath Way at the Hoath Way roundabout, towards Hempstead Road (51.359378, 0.579112) | A black car coming round from Hempstead Road, on the right | Mirrors, signal right; look right, give way; look right again, go | s8, s16 (known); Hoath Way 18 of 37 (s7) |
| 3 | Mini-roundabout, ahead (second exit) | Hempstead Road at the Hempstead Valley Drive mini-roundabout (51.353129, 0.573739) | A green car coming along Hempstead Road, going ahead into Hempstead Valley Drive round the disc | Interior mirror, no signal; look right, give way; look right and left, go | Hempstead Road, Hempstead Valley Drive (s1); s16's "to Hempstead" |
| 4 | Emerging, left turn | The end of Pine Grove, on to Hempstead Valley Drive (51.349385, 0.575115) | An orange car coming up Hempstead Valley Drive from the right | Mirrors, signal left; look right, give way; look right and left, go | Hempstead Valley Drive (s1) |
| 5 | Pulling up on the left | Hempstead Valley Drive (51.351912, 0.574921) | None close | Choose the straight, clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal | s1 |
| 6 | Moving off | Hempstead Valley Drive, from the kerb (51.351912, 0.574921) | A cyclist coming past from behind | Mirror and blind spot, wait; again, go | s1 |
| 7 | Roundabout, left turn (first exit) | Hempstead Road at the Hoath Way roundabout, on to Hoath Way (51.359223, 0.578418) | A red car coming round from Hoath Way south, on the right | Mirrors, signal left; look right, give way; look right again, go | s8, s16 (known) |
| 8 | Roundabout at traffic lights, pedestrian crossing, right (fourth exit) | Hoath Way at the Bowaters roundabout, on to Courteney Road (51.367982, 0.579514) | Red; a pedestrian on the crossing at the line | Mirrors, signal right, slow down; wait; on green, check the crossing both ways, go | s7, s8 to s11 (known) |

**Exits as on the road.** The Bowaters roundabout has five arms: from Courteney Road, Hoath Way is the first exit,
Sovereign Boulevard the second, Twydall Lane the third and London Road the fourth; from Hoath Way, Sovereign Boulevard is
the first, Twydall Lane the second, London Road the third and Courteney Road the fourth ("that's to the right"). The Hoath
Way roundabout has four: from Hoath Way north, Hoath Lane is the first exit, Hoath Way south the second and the link to
Hempstead Road the third; from that link, Hoath Way north is the first. The Hempstead Valley Drive mini-roundabout has
three arms: Hempstead Road on is the second exit.

**The mix** (rule 4): traffic lights (1, 8), large roundabouts (1, 2, 7, 8), a mini-roundabout (3), emerging left (4),
a pedestrian crossing at the lights (8) and the pull-up and move-off pair (5, 6). Not on this route: emerging right and a
right turn across oncoming traffic; route 1 has both. The roads south of the Hoath Way roundabout are main roads with
side roads off them to the left on the way down; the turns back are at roundabouts.

**Known junctions** (the new bar): 4 of 8 (1, 2, 7, 8). Met.

**Overlap**: 86% of 5.9 km on confirmed or likely roads (Hoath Way 2.10 km, Hempstead Road 1.95, Hempstead Valley Drive
0.53, Courteney Road 0.50). Not named: Pine Grove (0.39 km, the way round to Hempstead Valley Drive) and the Hoath Way
roundabout's link to Hempstead Road. Met.

**Different from routes 1 and 2.** Every road past the Bowaters roundabout is new: neither route 1 nor route 2 uses Hoath
Way, the Hoath Way roundabout, Hempstead Road or Hempstead Valley Drive. Shared: Courteney Road and the Bowaters
roundabout (every route), at new exits (route 1 takes the second from Courteney Road, route 2 goes through on London Road;
route 3 the first, and the fourth from Hoath Way). Route 3 drives Hoath Way and Hempstead Road both ways, with different
decisions each way: the Hoath Way roundabout's third exit going south and its first coming back, the mini-roundabout
with a challenge going south and without one coming back.

### Route 3: checker

`node tools/centres/check_route.mjs gillingham-3`: 5.9 km, 86% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; mix note: no emerging right or right turn (above).

### Route 3: drives

`CENTRE=gillingham ROUTES=gillingham-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed (12
December, 834 s): the rules; the path and every actor clear of the parked cars; driven with the right answers with no
traffic, with traffic patterns 4 and 14, and with Skip ahead. Earlier runs failed on traffic and were fixed as in
`HOW_WE_BUILT_IT.md`.

### Route 3: examiner sentences

"At the roundabout, take the first exit, please.", "At the roundabout, take the third exit, please.", "At the
mini-roundabout, take the second exit, please.", "At the end of the road, turn left, please.", "Pull up on the left at a
convenient place, please.", "Move off when you're ready, please.", "At the roundabout, take the first exit, please.", "At
the roundabout, take the fourth exit, that's to the right." All are said on other routes already; two have no
recorded clip yet ("At the roundabout, take the third exit, please.", "At the mini-roundabout, take the second exit,
please.") and are spoken by the device until `tools/voice/make_voice.mjs` is run.

### Route 4: not built (below the evidence bar)

No fourth route here meets the bar and stays a different drive from routes 1 to 3:

- **Junctions a source names** near the centre are four: the Bowaters roundabout, the Hoath Way roundabout, the Will
  Adams Roundabout on the A2 and the Will Adams Way roundabouts just south of it (the Hempstead Valley Drive / Sharsted
  Way roundabouts are 2.7 km south, at the far end of Hoath Way, and the Nelson Road junction 3 km north-west in the
  town). Route 3 already takes Hoath Way both ways and the Hoath Way roundabout from both of its western arms; route 1
  takes Sovereign Boulevard west from the Bowaters roundabout to the Will Adams Roundabout.
- **The one loop with 4 of 8 at those junctions** that is not a repeat (Courteney Road south, Hoath Lane, the Hoath Way
  roundabout's second exit from Hoath Lane, Ambley Road, Bailey Drive, Grosvenor Road, the Will Adams Way roundabout,
  right at the Will Adams Roundabout on to Sovereign Boulevard eastbound, and the Bowaters roundabout's third exit back
  to Courteney Road) is 47% on confirmed or likely roads: Ambley Road, Bailey Drive, Grosvenor Road and Will Adams Way
  (2.5 km) are named by no source.
- **The loops on roads the sources do name** that the first three routes leave (Hoath Lane, Maidstone Road, London Road
  east to Rainham, Gads Hill) reach 65 to 89% but no more than 1 or 2 of 8 at known junctions: no source names a
  junction on them. Through Rainham the way back to the centre is London Road westbound, route 2's last stretch in the
  same direction.

To build it, the owner would choose between: the west loop above with the 2.5 km of unnamed roads (if a source,
such as the steerclear video's full route, is found to drive Will Adams Way to Hoath Lane, it may meet the bar), or an
east loop by Hoath Lane, Maidstone Road and London Road at 1 or 2 of 8 known junctions.
