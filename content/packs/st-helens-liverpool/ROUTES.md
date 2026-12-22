# St Helens (Liverpool) decision routes

Four "Decisions only" practice routes from the St Helens (Liverpool) test centre, 1 Navigation Road, off Pocket Nook
Street, St Helens, Liverpool WA9 1NS (gov.uk's Find a driving test centre, searched for WA9 1NS on 12 December 2026: car,
motorcycle module 1 and 2, ADI part 2 and 3 tests). A requested centre (Premium, 12 December 2026), built on 12 December
2026 to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`, point 7 as the owner set it that day: at least 50% of
the length on confirmed or likely roads, at least 2 of 8 challenges at known junctions, a varied mix rotated across the
centre's routes), from OpenStreetMap data and the published evidence in
`content/sources/pass2/st-helens-liverpool-evidence.json`. Practice routes, not confirmed test routes. How they were
chosen and built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/st-helens-liverpool/st-helens-liverpool-route-1.png`
and `st-helens-liverpool-route-2.png`.

**The address.** gov.uk and routepov.com give 1 Navigation Road, off Pocket Nook Street. gov.uk's note: drive past the
main fitness complex and use the last unit to the left. The published lists start north-west of the town centre
(Atherton Street, Cooper Street, Cowley Hill Lane) and Ashley Neal's videos are from 2013 to 2017: an older site, used
only for roads further out.

**Start and finish.** OpenStreetMap tags a building "DVSA Driving Test Centre - St Helens" (way 31567570, 2 Navigation
Road) on the west side of Navigation Road, 55 m north of Pocket Nook Street, 170 m south-west of gov.uk's pin, with its car
park out to Navigation Road. Both routes start on that car park's aisle (53.456550, -2.724012), leave right on to
Navigation Road (53.456352, -2.723575) and come back the same way. `osm-patches.json` names the aisle and its way out
"Driving Test Centre" so the planner can use them. *Which unit, and where the cars wait to leave, are to confirm on site*
(gov.uk's note reads as if the unit were further along Navigation Road).

## Evidence (the owner's standard, point 1)

routepov.com's ten recorded tests (Navigation Road 10 of 10, Parr Street 8, Linkway East 7, Atlas Street, College
Street, Park Road, Peasley Cross and Pocket Nook Street 6 each), Testroute's five route videos, Driving Routes UK's guide
and other instructors' videos (titles and chapters only: the video pages need a sign-in here). FSK Driving and
testroutes.uk have no page for the centre. 8 confirmed and 6 likely roads, 3 confirmed and 6 likely junctions.

What this means for the routes: every test leaves by Navigation Road and Pocket Nook Street. From there the evidence
splits: west into the town centre by Standish Street and College Street, and south by Phoenix Brow, Peasley Cross and
Linkway East to Cannington. One-way streets and banned turns shape both loops: Pocket Nook Street joins Park Road only
northbound, so both routes come back by Park Road and Pocket Nook Street; College Street does not run straight on over
its Garswood Street crossroads; the town centre between Corporation Street and Parade Street is one way.

## Route 1: the town centre and Peasley Cross (scene `st-helens-liverpool-routes`, 4.0 km)

