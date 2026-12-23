# Bredbury (Manchester) decision routes

Two "Decisions only" practice routes from the Bredbury (Manchester) test centre on Lingard Lane, Bredbury, Stockport,
SK6 2QT (gov.uk's Find a driving test centre, searched for SK6 2QT on 11 December 2026: car, motorcycle, lorry and bus and
ADI part 3 tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/bredbury-manchester-evidence.json`, 11 to 12 December 2026, to the owner's
review standard (`../OWNER_REVIEW_STANDARD.md`). Practice routes, not confirmed test routes. How they were chosen and
built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/bredbury-manchester/bredbury-manchester-route-1.png` and
`bredbury-manchester-route-2.png`.

**The address.** gov.uk, routepov.com, FSK Driving, intensivelessons.co.uk and Veygo all give Lingard Lane, SK6 2QT. Not
moved.

**Start and finish.** OpenStreetMap tags the centre ("Bredbury Driving Test Centre", way 544317691) on the north side of
Lingard Lane by the M60, with its car park and the service road down to Lingard Lane; gov.uk's map pin (53.428996,
-2.124032) is on that service road just north of Lingard Lane. On satellite imagery (Esri World Imagery, viewed, not kept)
the site has the centre's small building with bays on its west side, the large manoeuvring area east of it, and the
service road south past a yard. FSK Driving pulls out of the test centre and turns left on to Lingard Lane, and comes back
from Essex Road with a left turn in; intensivelessons.co.uk's three lists all leave left on to Lingard Lane.
`osm-patches.json` names the service road and the car park aisle "Driving Test Centre".

- **Departure**: where the service road meets Lingard Lane, 53.428820, -2.124258 (the car starts on the car park aisle by
  the building, 53.430380, -2.125110).
- **Return**: the same service road, back up towards the car park.

No street-level imagery or instructor footage could be viewed from here: *where candidates' cars wait is to confirm on
site.*

