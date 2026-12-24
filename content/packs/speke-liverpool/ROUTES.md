# Speke (Liverpool) decision route

**Evidence weak**: 59% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 81) from the Speke (Liverpool) test
centre, Unit 3 Dakota Business Park, Skyhawk Avenue, Speke, Liverpool L19 2QR (gov.uk's centre finder, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/speke-liverpool-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** The centre is a unit of Dakota Business Park on Skyhawk Avenue, behind the park's gate; Skyhawk
Avenue's end on Banks Road is the only way out. The drive starts on Skyhawk Avenue 95 m from Banks Road
(417.6, 10.1 in the scene) and ends on Skyhawk Avenue 80 m in from Banks Road.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Banks Road 15, Speke Road 15, Speke Hall
Avenue 13, Dunlop Road 12, Church Road 10, Hunts Cross Avenue 10, Woolton Road 10, Speke Hall Road 9), counted by name
on the centre page; no trace was opened. So every road is *likely*, none *confirmed*. YouTube and instructors' pages
were not searched in the time box (*to do at the owner's review*).

## Banks Road and Window Lane (scene `speke-liverpool-route-1`, 2.4 km)

North-west out of Skyhawk Avenue, left on to Banks Road, south-west past Blackburne Street (pulling up and moving off
just past it), left at the Banks Lane mini-roundabout, along Windfield Road, right into York Street, round the bend
into Window Lane, right on to Banks Road, south-east along it and ahead at the Banks Lane mini-roundabout, past
Blackburne Street again, and right into Skyhawk Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Skyhawk Avenue on to Banks Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Banks Road, past Blackburne Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Right turn: Windfield Road into York Street | A pedestrian crossing the mouth of York Street | Mirrors, signal right, position; wait; check in, go |
| 5 | Pedestrian stepping out: York Street | A pedestrian crossing from the left | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Window Lane on to Banks Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Mini-roundabout, ahead: Banks Road at Banks Lane | A grey car from Banks Lane, on the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Banks Road into Skyhawk Avenue | A red car coming along Banks Road | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (6), the pull-up and move-off pair (2, 3), a right turn with someone crossing
the side road (4), a pedestrian stepping out (5), a mini-roundabout (7), a right turn across oncoming traffic (8).
**Not here: lights, a large roundabout and a pedestrian crossing.** The only lights in reach are the big ones where
Banks Road meets Speke Road, the A561 dual carriageway, 170 m north-east of Skyhawk Avenue; the nearest roundabouts
are on Speke Road beyond them; and the scene has no zebra (the one marked crossing on the way, the island on Banks
Road by Blackburne Street, is uncontrolled). This batch's brief keeps routes off dual-carriageway turns and big
signalled junctions where the evidence allows. **For a later route, once the engine can drive it: the Speke Road
lights, Speke Road and Speke Hall Avenue**, which every trace or nearly every trace uses.

**The mini-roundabout twice.** The Banks Lane mini-roundabout is driven both ways: left into Banks Lane going out (not
assessed: nothing comes from the right there), and ahead along Banks Road coming back, with Banks Lane on the right.

**Two right turns.** 4 and 8 are both right turns off a road, with different road users: someone on foot in the mouth
of the side road (4), and an oncoming car (8).

**Examiner wording.** "Pull up on the left at a convenient place" is said just after the turn at Blackburne
Street, 62 m before the stop. "At the end of the road, turn right" for
Banks Road is said on Window Lane 100 m before the give way line. "At the mini-roundabout, follow the road
ahead" is said 235 m before it, by Priory Street: early, so that Banks Road from there to the mini-roundabout is the
challenge's own (see the drive, below); no other mini-roundabout or turn the learner could take it for lies between. "Take the next road on the right" for York Street is said 70 m
before the turn, after Banks Way (on the left); for Skyhawk Avenue, 50 m before the turn, after Logfield Drive (on the
left): close for 30 mph, as the checker's 300 m spacing leaves no earlier place the learner could not mistake. The turns that are driven, not assessed (left
at the mini-roundabout into Banks Lane, the bend from York Street into Window Lane), have no spoken direction.