West and back: out of the test centre and down Navigation Road, right on to Pocket Nook Street, ahead at the Standish
Street lights, Standish Street, Central Street, Garswood Street and College Street (through its lights and
mini-roundabout) to The Landings, round The Landings and back to the College Street mini-roundabout (second exit),
Corporation Street, Birchley, Cansfield and Brynn Streets (pulling up and moving off), Parade Street, Hall Street, left on
to Corporation Street, Phoenix Brow, Peasley Cross roundabout (first exit), Parr Street, left at the lights into Higher
Parr Street, over its signal crossing, Park Road north, Pocket Nook Street west, right into Navigation Road and back into
the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Emerging, right turn | The end of Navigation Road, right on to Pocket Nook Street (53.455974, -2.724034) | A white car coming along Pocket Nook Street from the right | Mirrors, signal right; look right, give way; look right and left, go | Navigation Road 10 of 10, Pocket Nook Street 6 (routepov.com) |
| 2 | Mini-roundabout, right turn (second exit) | College Street at its mini-roundabout, back from The Landings (53.455319, -2.738396) | A red car coming in from Corporation Street, on the right | Mirrors, signal right; look right, give way; look right again, go | College Street 6, The Landings (routepov.com, Testroute) |
| 3 | Pulling up on the left | Brynn Street, south of Cansfield Street (53.455148, -2.734980) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | None (the town-centre one-way loop) |
| 4 | Moving off | Brynn Street, from the kerb (53.455148, -2.734980) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 3 |
| 5 | Emerging, left turn | The end of Hall Street, left on to Corporation Street (53.453490, -2.731550) | A blue car coming along Corporation Street from the right | Mirrors, signal left; look right, give way; look right and left, go | None (the way back to Phoenix Brow) |
| 6 | Roundabout, left turn (first exit) | Phoenix Brow at Peasley Cross roundabout (53.452086, -2.727602) | A green car coming round from the west, on the right | Mirrors, signal left; look right, give way; look right again, go | Peasley Cross 6, Parr Street 8 (routepov.com) |
| 7 | Pedestrian crossing (signals) | Higher Parr Street, the signal crossing (53.453634, -2.721919) | A pedestrian crossing from the car's left | Interior mirror, slow down; wait; check both ways, go | Parr Street 8 (routepov.com); Higher Parr Street not named |
| 8 | Right turn across oncoming traffic | Pocket Nook Street, right into Navigation Road (53.455894, -2.723947) | A silver car coming along Pocket Nook Street towards the car | Mirrors, signal right; wait; look into Navigation Road, go | Navigation Road 10 of 10 (routepov.com) |

**The mix** (point 7): a mini-roundabout (2), a roundabout (6), emerging right (1) and left (5), a right turn across
oncoming traffic (8), a signal crossing (7) and the pull-up and move-off pair (3, 4). Route 2 has the lights at
junctions, a second roundabout and the way out of the test centre.

**Known junctions**: 4 of 8: Navigation Road and Pocket Nook Street (1, 8), The Landings (2, within 60 m) and Peasley Cross
roundabout (6).

**Overlap**: 55% of 4.0 km on confirmed or likely roads (Standish Street 0.73 km, Pocket Nook Street 0.38 km, Parr Street
0.31 km, College Street 0.24 km, Park Road, Phoenix Brow, Navigation Road, The Landings). Not named by any source:
Corporation Street (0.42 km), Parade Street (0.28 km), Higher Parr Street (0.27 km), Birchley Street (0.22 km), Central
Street (0.21 km), Brynn Street, Cansfield Street, Hall Street.

### Checker

`node tools/centres/check_route.mjs st-helens-liverpool-1`: 4.0 km, 55% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met, every type in the mix. Passes.

### Choices

- **Why this route.** It takes the evidence's west side: Standish Street, College Street and The Landings, then comes
  back to Parr Street by Peasley Cross. The town centre's one-way streets are why it is 55%: College Street does not run
  straight on over the Garswood Street crossroads, and Corporation Street east of The Landings is reached only round the
  Birchley, Cansfield, Brynn and Parade Streets loop.
- **The Landings** is a one-way gyratory, not a roundabout with traffic coming round: no traffic passes the way in from
  College Street, so it is driven, not a challenge. The College Street mini-roundabout on the way back is the challenge:
  the lights and the mini-roundabout on the way in are 28 m apart, too close for a challenge of their own.
- **Central Street and Garswood Street** meet at a bend, not a junction. **The crossroads at the end of Garswood Street**
  was considered for emerging left, but traffic on College Street does not go straight on over it.
- **The pull-up** is on Brynn Street, 1.6 m from the left kerb on the line; the cars parked on Brynn Street are on the
  right. The cyclist passes 2 m out.