**Evidence** (owner's standard, point 1):

- **routepov.com/centres/bredbury**: 15 GPS traces of real tests (8.3 to 12 miles). Roads by number of tests: Ashton Road
  15, Lingard Lane 15, Stockport Road West 12, Bredbury Interchange 10, Stockport Road 8, Crookilley Way 7, Manchester Road
  7, Hyde Road 6. The individual route pages are closed to automated reading.
- **fskdriving.co.uk/test-routes/bredbury**: a practice route: left on to Lingard Lane, right on to Ashton Road, ahead at
  the roundabout, Stockport Road West, George Lane, Romiley and Compstall, Werneth Road, Hyde Road, Stockport Road East,
  Carrington Road, Brinnington Road, Brindale Road, Essex Road, right on to Lingard Lane and left into the centre.
- **intensivelessons.co.uk**: three route lists (undated; route 1 has the independent drive briefs of the test before
  December 2017): Lingard Lane's lights left and right, the Bredbury Interchange roundabout ahead, the Ashton Road and
  Stockport Road West lights, Lower Bents Lane, and route 3's Brinnington Road, Brindale Road, Essex Road and "Essex Rd -
  roundabout right, Lingard Lane turn left".
- **YouTube**: Cruise And Pass Driving School's numbered Bredbury routes (their snippets: routes 7 and 8 start on
  Brinnington Road; route 1 turns right on to Ashton Road), Pass with Paul (the Bredbury roundabout, the Crookilley Way
  bypass and the Portwood roundabout; Reddish, Offerton and Denton routes), ADT, steerclear ("every exit on 3
  roundabouts", Portwood first), Gary Nolan, Suja. Only titles and search snippets could be read (too many requests); no
  timestamps.

13 confirmed and 1 likely roads, 5 confirmed and 4 likely junctions.

## Route 1: Ashton Road, Stockport Road East and George Lane (scene `bredbury-manchester-route-1`, 6.5 km)

**Evidence bar (12 December 2026: at least 50% on confirmed or likely roads, 2 of 8 at known junctions): met, 82% and 4
of 8.** Rebuilt on 12 December: the pull-up moved from The Broadway to Stockport Road East, and the loop by Kingsway,
Highfield Park Road and Vernon Road became the one FSK Driving and intensivelessons.co.uk drive, by George Lane. Not
named by any source: Higher Bents Lane (0.54 km), Berrycroft Lane (0.23 km), the site's roads (0.26 km).

East and south: left out of the test centre on to Lingard Lane, right at the Ashton Road lights, south through the
Bredbury Interchange's north roundabout (first exit), left at the Stockport Road West lights, east along Stockport Road
West, ahead at the Lower Bents Lane lights on to Stockport Road East, pulling up and moving off, right at the Hyde Road
lights on to George Lane, south down George Lane, right on to Berrycroft Lane, Higher Bents Lane and Lower Bents Lane
back to the Lower Bents Lane lights, left on to Stockport Road West, right at the Ashton Road lights, north through the
roundabout, left at the Lingard Lane lights and right into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Lingard Lane (53.428928, -2.124287) | A white car coming along Lingard Lane from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk; s1 (15 of 15); s2, s3: every list leaves left |
| 2 | Traffic lights, emerging right | Lingard Lane, right at the Ashton Road lights (53.429092, -2.121287) | Red; Ashton Road's traffic crossing | Mirrors, signal right; stop; on green, look both ways, go | s3: "traffic lights right"; s2: right on to Ashton Road |
| 3 | Roundabout, left turn (first exit) | Ashton Road at the Bredbury Interchange's north roundabout (53.426510, -2.121389) | A black car coming round off the M60 link road, on the right | Mirrors, signal left; look right, give way; look right again, go | s1: Bredbury Interchange 10 of 15; s2, s3: ahead at the roundabout |
| 4 | Traffic lights, ahead | Stockport Road West at the Lower Bents Lane lights, ahead on to Stockport Road East (53.422459, -2.115115) | Red; Lower Bents Lane's traffic | Interior mirror, slow down; stop; on green, look both ways, go | s1: Stockport Road West 12 of 15; s2, s3: Stockport Road East |
| 5 | Pulling up on the left | Stockport Road East (53.423901, -2.108794) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s2, s3: Stockport Road East |
| 6 | Moving off | Stockport Road East, from the kerb (53.424017, -2.108066) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s2, s3 |
| 7 | Traffic lights, right turn | Stockport Road West, right at the Ashton Road lights (53.421288, -2.121325) | A red car coming along Stockport Road West (B6104) on its green | Mirrors, signal right; wait in the junction; look into Ashton Road, go | s2, s3: the Ashton Road lights; s1 |
| 8 | Right turn across oncoming traffic | Lingard Lane, right into the test centre (53.428823, -2.124059) | A silver car coming along Lingard Lane towards the car | Mirrors, signal right; wait; look into the way in, go | s1, s2, s3: every route comes back along Lingard Lane |

**The mix** (rule 4): traffic lights (2, 4, 7), a roundabout (3), emerging left (1) and right (2), a right turn across
oncoming traffic (7, 8) and the pull-up and move-off pair (5, 6). Not on route 1: a mini-roundabout and a pedestrian
crossing (route 2 has both).

**Known junctions**: 4 of 8: the Lingard Lane and Ashton Road lights (2), the Bredbury Interchange roundabout (3), the
Stockport Road West and Lower Bents Lane lights (4) and the Ashton Road and Stockport Road West lights (7).

**Overlap**: 82% of 6.5 km on confirmed or likely roads (Ashton Road 1.71 km, George Lane 1.00 km, Stockport Road West
0.95 km, Stockport Road East 0.70 km, Lingard Lane 0.46 km, Lower Bents Lane 0.40 km).

### Choices

- **Why this route.** It drives the roads every recorded test uses (Lingard Lane, Ashton Road), Stockport Road West and the
  Bredbury Interchange (12 and 10 of 15), and the loop FSK Driving and intensivelessons.co.uk drive east of them
  (Stockport Road East, George Lane).
- **The scene** was built again on 12 December at 1300 m round the same point (it was 800 m), to take in George Lane.
  The roads already in it kept their places.
- **The Bredbury Interchange.** Ashton Road runs through its small north roundabout: going south its first exit is Ashton
  Road (the M60 link road comes in from the big roundabout on the west); coming north the car goes round it to Ashton Road
  north, driven, not a challenge.
- **The right turn from Stockport Road West into Ashton Road** (challenge 7) is kept, and cannot be avoided. Every way
  back to Ashton Road northbound from the east crosses the reservation's tip there. The alternatives: the slip from
  Stockport Road West's south-western arm (only reachable by a hairpin), or Crookilley Way from the Interchange (1.9 km
  west, beyond the scene). Hyde Road heads north-east, away from Ashton Road, and Bredbury Park Way only joins Ashton
  Road.
- **The pull-up** is on Stockport Road East, 120 m past Weybourne Drive (no side roads along that stretch). The car is
  pulled in 0.5 m. The cyclist keeps 1.9 m out past it.