**The pull-up** is on Banks Road between Blackburne Street and the mini-roundabout, on the straight 73 m past the
junction, where the left kerb is clear and the cars parked opposite leave the cyclist room to pass. (It was 40 m past
the junction, still on the bend.)

**Known junctions** (2 of 8, *our reading*: the source names roads, not junctions): Skyhawk Avenue's end on Banks
Road, where the centre's road meets the road on every trace (1 and 8). The Speke Road lights, the other known
junction, are not on this route.

**The 50% bar, honestly.** The checker's 59% is Banks Road (1221 m) plus Skyhawk Avenue (173 m). Banks Road is on all
15 traces, but the page does not say which parts: the 170 m from Skyhawk Avenue to the Speke Road lights must be on
every trace, while the 1 km west of Skyhawk Avenue that this route uses is *our reading* (Church Road, on 10 traces,
is at Banks Road's far west end, so the western part is probably used by many, but that is not shown). Skyhawk Avenue
is counted as the centre's own road, also on our reading. Without Skyhawk Avenue the share is 50%; counting only the
part of Banks Road that every trace must use, it would be far below the bar.

**Off the traced roads.** Windfield Road (287 m), York Street (378 m), Window Lane (326 m) and Banks Lane (26 m), 41%
of the length, are on no trace's list of most-used roads; they are the nearest way round without a manoeuvre.

### Checker

`node tools/centres/check_route.mjs speke-liverpool-1`: 2.4 km; **59%** on likely roads (Banks Road 1221 m, Skyhawk
Avenue 173 m; off them York Street 378 m, Window Lane 326 m, Windfield Road 287 m, Banks Lane 26 m); 2 of 8 at known
junctions; spacing met (closest 302 m, the pull-up and move-off pair aside); the review checks (next-road order, gaps,
the road user waited for) met. All rules met.

### Drive

`ROUTES=speke-liverpool-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (22 December 2026): **6 of 6** at
the fourth drive (the authoring rules; the way clear of parked cars; the right answers with no traffic; traffic
patterns 4 and 14; Skip ahead). **Listed.**

Fixed on the way (in the route):

- First drive, 4 of 6. On Banks Road coming back, by Vesuvian Drive, a car parked on the left leaves no room to meet
  traffic: with traffic (pattern 4) a car creeping past came within 0.17 m, and with Skip ahead the car stood 54 s
  there. Banks Road from there to the mini-roundabout was put in the mini-roundabout challenge's quiet circles.
- Second drive, 5 of 6. With traffic (pattern 4) a background car ahead of the car led it on to the mini-roundabout
  and met the grey car there. The direction for the mini-roundabout is now given by Priory Street, 235 m before it,
  and the circles start at Aston Street, so no car comes out of a side road ahead of the car once it is on Banks
  Road; Window Lane was put in the circles of the right turn out of it (a car coming round the cars parked there had
  stood 0.36 m from the car).
- Third drive, 5 of 6. With traffic (pattern 14) the car stood 135 s at Blackburne Street on the way back. The
  circles had been carried on east of the mini-roundabout nearly to that junction (for the cars parked on the left
  there); why the car stood was not found, and with those circles taken out again it does not. So Banks Road between
  the mini-roundabout and Blackburne Street is open road, with cars parked on its north side: *an owner's review
  should watch that stretch with traffic*.

**Skip ahead.** The drive test passes with Skip ahead offered at least once (the first drive counted 4 skips; the
quiet circles added since take away the one before the mini-roundabout). Open road, outside every challenge's quiet
circles, is left on Banks Lane and Windfield Road, on York Street, and on Banks Road between the mini-roundabout and
Skyhawk Avenue.

**Not fixable in the route.** The planned way ends 80 m past the last junction taken whatever the last point given
(`planThrough`), so the drive ends on Skyhawk Avenue 15 m short of where it starts.

**New examiner sentences**: none (all seven directions have clips).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