- **Hall Street** is 38 m long, between the end of Parade Street and Corporation Street: one instruction covers both turns.
  The signal crossing on Corporation Street 18 m after the turn is driven through, not a challenge.
- **Higher Parr Street's signal crossing** stands alone, 135 m after the lights where the car turns in.
- **Navigation Road** is the second road on the right after the instruction (Davies Street is the first).

### Drives

`CENTRE=st-helens-liverpool ROUTES=st-helens-liverpool-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (13 December 2026): the decision rules, the planned way clear of the cars parked at the kerbs, the right
answers driven to a pass with every pause as depicted and nothing hit, with background traffic (patterns 4 and 14), and
with Skip ahead pressed whenever offered.

## Route 2: Linkway East and Cannington (scene `st-helens-liverpool-routes`, 3.9 km)

South and back: right out of the test centre on to Navigation Road, right on to Pocket Nook Street, ahead at the Standish
Street lights, left into Hall Street (pulling up and moving off), Shaw Street, left on to Corporation Street, ahead at the
Phoenix Brow lights, Peasley Cross roundabout (third exit), Linkway East over its signal crossing, Cannington roundabout
(third exit), round by Milverny Way and its small roundabout, back round Cannington, Linkway East, Peasley Cross
roundabout (fourth exit), Parr Street through the Atlas Street lights and ahead at the Higher Parr Street lights, Park
Road north, Pocket Nook Street west, right into Navigation Road and back into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Navigation Road (53.456389, -2.723653) | A white car coming down Navigation Road from the left | Mirrors, signal right; look left and right, give way; look again, go | gov.uk (the centre); Navigation Road 10 of 10 (routepov.com) |
| 2 | Pulling up on the left | Hall Street, north of Shaw Street (53.455591, -2.728728) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | None (the way from Standish Street to Corporation Street) |
| 3 | Moving off | Hall Street, from the kerb (53.455591, -2.728728) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 2 |
| 4 | Traffic lights, ahead | Phoenix Brow at the Parr Street lights (53.453056, -2.727465) | Red, then green | Interior mirror, stop; on green, look along Parr Street, go | Phoenix Brow, Parr Street 8 (routepov.com) |
| 5 | Pedestrian crossing (signals) | Linkway East, south of Peasley Cross (53.450999, -2.727907) | A pedestrian crossing from the car's left | Interior mirror, slow down; wait; check both ways, go | Linkway East 7 (routepov.com) |
| 6 | Roundabout, right turn (third exit) | Linkway East at Cannington roundabout (53.447793, -2.731992) | A red car coming round from the north side, on the right | Mirrors, signal right; look right, give way; look right again, go | Linkway East 7, Cannington (routepov.com, Testroute) |
| 7 | Roundabout, right turn (fourth exit) | Linkway East at Peasley Cross roundabout, coming back (53.451406, -2.727815) | A green car coming round from the east, on the right | Mirrors, signal right; look right, give way; look right again, go | Peasley Cross 6, Parr Street 8 (routepov.com) |
| 8 | Traffic lights, ahead | Parr Street at the Higher Parr Street lights (53.453068, -2.723550) | Red, then green | Interior mirror, stop; on green, look into Higher Parr Street, go | Parr Street 8, Atlas Street 6 (routepov.com) |

**The mix** (point 7): two roundabouts (6, 7), lights (4, 8), a signal crossing (5), emerging right out of the test
centre (1) and the pull-up and move-off pair (2, 3). No mini-roundabout, emerging left or right turn across traffic:
route 1 has all three.

**Known junctions**: 5 of 8 (the checker counts the crossing, 5, at Peasley Cross roundabout, 60 m away): the centre's
way out (1), Peasley Cross roundabout (5, 7), Cannington roundabout (6), and the Parr Street lights at Atlas Street (8,
the same set of lights as Higher Parr Street's, within 60 m).

**Overlap**: 77% of 3.9 km on confirmed or likely roads (Linkway East 1.06 km, Parr Street 0.52 km, Pocket Nook Street
0.38 km, Standish Street 0.20 km, Park Road 0.19 km, Cannington, Phoenix Brow, Navigation Road). Not named by any
source: Milverny Way (0.25 km), Hall Street (0.19 km), Corporation Street (0.18 km), Shaw Street (0.17 km).

### Checker

`node tools/centres/check_route.mjs st-helens-liverpool-2`: 3.9 km, 77% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met. One note: no mini-roundabout, emerging left or right turn (route 1 has them). Passes.

### Choices

- **Why this route.** Linkway East, Peasley Cross and Cannington are the evidence's south side. Milverny Way is the
  nearest way round to come back from Cannington (there is no going all the way round the roundabout here).
- **The pull-up** is on Hall Street, 1.6 m from the left kerb on the line; the cars parked on Hall Street are on the
  right. Milverny Way's way back is a single 3 m lane: no room for a cyclist to pass a car at its kerb.
- **Cannington roundabout**: Linkway East joins the ring along its east side; the give way line is 15 m before they meet,
  with the red car coming round 11 m off.
- **Peasley Cross roundabout** is a challenge on both routes, from different ways in (route 1 from Phoenix Brow, first
  exit; route 2 from Linkway East, fourth exit).
- **The Linkway East crossings**: the one going south is the challenge; the one coming north, 70 m before Peasley Cross,
  is driven through.
- **Shared roads with route 1**: Parr Street, Park Road and Pocket Nook Street, both routes the same way (the only way
  back), with different decisions on them: route 1 turns into Higher Parr Street at the lights where route 2 goes ahead.

### Drives

`CENTRE=st-helens-liverpool ROUTES=st-helens-liverpool-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 passed (13 December 2026): the decision rules, the planned way clear of the cars parked at the kerbs, the right
answers driven to a pass with every pause as depicted and nothing hit, with background traffic (patterns 4 and 14), and
with Skip ahead pressed whenever offered.