- **The right turn back in.** The car waits on Lingard Lane just past the way out's mouth on the return line (engine
  limit: a stop on a stretch driven twice can land on the other pass; the wait is on the return pass's own line).
- **The car's line** is eased 0.6 m right at the left turn off Lingard Lane into the service road (it cut the corner's
  kerb). The right turn into Ashton Road needs no easing since the lane-path change of 12 December (see Drives).

### Checker

`node tools/centres/check_route.mjs bredbury-manchester-1`: 6.5 km, 82% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met; notes: no mini-roundabout and no crossing (route 2 has both).

### Drives

All 6 drives pass: as authored, with traffic (patterns 4 and 14), and with Skip ahead pressed whenever offered (4
skips). No faults, nothing hit, every pause as depicted, no background traffic met or in a picture. The closest
background vehicle was 0.46 m (pattern 4) and 0.47 m (pattern 14); the longest stand was 25.6 s.

Fixed on the way:
- The right turn from Stockport Road West into Ashton Road put the car's middle over the tip of the central reservation
  (10 to 17 steps). Stockport Road West's last 9 m before the junction is its own short road, and the lane planner cut
  both corners of it away, so the next corner's curve ran over the tip. The engine now keeps a short road's middle point
  (`src/test/routePath.ts`, with a unit test), and the line goes round the tip. The 1 m and 2.6 m shifts there are gone.
- In traffic (pattern 4) the car and cars coming south stood face to face on the short stretch where Ashton Road is one
  carriageway below the Interchange, until the drive ran out. That stretch is now kept clear on the way back, from the
  Ashton Road lights until the car is round the Interchange's north roundabout.
- With Skip ahead, a background bus met the red car where Stockport Road West's two carriageways join east of the
  junction: kept clear while the red car passes. In traffic (pattern 14) a car waiting in the junction at the east end
  of Stockport Road West met the red car where its path ended: the path now ends 30 m short of it.

## Route 2: Brinnington (scene `bredbury-manchester-route-2`, 2.7 km)

**Evidence bar (12 December 2026: at least 50% on confirmed or likely roads, 2 of 8 at known junctions): met, 90% and 3
of 8.** Rebuilt on 12 December so every road is one a source names, apart from the test centre's own
(261 m). (Under the earlier bar of 80% and 4 of 8 it fell one junction short: a fourth cannot be had without breaking the
300 m spacing: the route's only named junctions are
the Essex Road and Brinnington Road mini-roundabouts (70 m apart, so one challenge between them) and the Northumberland
Road lights. The old route met 4 by taking those lights twice, coming back along Northumberland Road and the Brinnington
estate streets, which no source names.)

West, where route 1 goes east: right out of the test centre on to Lingard Lane, west over the M60, ahead at the Essex
Road mini-roundabout, the Brinnington Road mini-roundabout (first exit), south down Brinnington Road, ahead at the
Northumberland Road lights and over both signal crossings, left into Brindale Road, pulling up and moving off there,
round on to Essex Road, north up Essex Road, right at its mini-roundabout on to Lingard Lane and left into the test centre.
This is the way FSK Driving and intensivelessons.co.uk bring their routes back: Brinnington Road, Brindale Road, Essex
Road and right at the end on to Lingard Lane.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Lingard Lane (53.428928, -2.124286) | A white car coming along Lingard Lane from the right | Mirrors, signal right; look right, give way; look right and left, go | gov.uk; s1 |
| 2 | Mini-roundabout, ahead | Lingard Lane at the Essex Road mini-roundabout (53.428402, -2.128382) | A red car from Essex Road already on the mini-roundabout, turning right | Interior mirror, no signal; look both ways, give way; look again, go | s2, s3: the Essex Road roundabout (confirmed) |
| 3 | Traffic lights, ahead | Brinnington Road at the Northumberland Road lights (53.427361, -2.132071) | Red; Northumberland Road's traffic | Interior mirror, slow down; stop; on green, look both ways, go | s2, s3, s4: Brinnington Road |
| 4 | Pedestrian crossing at the traffic lights | Brinnington Road, the signal crossing south of the lights (53.425357, -2.133591) | Red; a pedestrian stepping on to the crossing | Interior mirror, slow down; stop; on green, look both ways, go | s2, s3, s4: Brinnington Road |
| 5 | Pulling up on the left | Brindale Road (53.422494, -2.133660) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s2, s3: Brindale Road |
| 6 | Moving off | Brindale Road, from the kerb (53.422398, -2.133158) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s2, s3 |
| 7 | Mini-roundabout, turn right | Essex Road at its mini-roundabout, right on to Lingard Lane (53.428247, -2.128530) | A white car coming along Lingard Lane from the right, going round | Mirrors, signal right; look right, give way; look right again, go | s2, s3: the Essex Road roundabout (confirmed); s2: right at the end on to Lingard Lane |
| 8 | Turning left into the test centre | Lingard Lane, left into the service road (53.428804, -2.124589) | A pedestrian walking across the way in | Mirrors, signal left; look left, give way; look left again, go | s2: left into the test centre |

