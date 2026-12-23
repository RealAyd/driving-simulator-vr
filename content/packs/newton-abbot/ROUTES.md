# Newton Abbot decision route

**Evidence weak: 52% of the route is on traced roads (under 60%), from one source.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 103) from the Newton Abbot test centre,
Vander House, Brunel Road, Newton Abbot TQ12 4YQ (gov.uk's centre finder gave only its search form from this machine:
*to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/newton-abbot-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Brunel Road and Torquay Road 15 of 15, Penn
Inn Roundabout 12, Exeter Road and South Devon Highway 9, Besigheim Way, Newton Road and Queen Street 7). So every road
is *likely*, none *confirmed*. The traces are 9 to 19 km long and the page names only those eight roads: Station Road,
which joins Torquay Road to Queen Street, is not named, and is not counted.

## Torquay Road and Queen Street (scene `newton-abbot-route-1`, 2.4 km)

South down Brunel Road, right at the lights on to Torquay Road, right into Courtlands Road and on up Station Road past
the station, left along Queen Street, right into Chapel Road, right again along Quay Terrace and Quay Road under the
railway, right on to Forde Road, left into Brunel Road, right at the mini-roundabout and south down Brunel Road to the
centre. It ends on Brunel Road outside the centre, 55 m past where it starts.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right turn: Brunel Road on to Torquay Road | The lights, red then green | Mirrors, signal right, wait at the line; look right and left, go on green |
| 2 | Zebra crossing: Station Road, by the station | A pedestrian crossing from the island | Interior mirror, slow, wait; look both ways, go once across |
| 3 | Right turn across oncoming traffic: Queen Street into Chapel Road | A red car coming along Queen Street | Mirrors, signal right; wait; check in, go |
| 4 | Pedestrian stepping out: Quay Road | A pedestrian from between parked cars | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Quay Road on to Forde Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Mini-roundabout, right turn: Brunel Road | A white car from the right, going round | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Pull up on Brunel Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: lights (1), a pedestrian crossing (2), a right turn across oncoming traffic (3), someone stepping out (4),
emerging right (5), a mini-roundabout (6) and the pull-up and move-off pair (7, 8). **Not here: a large roundabout and
emerging left.** The only large roundabout near the centre is Penn Inn Roundabout, on 12 of the 15 traces: five lanes
with traffic lights on the ring, which the engine's roundabout lane path and held signal sets do not drive reliably
(known limits), so the route keeps west of it. The loop is driven clockwise and comes out of its side roads to the
right or straight on (Quay Road on to Forde Road; Quay Terrace on to Quay Road); its one left turn at a junction is off
Forde Road into Brunel Road, so there is no emerging left.

**Left for a second route**: Penn Inn Roundabout; the mini-roundabout by the centre (driven straight over at the end
here, with no challenge: it is 80 m from the finish and inside the 300 m spacing); the left turn from Torquay Road into
Brunel Road at the lights; Queen Street's signal crossings by The Avenue.

**Known junctions** (3 of 8): the Brunel Road and Torquay Road lights (1), where the two roads on every trace meet;
Chapel Road's end on Queen Street (3), on Queen Street (7 traces: the traces are not known to turn there); and the
Brunel Road mini-roundabout at the road's north end (6) (*all three our reading*: the source names roads, not
junctions).

**Why Chapel Road.** From Station Road, Quay Road leaves Queen Street back over the driver's right shoulder (a
hairpin), so the route goes on to Chapel Road and Quay Terrace, the next way through, as a driver would.

### Checker

`node tools/centres/check_route.mjs newton-abbot-1`: 2.4 km; **52%** on likely roads (Brunel Road 816 m, Torquay Road
227 m, Queen Street 183 m); 3 of 8 at known junctions; spacing met (each direction 302 m after the last, the pull-up
and move-off pair aside). All rules met, the review checks included.

### Drive

`ROUTES=newton-abbot-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`:
**6 of 6**, on the fifth run, after the last change to the route. **Listed.**

Fixed on the way (all in the route):

- Run 1: the cyclist passed the car pulled up on Brunel Road 1.95 m off, centre to centre (2.2 m wanted): its line is
  now 1.9 m out from the lane's, not 1.4 m.
- Run 2: coming to the lights, Brunel Road narrows to one lane with a lamp column on its left; the planned way eased
  1.4 m to the right of that lane's middle, and the car's middle ran over the edge of the island between the two halves
  for 1.3 s. A shift of 0.8 m to the left over those 18 m keeps the car in the lane.
- Run 3 (patterns 4 and 14): where Station Road's one-way halves meet by Courtenay Park Road, cars stood across each
  other's way with the car between them (45 and 50 s); at Station Road's end on Queen Street a car turned across the
  car into Courtenay Park and touched it; at the Quay Road and Oak Place crossroads one passed 0.3 m off. The zebra
  challenge now keeps those three junctions quiet as well, until the car is on Queen Street past Quay Road
  (`quietUntil`).
- Run 4 (pattern 14): a car coming out of Quay Terrace stood at its mouth, held just short of the Chapel Road quiet
  circle, in the way of the car turning in, and went by 0.25 m off once let go. That circle is gone, and the right
  turn's quiet ends once the car is in Chapel Road (`quietUntil`).

To know: on Quay Terrace and Forde Road cars are parked at the kerb on the car's side, and the planned way passes them
close to the middle of the road, as a driver would; traffic coming the other way waits or squeezes by, as the engine
has it everywhere. The drives passed there.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