## Evidence read for routes 3 and 4 (21 December 2026, the owner's standard point 1)

routepov.com/centres/st-helens: 10 GPS traces of real tests from this centre (5.1 to 9.0 miles, about 18 minutes,
updated 3 November 2026); the roads they use most: Navigation Road 10 of 10, Parr Street 8, Linkway East 7, Atlas Street,
College Street, Park Road, Peasley Cross and Pocket Nook Street 6 each (single traces not read).
fskdriving.co.uk/test-routes/st-helens: no page (404). YouTube: the search results could not be read from this machine,
so no video is counted. Nothing new beyond the evidence file: routes 3 and 4 are built on its roads and junctions.

## Route 3: Park Road and Boardmans Lane (scene `st-helens-liverpool-route-3`, 4.0 km)

East and back. Out of the test centre and down Navigation Road, left on to Pocket Nook Street, Park Road north-east over
its toucan crossing by Blackhorse Street, right at the Blackbrook Road lights, Boardmans Lane south (pulling up and moving
off), right at the Delves Close lights on to Chancery Lane, Parr Stocks Road and Ashcroft Street west, Parr Street west,
right at the Atlas Street lights, Atlas Street north, right at the Standish Street lights on to Pocket Nook Street and
left into Navigation Road. Route map: `content/sources/pass2/st-helens-liverpool/st-helens-liverpool-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | The end of Navigation Road, left on to Pocket Nook Street (53.455974, -2.724035) | A white car coming along Pocket Nook Street from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 2 | Park Road, the toucan crossing by Blackhorse Street (53.456000, -2.716247) | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 3 | Park Road, right at the Blackbrook Road lights on to Park Road east (53.458410, -2.708742) | Red | Mirrors, signal right, stop at the line; on green, look down Blackbrook Road and into Park Road east, go |
| 4 | Pull up on Boardmans Lane, between the toucan crossing and Deerfield Close (53.456920, -2.705151) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past, on along Boardmans Lane | Mirror and blind spot, wait; again, go |
| 6 | Boardmans Lane, right at the Delves Close lights on to Chancery Lane (53.453551, -2.704981) | Red | Mirrors, signal right, stop at the line; on green, look both ways along Chancery Lane, go |
| 7 | Parr Street, right at the Atlas Street lights into Atlas Street (53.452974, -2.724540) | Red, in the right-turn lane | Mirrors, signal right, stop at the line; on green, look both ways along Parr Street and at the crossing, go |
| 8 | Pocket Nook Street, left into Navigation Road (53.455980, -2.724073) | A pedestrian walking across the mouth of Navigation Road | Mirrors, signal left; give way to them; check and go |

**The mix**: emerging left (1), a pedestrian crossing at lights (2), right turns at lights (3, 6, 7), the pull-up and
move-off pair (4, 5) and a left turn into a side road with someone crossing its mouth (8). **Not on route 3: a
roundabout, a mini-roundabout and emerging right** (routes 1 and 2 have all three: Peasley Cross and Cannington
roundabouts, the College Street mini-roundabout, and right out of Navigation Road and the way out). The east of the town is
traffic lights at every main junction, so route 3 turns right at three of them.

**Known junctions**: 3 of 8 by the checker: the end of Navigation Road at Pocket Nook Street (1, and 8 coming back), and
the Parr Street and Atlas Street lights (7).

**Overlap**: 50% of 4.0 km on confirmed or likely roads (Park Road 0.83 km, Pocket Nook Street 0.39, Atlas Street 0.33,
Parr Street 0.31, Navigation Road). Not named by any source: Boardmans Lane (0.72 km), Parr Stocks Road (0.45), Chancery
Lane (0.41) and Ashcroft Street (0.25), the way round the east of the town and back.

**Different from routes 1 and 2**:
- **Leaving**: left out of Navigation Road (route 1 turns right there; route 2's challenge is the way out).
- **Park Road**: routes 1 and 2 drive its southern end north to Pocket Nook Street; route 3 drives it north-east from
  Pocket Nook Street to Blackbrook Road, the first route there.
- **Parr Street**: routes 1 and 2 drive it east; route 3 drives it west and turns right at the Atlas Street lights.
- Route 3's alone: the Blackbrook Road lights, Boardmans Lane, Chancery Lane, Parr Stocks Road, Ashcroft Street and
  Atlas Street.

**Map fix**: the last 24 m of Boardmans Lane, down to Chancery Lane (way 923158406), is unnamed on the map, too short
for the planner to take; `osm-patches.json` names it Boardmans Lane.

### Checker (route 3)

`node tools/centres/check_route.mjs st-helens-liverpool-3`: passes (4.0 km, 50% on confirmed or likely roads, 3 of 8 at
known junctions, spacing met); not on the route: a roundabout, a mini-roundabout and emerging right, as above.

### Drives (route 3)

`ROUTES=st-helens-liverpool-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6
passed (21 December, 569 s): the rules; the way and every road user clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no faults,
every pause as depicted, nothing hit, nothing off the road, no red light run; the closest scripted road user the cyclist
passing the car pulled up (2.4 m). Listed: "St Helens route 3" on the decision routes screen.

