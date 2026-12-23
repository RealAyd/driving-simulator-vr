# Bury (Manchester) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 59) from the Bury (Manchester) test
centre, Smith Street, Bury BL9 6HH (gov.uk's centre finder could not be read from this machine: *to recheck there*).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/bury-manchester-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces from Smith Street (Brook Street 15 of 15, Bell Lane 14, Taylor Street 8,
Peel Way, Walmersley Road and Wash Lane 7, Bolton Street and Manchester Road 6), and a turn-by-turn route list
(drivingtesttips.biz, routes 1 to 9; routes 1 to 5 dated 2016), which leaves the centre left on to Smith Street and
right on to Brook Street, and comes back by Taylor Street, right into Kenyon Street, Brook Street and right into Smith
Street. Confirmed (both sources): Smith Street, Brook Street, Bell Lane, Taylor Street, Wash Lane, Walmersley Road, Peel
Way, Bolton Street, Manchester Road. Likely (one): Geoffrey Street, Kenyon Street, Parsonage Street, Rochdale Old Road,
and the junctions the route lists name. Willow Street is named by neither.

**Start and finish.** On Smith Street, by the centre's gate (53.5996, -2.2867), facing Brook Street; the drive comes
back up Brook Street from Kenyon Street and finishes on Smith Street. Both sources call the street Smith Street (the
address, and the route lists' "DTC left Smith St, right Brook St, left Geoffrey St"), but it has no name on the map (a
short service way east off Brook Street to a gate): by the owner's rule for unnamed ways into a centre it is named
"Driving Test Centre" in `osm-patches.json`, so its street plate reads Driving Test Centre and the app's text calls it
"the test centre's road". The car park behind the gate is private on the map and is not driven. *To confirm on site.*

## Bell Lane and Wash Lane (scene `bury-manchester-route-1`, 3.1 km)

Out of Smith Street, right on to Brook Street, left into Geoffrey Street, left at the mini-roundabout down Taylor Street
and Brook Street to the Bell Lane lights, left along Bell Lane and ahead at the Parsonage Street mini-roundabout, right
into Willow Street, right on to Wash Lane, ahead at the Parsonage Street lights and the Bell Lane lights, up Brook Street
and Taylor Street, right into Kenyon Street, left on to Brook Street and right into Smith Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, right turn: the test centre's road (Smith Street) on to Brook Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, left turn: Brook Street on to Bell Lane | Lights at red, then green | Mirrors, signal left, slow; wait at the line; look both ways, go |
| 3 | Mini-roundabout, ahead: Bell Lane at Parsonage Street | A blue car from Parsonage Street, on the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Right turn across oncoming traffic: Bell Lane into Willow Street | A silver car coming the other way, turning into Willow Street | Mirrors, signal right, position; give way; look into the road, go |
| 5 | Pull up on Willow Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian crossing: the signal crossing on Wash Lane by Pine Street | A pedestrian crossing (lights red) | Interior mirror, slow; wait at the line; look both ways, go |
| 8 | Emerging, left turn: Kenyon Street on to Brook Street | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |

Examiner's directions, word for word: 1 "At the end of the road, turn right, please." 2 "At the traffic lights, turn
left, please." 3 "At the mini-roundabout, follow the road ahead, please." 4 "Take the next road on the right, please."
5 "Pull up on the left at a convenient place, please." 6 "Move off when you're ready, please." 7 "Follow the road ahead,
please." 8 "At the end of the road, turn left, please."

Challenge places (lat, lon): 1 at 53.599587, -2.286801; 2 at 53.597285, -2.287287; 3 at 53.597309, -2.281733;
4 at 53.597953, -2.275296; 5 at 53.595247, -2.276031; 6 at 53.594956, -2.276125; 7 at 53.594156, -2.280438;
8 at 53.599310, -2.286948.

**The mix**: emerging right (1) and emerging left (8), traffic lights (2), a mini-roundabout (3), a right turn across
oncoming traffic (4), the pull-up and move-off pair (5, 6), a signal crossing with its lights (7). **Not here: a large
roundabout.** The map has none within the loop: the roundabouts the route lists name (Angouleme Way and Rochdale Road, Market Street,
Bury New Road) are on or south of the A58, 700 m and more the other way, and the Peel Way and Walmersley Road junction
is a set of signalled one-way links. Driven with no challenge (too close to the ones beside them, or kept for a second route): the left turn into
Geoffrey Street and the left at the Taylor Street mini-roundabout (within 200 m of the start), the two signal crossings
on Bell Lane, the two mini-roundabouts on Willow Street, the right turn out of Willow Street on to Wash Lane, the
Parsonage Street lights and the Bell Lane lights on the way back (ahead at both), the right turn from Taylor Street into
Kenyon Street, and the right turn into Smith Street at the end.

**The mini-roundabout (3).** The blue car comes out of Parsonage Street, on the right, and turns right, across the
car's way in, then left into Chesham Place, 25 m on, off the car's way.

**The right turn (4).** The silver car comes the other way along Rochdale Old Road and turns left into Willow Street
ahead of the car (and off into Craven Street at the next mini-roundabout): the learner gives way to it. The direction is
given after Deal Street, the road on the right before Willow Street.

**The pull-up**: on Willow Street southbound, about 50 m past Poplar Avenue (on the left), between two cars parked at
the kerb, before Maple Avenue (on the right); the bus stops are 65 m back and 130 m on, no zig-zags.

### Checker

`node tools/centres/check_route.mjs bury-manchester-1`: 3.1 km; **78%** on confirmed or likely roads (Wash Lane, Bell
Lane, Taylor Street, Brook Street, Geoffrey Street, Kenyon Street; Willow Street, 556 m, is not named, and the 57 m of
Smith Street, "Driving Test Centre" in the scene, are not counted);
4 of 8 at known junctions (1 at Smith Street and Brook Street, 2 at the Brook Street lights at Bell Lane, 3 at the Bell
Lane mini-roundabout at Parsonage Street, 8 at Kenyon Street and Brook Street, 29 m from the first: the checker counts
it at Smith Street and Brook Street); spacing met. All rules met, with the review checks ("next road" wording, gaps
marked unsafe, the road user reaching the car's way).

### Drive

`ROUTES=bury-manchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (22 December 2026, after the last
change to the route): **6 of 6 passed** in 516 s (the eight challenges and the authoring rules, the plan, the drive with
the right answers, traffic patterns 4 and 14, and Skip ahead).
