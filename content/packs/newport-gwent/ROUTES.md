# Newport (Gwent) decision route

**Evidence weak**: 57% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 79) from the Newport (Gwent) test
centre, Stephenson Street, off Corporation Rd, Liswerry, Newport NP19 4XH (gov.uk's centre finder, read 22 December
2026). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/newport-gwent-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** The centre is Unit 1 of the Stephenson Street Industrial Estate, at the corner of Stephenson Street and
Corporation Road; Stephenson Street's end on Corporation Road is the only way out. The drive starts on Stephenson
Street 150 m west of Corporation Road (51.56983, -2.97179) and ends on Stephenson Street 80 m in from Corporation Road
(51.56981, -2.97165).

**Evidence.** One source names roads: routepov.com's 24 recorded traces (Corporation Road 24, Spytty Road 24, Usk Way
21, Chepstow Road 19, Cardiff Road 18, Docks Way 16, Balfe Road 12, Clarence Place 11), counted by name on the centre
page; three traces were opened for their start and finish (Stephenson Street), not their lines. So every road is
*likely*, none *confirmed*. fskdriving.co.uk and YouTube were not searched in the time box (*to do at the owner's
review*).

## Corporation Road and Lysaght Avenue (scene `newport-gwent-route-1`, 2.3 km)

East along Stephenson Street, left on to Corporation Road, north over the zebra by Oxwich Road, left into Lysaght Way
(after pulling up and moving off just short of it), left into Lysaght Avenue and round it, north up Lysaght Gardens, right on to Lysaght Way and round it back to
Corporation Road, right on to Corporation Road, south over the zebra, and right into Stephenson Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Stephenson Street on to Corporation Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Zebra crossing: Corporation Road, by Oxwich Road | A pedestrian crossing from the left | Interior mirror, slow down; wait; look both ways, go |
| 3 | Pull up on Corporation Road, past Oxwich Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Lysaght Avenue, past its side road | A pedestrian crossing from the left | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Lysaght Way on to Corporation Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Zebra crossing: Corporation Road, coming back | A pedestrian crossing from the right | Interior mirror, slow down; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Corporation Road into Stephenson Street | A red car coming up Corporation Road | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (6), a pedestrian crossing (2, and 7 from the other side, the pedestrian
coming from the far kerb), the pull-up and move-off pair (3, 4), a pedestrian stepping out (5), a right turn across
oncoming traffic (8). **Not here: lights, a roundabout and a mini-roundabout.** The only lights in reach are the big
ones where Corporation Road meets Spytty Road, the A48 dual carriageway, 700 m north of the centre; the two
mini-roundabouts (Orb Drive) and the nearest roundabouts are beyond them. This batch's brief keeps routes off
dual-carriageway turns and big signalled junctions where the evidence allows; here the evidence does not allow it for
long, as every trace goes on to Spytty Road. **For a later route, once the engine can drive it: the Spytty Road
lights, Spytty Road and Orb Drive.**

**The zebra twice.** The one zebra on the route is crossed in both directions. Northbound the pedestrian steps on from
the car's side; southbound from the far side, so the learner has to see them coming across the other lane.

**Examiner wording.** "Take the next road on the right" for Stephenson Street is said 50 m before the turn: the 300 m
spacing from the zebra (250 m from Stephenson Street) leaves no earlier place. Close for 30 mph; an owner's review may
prefer the zebra left out southbound and the direction given sooner. "Pull up on the left at a convenient place" is
said 50 m before the stop, for the same reason (300 m on from the zebra, and the stop 30 m short of Lysaght Way).
"At the end of the road, turn right" for Corporation Road is said on Lysaght Way's last bend, 125 m before the give
way line. The turns that are driven, not
assessed (left into Lysaght Way, left into Lysaght Avenue, right from Lysaght Gardens on to Lysaght Way), have no
spoken direction.

**The pull-up** is on Corporation Road, not in the estate: Lysaght Avenue has cars parked at its left kerb every 30 to
90 m (the first drive's planned way, pulled in to stop, came within 1.9 m of one).

**Known junctions** (2 of 8, *our reading*: the source names roads, not junctions): Stephenson Street's end on
Corporation Road, where the centre's road meets the road on every trace (1 and 8). The Spytty Road lights, the other
known junction, are not on this route.

**Off the traced roads.** The Lysaght Avenue estate (Lysaght Way, Lysaght Avenue, Lysaght Gardens: 986 m, 43% of the
length) is on no trace's list of most-used roads; it is the nearest place to turn round without a manoeuvre.

### Checker

`node tools/centres/check_route.mjs newport-gwent-1`: 2.3 km; **57%** on likely roads (Corporation Road 1085 m,
Stephenson Street 230 m; off them Lysaght Way 448 m, Lysaght Avenue 373 m, Lysaght Gardens 165 m); 2 of 8 at known
junctions; spacing met (closest 302 m, the pull-up and move-off pair aside); the review checks (next-road order, gaps,
the road user waited for) met. All rules met.

### Drive

`ROUTES=newport-gwent-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (22 December 2026): **6 of 6** at the
third drive (the authoring rules; the way clear of parked cars; the right answers with no traffic; traffic patterns 4
and 14; Skip ahead). **Listed.**

Fixed on the way (in the route):

- First drive, 3 of 6. The pull-up was on Lysaght Avenue, where the way pulled in to stop came within 1.9 m of a car
  parked at the left kerb: moved to Corporation Road. With traffic (patterns 4 and 14) a background car met the car
  face to face on Lysaght Way's sharp last bend, touching in one and standing 265 s in the other: the estate's roads
  on the car's way are now in the quiet circles of the challenges in hand there (the move-off until the car is in the
  estate; the pedestrian from the estate's entry to the start of Lysaght Gardens; the right turn out from Lysaght
  Way's north-east corner on).
- Second drive, 5 of 6. With every stretch in hand, Skip ahead was never offered: the pedestrian was moved from
  Lysaght Gardens to Lysaght Avenue and its quiet circles end at the start of Lysaght Gardens, so the 200 m up
  Lysaght Gardens and along the top of Lysaght Way are open road again, with Skip ahead offered there.

**Not fixable in the route.** The planned way ends 80 m past the last junction taken whatever the last point given
(`planThrough`), so the drive cannot end further along Stephenson Street, nearer the centre's gate.

**New examiner sentences**: none (all six directions have clips).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the two parked cars on Lysaght Way taken out, and the hold on traffic there with them, so Skip ahead is offered.