## Route 4: Linkway and Chalon Way (scene `st-helens-liverpool-route-4`, 3.9 km)

South-west and back through the town centre. Out of the test centre, right on to Pocket Nook Street, left at the Standish
Street lights into Atlas Street, Parr Street west, Peasley Cross roundabout on to Linkway East, ahead at Cannington
roundabout on to Linkway West, right at the Canal Street lights, ahead at the Chalon Way mini-roundabout, Chalon Way
(pulling up and moving off), Shaw Street, left on to Corporation Street, Hall Street, right on to Standish Street, ahead
at the lights on to Pocket Nook Street and left into Navigation Road. Route map:
`content/sources/pass2/st-helens-liverpool/st-helens-liverpool-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Pocket Nook Street, left at the Standish Street lights into Atlas Street (53.456000, -2.724782) | Red | Mirrors, signal left, stop at the line; on green, check the crossing and the left side, go |
| 2 | Parr Street at Peasley Cross roundabout, second exit, on to Linkway East (53.451769, -2.727520) | A blue car coming round from Linkway East | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Linkway East at Cannington roundabout, ahead on to Linkway West (53.447664, -2.732573) | A green car coming round from Linkway West | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Chalon Way West, ahead at the mini-roundabout by Water Street (53.451202, -2.739392) | A red car coming round from Chalon Way to the right, going into Water Street | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Pull up on Chalon Way West, on the straight before Chalon Way East (53.451213, -2.736575) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Chalon Way | Mirror and blind spot, wait; again, go |
| 7 | The end of Shaw Street, left on to Corporation Street (53.453332, -2.730549) | A white van coming along Corporation Street from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 8 | The end of Hall Street, right on to Standish Street (53.456288, -2.728018) | A grey car coming along Standish Street from the right | Mirrors, signal right; look both ways, give way; look both ways again, go |

**The mix**: traffic lights (1), roundabouts (2, 3), a mini-roundabout (4), the pull-up and move-off pair (5, 6), emerging
left (7) and emerging right (8). **Not on route 4: a right turn across traffic into a side road and a pedestrian
crossing** (route 1 has the right turn into Navigation Road and the Higher Parr Street crossing; route 3 the toucan
crossing on Park Road).

**Known junctions**: 3 of 8 by the checker: the Standish Street lights by the end of Navigation Road (1), Peasley Cross
roundabout (2) and Cannington roundabout (3).

**Overlap**: 62% of 3.9 km on confirmed or likely roads (Linkway West 0.64 km, Linkway East 0.54, Atlas Street 0.35,
Parr Street 0.22, Pocket Nook Street, Standish Street, Navigation Road). Not named by any source: Hall Street (0.35 km),
Shaw Street (0.30), Chalon Way West and East (0.54) and Corporation Street.

**Different from routes 1 to 3**:
- **Leaving**: route 1 turns right on to Pocket Nook Street and goes ahead at the Standish Street lights; route 4 turns
  left there into Atlas Street.
- **Peasley Cross roundabout**: route 1 comes to it down Phoenix Brow and takes the first exit; route 2 comes up Linkway
  East and takes the fourth; route 4 comes along Parr Street and takes the second, on to Linkway East.
- **Cannington roundabout**: route 2 takes the third exit on to Milverny Way; route 4 goes ahead on to Linkway West.
- Route 4's alone: Linkway West, the Canal Street lights, Chalon Way and its mini-roundabout, Shaw Street, and Hall Street
  to Standish Street.

**Map fix**: the link from Atlas Street southbound across to Parr Street's westbound carriageway (way 153587567) is
unnamed on the map, too short for the planner to take; `osm-patches.json` names it Atlas Street.

### Checker (route 4)

`node tools/centres/check_route.mjs st-helens-liverpool-4`: passes (3.9 km, 62% on confirmed or likely roads, 3 of 8 at
known junctions, spacing met); not on the route: a right turn into a side road and a crossing, as above.

### Drives (route 4)

`ROUTES=st-helens-liverpool-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6
passed (21 December, third run, 797 s): the rules; the way and every road user clear of the parked cars; driven with the
right answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no
faults, every pause as depicted, nothing hit, nothing off the road, no red light run; the closest scripted road user the
cyclist passing the car pulled up (2.4 m). Fixed on the way (`HOW_WE_BUILT_IT.md`): traffic held short of a kept-clear
circle behind the pull-up delayed the cyclist; the car and traffic held each other up at the Canal Street turn and, with
Skip ahead, at the end of Shaw Street; the cyclist now starts further back. Listed: "St Helens route 4" on the decision
routes screen.