**The mix** (rule 4): traffic lights (3), mini-roundabouts (2, 7), emerging right (1), a pedestrian crossing (4), and the
pull-up and move-off pair (5, 6). Not on route 2: a large roundabout, emerging left and a right turn across oncoming
traffic (route 1 has them).

**Known junctions**: 3 of 8 by the checker: the Essex Road mini-roundabout (2, 7) and the Brinnington Road and
Northumberland Road lights (3). Below the new bar of 4 (see above).

**Overlap**: 90% of 2.7 km on confirmed or likely roads (Brinnington Road 0.68 km, Lingard Lane 0.66 km, Brindale Road
0.57 km, Essex Road 0.50 km). The only road no source names is the test centre's own.

**Different from route 1.** Both leave and come back by the service road and Lingard Lane by the centre: route 1 leaves
left and comes back with the right turn in; route 2 leaves right and comes back with the left turn in. Nothing else is
shared.

### Choices

- **Rebuilt (12 December).** The first route 2 turned round by Truro Avenue, Exeter Road and Northumberland Road (68% on
  evidence). Brindale Road and Essex Road, which the instructors' routes use, now take it back. The planner takes Essex
  Road northwards since the engine change of 12 December (route points placed in route order); the first build could not.
- **The Essex Road mini-roundabout** is 70 m from the Brinnington Road one: only one of them is a challenge going out.
- **The pull-up** is on Brindale Road, 110 m past Mayorlowe Avenue (no side roads along that stretch). The car is pulled
  in 0.5 m. The cyclist keeps 1.9 m out past it (2.4 m between their middles; the first line passed 0.6 m off).
- **The crossing** is the second signal crossing down Brinnington Road. The first, 145 m earlier, comes too soon after
  the lights for the 300 m spacing, and no challenge holds its lights.
- **The Essex Road car** keeps 0.5 m further into its lane coming out of the mini-roundabout: background traffic leading
  the car into the junction waits just inside it (drives).
- **The white car (challenge 7)** comes along Lingard Lane from the east and goes on west, ending before the Brinnington
  Road mini-roundabout. It is set going 8 s after the car passes a point 100 m short of it on Essex Road, so a car leading the car up
  Essex Road is round the mini-roundabout before it.

### Checker

`node tools/centres/check_route.mjs bredbury-manchester-2`: 2.7 km, 90% on confirmed or likely roads, 3 of 8 at known
junctions, spacing met; notes: no large roundabout, emerging left or right turn across
traffic (route 1 has them).

### Drives

All 6 drives pass: as authored, with traffic (patterns 4 and 14), and with Skip ahead pressed whenever offered.

Fixed on the way:
- The cyclist passed the car at the kerb 0.6 m off; it now keeps out, and the move-off's pauses use points on its new
  line.
- In traffic, a car coming down Essex Road met the car face to face (0.15 m), and a car waiting to come out of Brindale
  Road stood 0.29 m from the car turning in. Essex Road and the mouth of Brindale Road are now kept clear (Essex Road by
  challenge 7, so Brindale Road still offers Skip ahead).
- In traffic, the white car met a bus waiting at the Brinnington Road mini-roundabout: it now ends before it.
- In traffic, a car leading the car up Essex Road was still on the mini-roundabout at the pause: the white car is set
  going later.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn left, please.", "At the traffic lights, turn right, please.", "At the
roundabout, take the first exit, please.", "At the traffic lights, follow the road ahead, please.", "Pull up on the left at a
convenient place, please.", "Move off when you're ready, please.", "At the traffic lights, turn right, please.", "Turn
right into the test centre, please." Route 2: "When you're ready, drive out of the test centre and turn right, please.",
"At the mini-roundabout, follow the road ahead, please.", "At the traffic lights, follow the road ahead, please.", "Follow
the road ahead, please.", "Pull up on the left at a convenient place, please.", "Move off when you're ready, please.", "At
the mini-roundabout, turn right, please.", "Turn left into the test centre, please."

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: Stockport Road West is kept clear of background traffic where Skip ahead puts the car for the Ashton Road lights.
