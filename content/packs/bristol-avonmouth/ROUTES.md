# Bristol (Avonmouth) decision routes

Two "Decisions only" practice routes from the Bristol (Avonmouth) test centre at Unit M6, Cabot Park, Merebank Road,
Avonmouth, BS11 8AQ (gov.uk's Find a driving test centre, searched for BS11 8AQ on 11 December 2026: car and ADI part 3
tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/bristol-avonmouth-evidence.json`, 11 to 12 December 2026, to the owner's review
standard (`../OWNER_REVIEW_STANDARD.md`). Practice routes, not confirmed test routes. How they were chosen and built:
`HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/bristol-avonmouth/bristol-avonmouth-route-1.png` and
`bristol-avonmouth-route-2.png`.

**The address.** gov.uk, routepov.com, Veygo, intensivelessons.co.uk, drivingtesttips.biz and 2nd2none all give Merebank
Road, BS11 8AQ. Not moved (2nd2none: the site is shared with DVSA's vehicle testing and took over car tests from the
closed Southmead centre; Southmead's old route lists are not used).

**Start and finish.** gov.uk's map pin (51.516477, -2.683203) falls on trees west of Merebank Road, and the BS11 8AQ
postcode point (51.516372, -2.681255) on a storage yard's warehouse (satellite imagery, Esri World Imagery, viewed, not
kept). The DVSA site is 180 m north-east of the postcode point, on the north-west side of Merebank Road: a large building
with lorry test lanes, a marked yard with a painted turning circle, a curved office building with a car park south of it,
and a one-way system with arrows and stop markings, as 2nd2none warns ("the STOP signs on the floor of the test centre
site ... the one way system"). OpenStreetMap maps the site's roads but does not tag the centre; `osm-patches.json` names
them "Driving Test Centre".

- **Departure**: where the site's way in and out meets Merebank Road, 51.516633, -2.679166 (the car starts on the one-way
  way out, 51.517043, -2.679432).
- **Return**: the same way in, round the yard's circle and down to the car park south of the office (finish 51.516534,
  -2.679831).

No street-level imagery or instructor footage could be viewed from here: *where candidates' cars wait is to confirm on
site.*

**Evidence** (owner's standard, point 1):

- **routepov.com/centres/bristol-avonmouth**: 25 GPS traces of real tests (6.6 to 16 miles). Roads by number of tests:
  Kings Weston Lane 25, Kings Weston Road 25, Merebank Road 25, Long Cross 16, Shirehampton Road 15, Henbury Road 13,
  Lower High Street 13, High Street 12. The individual route pages are closed to automated reading (robots file).
- **fskdriving.co.uk/test-routes/bristol-avonmouth**: no such page (404). FSK's practice routes are all round Greater
  Manchester centres.
- **YouTube**: the search lists Eversafe Driving School's series ("Avonmouth Driving Test Route" 1, 2, 3, 7, 8 and a full
  dashcam test, 10 to 23 minutes), A&M School of Motoring's 2025 route (34 minutes), Navigator Driver Training's
  "Avonmouth Driving Test Route EXPOSED (Shirehampton)", Drive53's "St Andrews Roundabout Tips and Tricks! (Avonmouth
  Driving Test)", Top Hat's "Driving the Avonmouth roundabouts" (three major roundabouts commonly used on test routes) and
  TeacherDrivingSchool's roundabout tips. Only titles and search snippets could be read: every video page answered this
  machine with "too many requests". No roads beyond the titles, and no timestamps.
- **2nd2none Driving School** (instructor page): the larger roundabouts at Avonmouth, "St Andrews Way" (read as the St
  Andrews roundabout on Saint Andrews Road), St Brendans and Portway, and the Henbury and Crow Lane roundabout.
- **drivingtesttips.biz**: general (multi-lane roundabouts); a learner's review mentions the 30 mph limit on the way back.

5 confirmed and 7 likely roads, 2 confirmed and 7 likely junctions. The roads the recorded tests use most (Kings Weston
Lane, Kings Weston Road, Merebank Road) are on route 1, which also takes Long Cross, Shirehampton Road, the High Street and
Lower High Street. Henbury Road and the Henbury and Crow Lane roundabout are 3 to 4 km east, beyond these routes.

## Route 1: Kings Weston Lane and Shirehampton (scene `bristol-avonmouth-route-1`, 9.9 km)

South-east, then west and back: right out of the test centre on to Merebank Road, left on to Kings Weston Lane, south-east
under the M5 and M49 to the Long Cross roundabout (second exit), Kings Weston Lane to its end, right on to Kings Weston
Road, right on to Shirehampton Road, west along Shirehampton Road and Park Hill to Shirehampton, the High Street and Lower
High Street north, right at the Kings Weston Avenue lights, Kings Weston Avenue and Long Cross north-east back to the Long
Cross roundabout (first exit), Kings Weston Lane north-west, right into Merebank Road and left into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Merebank Road (51.516696, -2.679238) | A white car coming down Merebank Road from the left, in the lane the car joins | Mirrors, signal right; look both ways, give way; look right and left, go | gov.uk; s1: 25 of 25 tests use Merebank Road; s2: the one-way system on the way out |
| 2 | Emerging, left turn | The end of Merebank Road, left on to Kings Weston Lane (51.514144, -2.683641) | A blue car coming along Kings Weston Lane from the right | Mirrors, signal left; look right, give way; look right and left, go | s1: Merebank Road and Kings Weston Lane, 25 of 25 |
| 3 | Roundabout, ahead (second exit) | The Long Cross roundabout from Kings Weston Lane (51.499110, -2.665282) | A green car coming round from Long Cross, on the right | Interior mirror, no signal; look right, give way; look right again, go | s1: Kings Weston Lane 25, Long Cross 16 |
| 4 | Pulling up on the left | Shirehampton Road by the golf course (51.491056, -2.662244) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s1: Shirehampton Road 15 of 25 |
| 5 | Moving off | Shirehampton Road, from the kerb (51.491056, -2.662244) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s1 |
| 6 | Zebra crossing | Shirehampton's High Street by Waverley Road (51.489577, -2.677241) | Someone stepping on to the zebra from the car's left | Interior mirror, slow down; wait; look both ways, go | s1: High Street 12 of 25 |
| 7 | Traffic lights, right turn | Lower High Street at the Kings Weston Avenue lights (51.493891, -2.681820) | A grey car coming down Lower High Street on its green | Mirrors, signal right; wait in the junction; look into Kings Weston Avenue, go | s1: Lower High Street 13 of 25; s6 (Shirehampton) |
| 8 | Right turn across oncoming traffic | Kings Weston Lane, right into Merebank Road (51.514009, -2.683600) | A silver car coming along Kings Weston Lane at 40 mph | Mirrors, signal right; wait; look into Merebank Road, go | s1: both roads 25 of 25 |

**The mix** (rule 4): traffic lights (7), a roundabout (3), emerging left (2) and right (1), a right turn across oncoming
traffic (7, 8), a pedestrian crossing (6, a zebra) and the pull-up and move-off pair (4, 5). No mini-roundabout: none lies
on route 1's roads; route 2 has one (Saint Andrews Road at Avonmouth Road).

**Known junctions** (rule 3): 5 of 8: the Merebank Road and Kings Weston Lane junction (2, 8), the Long Cross roundabout
(3), the High Street zebra (6) and the Shirehampton lights (7). Met.

**Overlap** (rule 3): 96% of 9.9 km on confirmed or likely roads (the checker's count; Kings Weston Lane and Kings Weston
Road 5.15 km, Shirehampton Road 0.93 km, Merebank Road 0.86 km, Long Cross 0.82 km, High Street 0.50 km, Kings Weston
Avenue 0.48 km, Park Hill 0.32 km, Lower High Street 0.28 km). Not named by any source: the site's own roads.

### Choices

- **Why this route.** It drives the three roads every recorded test uses, then the next four in the counts (Long Cross,
  Shirehampton Road, Lower High Street, High Street) in one loop, as the recorded tests and Navigator's Shirehampton route
  suggest.
- **Leaving.** The car parks on Merebank Road's north-west side sit in the near lane, so the car on Merebank Road comes
  from the left, in the lane the car joins: look both ways, give way, then go.
- **The Long Cross roundabout** is small (about 20 m across). Its exits are counted as on the road: from Kings Weston Lane
  north, Long Cross north-east is the first, Kings Weston Lane south the second; from Long Cross south-west, Kings Weston
  Lane north is the first.
- **Kings Weston Road to Shirehampton Road** is a sharp right at the B4057 and B4054 junction; it is driven, not a
  challenge.
- **Merebank Road's end** is split by an island into two one-way arms: the car leaves by the south-west arm (left turn)
  and comes back in by the north-west arm (right turn). The car's line is eased 0.4 m left through that right turn (its
  wheels ran over the island's kerb), 0.8 m right through the one-lane pinch on Kings Weston Lane, and round the small Long
  Cross roundabout (0.8 m out going; coming back 1.4 m left past the Long Cross bollard, 1 m right into the ring, 0.3 m
  right on the way out), where the planned line met the splitter bollards or the kerb (drives).

### Checker

`node tools/centres/check_route.mjs bristol-avonmouth-1`: 9.9 km, 96% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met; one note: no mini-roundabout (route 2 has it).

### Drives

All 6 drives pass: as authored, with traffic (patterns 4 and 14), and with Skip ahead pressed whenever offered.

The first full runs failed in traffic only:
- In pattern 14, a car coming the other way stood face to face with the car in Kings Weston Lane's bend into Kings
  Weston Road, until the drive ran out.
- In pattern 4, a car waiting to turn at The Green and Park Hill came 0.23 m from the car.

Both places are now kept clear of traffic until the car is past them (`quietUntil` on the Long Cross roundabout and on
moving off in Shirehampton).

## Route 2: Saint Andrews Road and the Avonmouth roundabouts (scene `bristol-avonmouth-route-2`, 7.9 km)

**Evidence bar (from 12 December 2026): not met, 3 of 8 challenges at known junctions (at least 4).** 80% of the
length is on confirmed or likely roads. The Cabot Park roundabout, the Avonmouth Road mini-roundabout, the pull-up and
moving off are at junctions no source names. The sources in point 1 were assessed again: the instructor pages and video
titles name the St Andrews, St Brendans and Portway roundabouts and Merebank Road, but no other junction on this route.
The owner decides whether it stays.

North-east, then west and south: left out of the test centre on to Merebank Road, all the way round the Cabot Park
roundabout (fourth exit) and back down Merebank Road, right on to Kings Weston Lane, west to the Saint Andrews Road lights,
left and south down Saint Andrews Road, through the St Andrews roundabout and McLaren Road, left at the Avonmouth Road
mini-roundabout, along Avonmouth Road and the Portway Roundabout's left-hand way on to Bristow Broadway, through the St
Brendans Roundabout to Crowley Way, the St Andrews roundabout (third exit), north up Saint Andrews Road, right at the Kings
Weston Lane lights, east along Kings Weston Lane, left into Merebank Road and left into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Merebank Road (51.516715, -2.679269) | A white car coming up Merebank Road from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk; s1; s2 |
| 2 | Roundabout, right turn (fourth exit, back the way the car came) | The Cabot Park roundabout from Merebank Road (51.518972, -2.675898) | A green car coming round from Poplar Way East, on the right | Mirrors, signal right; look right, give way; look right again, go | Merebank Road (s0, s1) |
| 3 | Emerging, right turn | The end of Merebank Road, right on to Kings Weston Lane (51.514170, -2.683626) | A blue car coming along Kings Weston Lane from the right | Mirrors, signal right; look right, give way; look right and left, go | s1: 25 of 25 |
| 4 | Pulling up on the left | Saint Andrews Road (51.509175, -2.695766) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s2, s4: Saint Andrews Road |
| 5 | Moving off | Saint Andrews Road, from the kerb (51.509175, -2.695766) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s2, s4 |
| 6 | Mini-roundabout, left turn | Saint Andrews Road at Avonmouth Road and Green Lane (51.499693, -2.696150) | A yellow car coming along Avonmouth Road, on the right, over the mini-roundabout | Mirrors, signal left; look right, give way; look right again, go | s2: the Avonmouth roundabouts (in general) |
| 7 | Pedestrian crossing at the traffic lights: St Andrews roundabout (third exit) | Crowley Way, the crossing before the St Andrews roundabout (51.503349, -2.696649) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go | s2, s4: the St Andrews roundabout |
| 8 | Traffic lights, right turn | Saint Andrews Road, right at the Kings Weston Lane lights (51.515429, -2.693714) | A grey car coming down Saint Andrews Road on its green | Mirrors, signal right; wait in the junction; look into Kings Weston Lane, go | s1 (Kings Weston Lane); s2, s4 (Saint Andrews Road) |

**The mix** (rule 4): traffic lights (7, 8), a roundabout (2, and the St Andrews roundabout at 7) and a mini-roundabout
(6), emerging left (1) and right (3), a right turn across oncoming traffic (8), a pedestrian crossing (7) and the pull-up
and move-off pair (4, 5). All of it.

**Known junctions** (rule 3): 3 of 8: the Merebank Road and Kings Weston Lane junction (3), the St Andrews roundabout (7)
and the Kings Weston Lane and Saint Andrews Road lights (8). Met.

**Overlap** (rule 3): 80% of 7.9 km on confirmed or likely roads (Saint Andrews Road 2.96 km, Merebank Road 1.59 km, Kings
Weston Lane 1.38 km). Not named by any source: Bristow Broadway (0.43 km), Crowley Way (0.40 km), Avonmouth Road (0.38 km),
McLaren Road (0.23 km), the site's roads.

**Different from route 1** (the owner's rule on shared roads). Both use Merebank Road and Kings Weston Lane between
Merebank Road and Saint Andrews Road's side of the junction. Route 1 leaves right and turns left on to Kings Weston Lane;
route 2 leaves left, goes round the Cabot Park roundabout and turns right on to Kings Weston Lane, the other way. Route 1
comes back with the right turn into Merebank Road from the south-east; route 2 from the west, a left turn, not a
challenge. The other decisions on route 2 (Saint Andrews Road, the Avonmouth roundabouts) are not on route 1.

### Choices

- **Why this route.** 2nd2none names the larger roundabouts at Avonmouth, St Andrews, St Brendans and Portway; Drive53's
  and Top Hat's videos are about the same roundabouts. Route 2 drives all three, and Kings Weston Lane's Saint Andrews
  Road end at its lights.
- **Avonmouth Way** (from the St Brendans Roundabout east) is a dead end at its east end on the map (only a footpath meets
  Kings Weston Lane), so the route comes back by Crowley Way and Saint Andrews Road.
- **The St Andrews roundabout** is a small signal-controlled gyratory. Going south the planned line leaves it by McLaren
  Road and its Jutland Road mini-roundabout back to Saint Andrews Road (the scene's way through); it is driven, not a
  challenge. Coming back, the decision is the signal crossing on Crowley Way at its entry (red, someone crossing; then
  green); the instruction is the real exit number: the third exit, Saint Andrews Road north, after McLaren Road and King
  Road Avenue.
- **The Portway Roundabout**: from Avonmouth Road the car takes its left-hand way straight on to Bristow Broadway, as the
  map has it, without going round the roundabout.
- **The Cabot Park roundabout's exits** are counted as on the road: Poplar Way West, Moorend Farm Avenue, Poplar Way East,
  then Merebank Road (the fourth).
- **The mini-roundabout at Avonmouth Road** has a zebra just past it, on Avonmouth Road; it is driven, not a challenge.
- **The car's line** is pulled in 0.5 m on Saint Andrews Road for the pull-up, moved 1.2 m out (left) through the right
  turn from Merebank Road's arm on to Kings Weston Lane (it cut over the island), and 1 m right where Avonmouth Road
  narrows to one lane east of Cook Street (it kept to the left kerb) (drives).

### Checker

`node tools/centres/check_route.mjs bristol-avonmouth-2`: 7.9 km, 80% on confirmed or likely roads, 3 of 8 at known
junctions, spacing met, the whole mix.

### Drives

4 of 6 drives pass: as authored, with traffic (pattern 4), and two more. With traffic in pattern 14, and with Skip ahead,
the car stands 55.4 s and 51.6 s at the St Andrews roundabout's lights on Crowley Way, over the 47 s the test allows. It
waits out a whole red with nothing to decide. Otherwise both runs pass: no faults, nothing hit or met, every pause as
depicted.

**Not fixed: an engine limit.** The runner changes red lights for the car after 12 s when no challenge is about them
(`src/decision/runner.ts`, the lights hold). Here the Crowley crossing challenge is still in hand, because it holds the
crossing's lights and runs until the car is through the roundabout, so the roundabout's own lights never change for it.
Fix needed in the engine: let a red the car has stood at for 12 s change when the challenge in hand is about other
lights, or is already past them. Ending the challenge before the roundabout would cancel the signal for the third exit
before the car reaches it.

Fixed on the way. In traffic (pattern 14) the car and a car waiting in Merebank Road's arm stood face to face at the
right turn out of it on the way back, until the drive ran out. That turn is now kept clear of traffic from the Kings
Weston Lane lights until the car is round it (`quietUntil`). The Crowley Way approach to the roundabout is also kept
clear from the Avonmouth Road mini-roundabout on, so the car does not queue there behind traffic.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn right, please.", "At the end of the road, turn left, please.", "At the
roundabout, take the second exit, please.", "Pull up on the left at a convenient place, please.", "Move off when you're
ready, please.", "Follow the road ahead, please.", "At the traffic lights, turn right, please.", "Take the next road on the
right, please." Route 2: "When you're ready, drive out of the test centre and turn left, please.", "At the roundabout,
take the fourth exit, that's to the right.", "At the end of the road, turn right, please.", "Pull up on the left at a
convenient place, please.", "Move off when you're ready, please.", "At the mini-roundabout, turn left, please.", "At the
roundabout, take the third exit, please.", "At the traffic lights, turn right, please."
