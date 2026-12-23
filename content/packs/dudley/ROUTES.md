# Dudley decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 4) from the Dudley test centre, Newton
House, The Pensnett Estate, Kingswinford DY6 7YE (DVSA's postcode; gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/dudley-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** OpenStreetMap has the building, "Newton House", at the position we were given. Its car park is reached by
Second Avenue's western arm, which meets Second Avenue 85 m north of Dudley Road. 25 of routepov.com's 39 recorded
test traces start and end in that car park (52.50180, -2.15390): the route starts and finishes there.

**Evidence.** One source names roads: routepov.com's 39 recorded test traces (Dudley Road 39, High Street 36, Second
Avenue 27, Himley Road 21, Pensnett Road 17, Stourbridge Road 17, Stallings Lane 16, Cinder Road 14). YouTube has twelve
Dudley test route videos; their titles name only Pensnett and Kingswinford, and the watch pages answer this machine with
a bot check. drivingtesttips.biz has no Dudley page; intensivelessons.co.uk and Drive Johnson's give the address only.
So every road is *likely*, none *confirmed*. fskdriving.co.uk: not checked (FSK teaches in Greater Manchester only).

## First Avenue and Stallings Lane (scene `dudley-route-1`, 2.9 km)

Out of the car park by Second Avenue's arm, right down Second Avenue, left on to Dudley Road, left into First Avenue,
pulling up and moving off on First Avenue, left on to Stallings Lane (a dual carriageway), left into Second Avenue, past
cars parked along Second Avenue's west side, and right into the arm back to the car park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: emerging left, Second Avenue on to Dudley Road | A white car from the right, in the lane joined | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Left turn, someone crossing the side road: Dudley Road into First Avenue | A pedestrian crossing First Avenue's mouth | Mirrors, signal left; wait; look in, left mirror, go |
| 3 | Pull up on First Avenue, past Dandy Bank Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging left: First Avenue on to Stallings Lane | A red car from the right on the near carriageway | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Left turn, someone crossing the side road: Stallings Lane into Second Avenue | A pedestrian crossing Second Avenue's mouth | Mirrors, signal left; wait; look in, left mirror, go |
| 7 | Pedestrian stepping out: Second Avenue, between the cars parked on its west side | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Second Avenue into its arm to the test centre | A grey car coming up Second Avenue | Mirrors, signal right; wait; check the arm, go |

**The mix** (rule 4): emerging left (1, 5), turns with someone crossing (2, 6), the pull-up and move-off pair (3, 4), a
right turn (8), a pedestrian stepping out (7). **Not here: traffic lights, roundabouts, mini-roundabouts, emerging right
and a pedestrian crossing.** The estate's junctions have no lights and no mini-roundabouts; Dudley Road's one signal
crossing is 30 m from Second Avenue's end; the Brick Island and Tansey Green roundabouts on Stallings Lane are within
130 m of each other and of First Avenue's end, so none can be a challenge 300 m from the next; Stallings Lane is a dual
carriageway that the planner could not join by a right turn from Second Avenue. Second Avenue has cars parked along its
west side for most of its length, so a meeting with traffic coming the other way could not be staged (the oncoming car
has nowhere to go); the pedestrian stepping out between them replaces it.

**Known junctions** (3 of 8): Second Avenue at Dudley Road (1), Second Avenue at Stallings Lane (6), the test centre's
arm on Second Avenue (8), each *our reading* (two roads the traces use meet there).

### Checker

`node tools/centres/check_route.mjs dudley-1`: 2.9 km; **64%** on likely roads (Second Avenue 1063 m, Stallings Lane
409 m, Dudley Road 351 m; First Avenue 878 m is not named by the source); **3 of 8 at known junctions**; spacing met
(closest 310 m, the pull-up and move-off pair aside); the mix lacks the kinds above. All rules met.

### Drive

`ROUTES=dudley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **5 of 6**. The authoring rules, the planned
way clear of parked cars, the right answers, traffic pattern 4 and Skip ahead pass. **Traffic pattern 14 fails**: a
background car going south through the junction where Second Avenue's one-way pair rejoins, by the arm ("junction busy"),
meets the scripted grey car coming up the pair's west branch at scene (-131.7, 380.3). The pattern is seeded, so it
repeats. **Unlisted** (not in `src/decision/routes/index.ts`, no button) until that is fixed: the scripted car and
background traffic share that node; the fix is in the runner's handling of traffic there, or a different last
challenge.

Fixed on the way (in the route): the cyclist starts behind the car (ahead of it, it was held short of its point in the
car's way and the drive stood for good); it passes the car at the kerb 1.8 m out (1.5 m gave 2.0 m clearance, under 2.2);
quiet circles on Second Avenue south of the staggered junction (traffic met the car head on there, among the parked
cars) and at the side road off Stallings Lane at First Avenue's west arm (a car coming out met the car).

## 23 December 2026: listed

Changed: nothing changed on the route; the checker no longer takes the gaps in Dudley Road's central reservation for side roads. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
