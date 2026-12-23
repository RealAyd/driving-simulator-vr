# Greenford (Horsenden Lane) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 78) from the Greenford (London) test
centre, 96 Horsenden Lane North, Greenford UB6 7QH (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/greenford-horsenden-lane-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** The centre is the building at number 96, on the west side of Horsenden Lane North; its way out is the
unnamed service road that meets Horsenden Lane North 45 m south of Robin Hood Way (named "Driving Test Centre" in the
scene, `osm-patches.json`). The drive starts on it, 30 m from Horsenden Lane North (51.54976, -0.33086), and ends on it
(51.54971, -0.33097). *Our reading* of the map: the candidates' cars were not seen on imagery.

**Evidence.** One source names roads: routepov.com's 8 recorded traces (Greenford Road 8, Horsenden Lane North 8,
Melville Avenue 6, Whitton Avenue East 6, Western Avenue 5, Harrow Road 4, Berkeley Avenue 3, Elton Avenue 3), counted
by name on the centre page; the traces themselves were not opened. So every road is *likely*, none *confirmed*.
fskdriving.co.uk could not be reached from this machine (*to recheck*). YouTube lists Greenford test route videos; only
their titles were read, and they name no roads (their chapters name themes: roundabouts, width restrictors, a hill
start, a dual carriageway).

## Whitton Avenue East and Greenford Road (scene `greenford-horsenden-lane-route-1`, 3.3 km)

Left out of the centre up Horsenden Lane North, ahead into Melville Avenue, right on to Whitton Avenue East, right at
the mini-roundabout into Rosewood Avenue, right into Robin Hood Way, right on to Horsenden Lane North, Melville Avenue
again, left on to Whitton Avenue East, over the signal crossing, left at the lights on to Greenford Road, over the
zebra, left at the lights into Horsenden Lane North, right at the end by Melville Avenue, and right into the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left on to Horsenden Lane North | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: Melville Avenue on to Whitton Avenue East | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Mini-roundabout, right (third exit): Whitton Avenue East into Rosewood Avenue | A red car from Rosewood Avenue, on the right, going over to The Rise | Mirrors, signal right; look right, give way; look right, go |
| 4 | Signal crossing on Whitton Avenue East, by Ridding Lane | The lights at red, a pedestrian crossing from the left | Interior mirror, slow down; wait; look both ways, go on green |
| 5 | Zebra crossing: Greenford Road, south of Whitton Avenue | A pedestrian crossing from the left | Interior mirror, slow down; wait; look both ways, go |
| 6 | Pull up on Horsenden Lane North, past Sherwood Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Horsenden Lane North into the test centre | A silver car coming up Horsenden Lane North | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (2), a mini-roundabout (3), lights (4, at a signal crossing), a pedestrian
crossing (4, 5), the pull-up and move-off pair (6, 7), a right turn across oncoming traffic (8). **Not here: a large
roundabout.** The scene has none; the nearest are on Western Avenue and at Sudbury, off this route.

**Driven, not assessed** (each within 300 m of a challenge, or a place the route passes more than once): the zebra on
Horsenden Lane North north of the centre (not in the scene, below), right out of Rosewood Avenue into Robin Hood Way,
right out of Robin Hood Way, left out of Melville Avenue the second time, the Greenford Road lights at Whitton Avenue
(a split junction, taken by its left slip) and at Horsenden Lane North (left), and right at the end of Horsenden Lane
North's west arm by Melville Avenue. No direction is spoken for these: the car takes them.

**Real layout.**
- The mini-roundabout has four arms in the scene as on the road (Whitton Avenue East twice, The Rise, Rosewood Avenue):
  from the west, Rosewood Avenue is the third exit, said as "turn right".
- The zebra crossing on Horsenden Lane North 70 m north of the centre is not in the scene: on the map it sits at the join
  of two ways, where the scene builder places no crossing. *Needs the scene builder (`tools/`, engine) to place a
  crossing at a way join*; the route assesses nothing there meanwhile.
- The signal crossing on Whitton Avenue East has its lights and stop lines in the scene; its studs are not drawn (the
  same way-join limit).
- The centre's way out is drawn as a two-way road 5.6 m wide named "Driving Test Centre".

**Known junctions** (the checker counts 6 of 8; all *our reading*: the source names roads, not junctions): the centre's
way out on Horsenden Lane North, where every trace starts and ends (1, 8); Melville Avenue's end on Whitton Avenue East,
where two traced roads meet (2); the mini-roundabout on Whitton Avenue East (3: the source does not say the traces reach
it). Challenges 4 and 5 are counted because their direction is said at a known junction (Melville Avenue's end, the
Greenford Road lights); their hazards are 100 m and 135 m beyond it, on traced roads. Counted strictly, 4 of 8.

### Checker

`node tools/centres/check_route.mjs greenford-horsenden-lane-1`: 3.3 km; **80%** on likely roads (Horsenden Lane North
1027 m, Whitton Avenue East 743 m, Melville Avenue 472 m, Greenford Road 380 m; off them Robin Hood Way 315 m, Rosewood
Avenue 231 m, the centre's way 84 m); 6 of 8 at known junctions (above); spacing met (closest 339 m, the pull-up and
move-off pair aside); the review checks (next-road order, gaps, the road user waited for) met. All rules met.

### Drive

`ROUTES=greenford-horsenden-lane-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (22 December 2026): **6 of 6**
at the second drive (the authoring rules; the way clear of parked cars; the right answers with no traffic; traffic
patterns 4 and 14; Skip ahead). **Listed.**

The first drive was 5 of 6: the pull-up, then 28 m further on, drew the car in beside a car parked at the kerb (the way
clear of parked cars). Moved back to the 50 m of clear kerb before it, 65 m past Sherwood Avenue; nothing else changed.

Set before driving (in the route): the red car goes over the mini-roundabout 4.3 m from its middle, as the car's own
line does; the cyclist passes the car at the kerb 2.5 m from its middle (0.5 m over the centre line of a 6 m road);
quiet circles on each junction in hand and the approaches its road user comes along.

**Listed with**: the button, the centre's name, the route's evidence entry (the checker's `--json` output for this
route, added to `src/decision/routeEvidence.json`), `python3 -I tools/centres/centre_roads.py greenford-horsenden-lane`,
and this centre's entry in `public/integrations/centre-routes.json`, added by hand in the tool's shape (a full
`node tools/centres/centre_routes.mjs` run takes longer than this build had: *to regenerate after merging*).

**Examiner wording.** All eight directions are sentences already recorded; no new ones.
