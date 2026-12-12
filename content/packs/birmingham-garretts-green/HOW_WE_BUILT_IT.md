# How the Birmingham (Garretts Green) routes were built

Batch 2, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Isleworth route
(`../isleworth-fleming-way/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed
to roads and junctions; the route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now

gov.uk's "Check which driving test centres you can move your test to" (updated 15 October 2026) lists Birmingham
(Garretts Green) as a current centre; the gov.uk centre finder could not be reached from this machine. OpenStreetMap has
the DVSA Driving Test Centre building on Granby Avenue, B33 0SD, at the given position. Its way in is a gated service
road off the south-east end of Granby Avenue (way 849430648), private in the map: its access tag is dropped in our copy
and it is added to the scene by its id. The route starts on it facing Granby Avenue and ends on it by the car park.

## 2. Read the evidence, then choose

`content/sources/pass2/birmingham-garretts-green-evidence.json`: 0 confirmed and 95 likely roads plus 13 likely
junctions, from ten turn-by-turn lists by one undated author (drivingtesttips.biz; intensivelessons.co.uk copies them).
The centre has not moved, so the lists' leaving and returning (right out on to Granby Avenue, right or left on to
Garretts Green Lane, back by Granby Avenue) fit the map. They were read for road and junction names only; the route
copies none of them, and no stretch follows a list's order beyond what the roads force.

The choice: a loop north, east and south of the centre, taking the Meadway roundabout and the Mackadown Lane lights
(named in most lists), Mackadown Lane for the pull-up, the signal crossing on The Radleys, Kenmure Road's end for the
emerging left turn, and the Mickleton Avenue mini-roundabout on the way back (95% on the evidence's roads).

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2200 m, 6 x 6 tiles), the centre's fixes applied,
then the scene from it, 2.2 km square round the loop's middle:

```
python3 -I tools/centres/fetch_osm.py gg.osm 52.47262 -1.7713 2200 6 --patches content/packs/birmingham-garretts-green/osm-patches.json
node tools/scenes/build_scene.mjs birmingham-garretts-green-route-1 "Birmingham (Garretts Green)" 52.472395 -1.775355 1100 gg.osm 52.472889,-1.771669 52.472458,-1.772259 849430648
```

## 4. Plan the line, probe it, script the road users

As Isleworth: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, side roads and parked cars by metres along it, and each road user's path planned on the scene's roads
(parked cars eased round), or a road's centreline offset into its lane. What the map and the plan changed:

- **Mackadown Lane under the low bridge** is two short unnamed ways the planner would not route through (it went round
  by Tile Cross Road and Bell Lane): named in `osm-patches.json`.
- **The unnamed road beside the way in** (19 m away) satisfied the last through point first, so the plan ended on it:
  the point is placed just off the way in, on the far side.
- **Granby Avenue's car from the right** (south-east bound) is eased round the car parked 35 m short of the way out; the
  car from the left starts at the end of Granby Avenue, 50 m from the way out, so it is set going 3 s after the car
  nears the line, to come after the orange car.
- **The cyclist** passing the car at the kerb on Mackadown Lane runs in its lane and out to 1.2 m right of the
  centreline round the car (pulled 0.5 m in), then back.

Following the last batch's lessons, every road user a pause waits for is set going from close in, as the car comes to
its stop, and the first decision at the roundabout, the lights, Kenmure Road and the mini-roundabout is taken stopped
at the line or in the junction; road users' paths end soon after their moment; Kenmure Road, Admington Road and
Mickleton Avenue (narrow, cars parked along one side) are kept quiet from the crossing until the car is out on
Garretts Green Lane (`quietUntil`).

## 5. Drive it headless

One drive without traffic (`decisionDrive.ts`'s `drive`, 3 minutes): passed, every pause as depicted. Found and fixed
after it, checked against the planned line (bollard clearance and the car's footprint on the carriageway), not driven
again:

| Found | Fix |
|---|---|
| The car touched the bollard on the splitter island at the Meadway roundabout's way in from Garretts Green Lane, and at the Church Road roundabout's way in from The Radleys | Its line kept 0.8 m left on the way in (a `shift`): 1.87 and 1.86 m from the bollards, from 1.36 and 1.26 |
| Turning left from Granby Avenue into the test centre, a wheel went on the footway at the inside corner | Its line swings 0.8 m wider there (a `shift` to the right) |

The full drive test (main session), first run: as authored and without traffic passed; then fixed, not driven again:

| Found | Fix |
|---|---|
| Pattern 4: a car coming the other way up Mackadown Lane squeezed past the car (0.08 m) as it stood beside a parked car | Mackadown Lane from Meadway to the low bridge kept quiet (`quietUntil` on the Meadway roundabout challenge, which has no lights, so the Mackadown Lane lights are not held all that while) |
| Pattern 14: the car stood for good at the Meadway roundabout's line: traffic queued on the black car's start, so it never set off | Its path starts 100 m back along Meadway, off the queue at the way in, set going as the direction is given (paced to come round as the car stops); and the engine now retires traffic standing 8 s on a road user's start |
| Skip ahead: traffic waiting on the ring's east side stood in the challenge's quiet circles | The circles at the way in and the ring's north-east side trimmed to 12 m |

## Still to do

The full drive test; then played in the app and every paused picture checked (camera angles are first choices), then
staging and the owner's drive. Shared changes for the app (a button in `sim/index.html`, the voice clips for new
directions, the sources in `public/legal/credits.html`) are listed in the build report.

## Route 2 (December 2026)

The owner's decision of 8 December 2026: every centre gets a second route (`../ROUTE2_BUILD_BRIEF.md`), a different
drive from the same test centre. Same evidence, same method.

**Choosing.** Granby Avenue is the only way in and out, so route 2 shares it with route 1 and parts at its end. Route
1 takes the junctions east of Garretts Green Lane; route 2 takes the west side the lists also name (Meadway west,
Queens Road, Sedgemere Road) and comes back by the Sheldon Heath Road roundabout and the right turn into Granby
Avenue. On Meadway west three features come within 350 m (the small Holbeach Road roundabout, the signal crossing and
the Sheldon Heath Road lights): only the crossing is a challenge, and the Queens Road lights, 520 m on, are the lights
challenge. No emerging left fits this loop (route 1 has one); `ROUTES.md` says why.

**The scene.** The same download (with route 1's fixes), a new 2.4 km scene 250 m west of route 1's, so that the
Queens Road mini-roundabout is well inside it (in a first build, 2.2 km square, it sat on the edge):

```
node tools/scenes/build_scene.mjs birmingham-garretts-green-route-2 "Birmingham (Garretts Green)" 52.472844 -1.786416 1200 gg.osm 52.472889,-1.771669 52.472458,-1.772259 849430648
```

**Plan, probe, script.** As route 1: the car's way planned through points, a probe listing stop lines, crossings,
roundabouts and the parked cars along it by metres (with the side they are on), the road users' paths planned on the
scene's roads. Two things learned again: a road user whose points all lie on its starting road turns off at random at
the first junction (the car down Garretts Green Lane went into Granby Avenue), so its plan is given a point on a road
past a later junction and then cut; and the cyclist's path is the car's own way moved across the lane (out to 1.2 m
right of the centreline round the car pulled in, then back).

**Drive without traffic** (`decisionDrive.ts`'s `drive`, 2 minutes):

| Found | Fix |
|---|---|
| After the Queens Road lights the car stood for good on Queens Road, held at a red stop line facing it: the arm's signal is mapped mid-road with no direction, so the scene had a line both ways | The node tagged `traffic_signals:direction=backward` (for traffic coming up Queens Road) in `osm-patches.json`; scene rebuilt |
| The car touched the splitter-island bollards on the way in to and out of the small Holbeach Road roundabout (turning left round its south side, its line cut in to them) | Kept 0.8 m left there (`shift`s) |
| At the Sheldon Heath Road roundabout it touched the bollard on the way in from Garretts Green Lane, and put a wheel on the kerb on the way out | Kept 0.8 m left on the way in and 0.6 m right on the way out |

Then: a pass, all 16 pauses as depicted (each road user within 0.15 m of its point), nothing touched, nothing off the
carriageway, no red light run; closest scripted road user the grey car going past the car waiting to turn into Granby
Avenue, 2.52 m.

**Drives with traffic and Skip ahead** (the same harness, then the full drive test):

| Found | Fix |
|---|---|
| Pattern 4: on Sedgemere Road a car coming the other way met the car face to face (0.31 m), and one waiting to let it by held it up 70 s | Sedgemere Road and Cockshut Hill kept quiet from the Queens Road mini-roundabout until the car nears the pull-up (`quietUntil`) |
| Pattern 14: at the end of Granby Avenue a car coming the other way crept past the car 0.2 m off | The last 250 m of Granby Avenue kept quiet until the car is in the way in |
| The drive test's parked-car check: the cyclist's line ran within 1.2 m of the cars parked along Cockshut Hill | The cyclist rides the middle of the lane (0.6 m further out) up to and after the car |

`CENTRE=birmingham-garretts-green ROUTES=birmingham-garretts-green-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`:
all 6 pass.

## Routes 3 and 4 (December 2026)

The owner's decision of 11 December 2026: two more routes per centre (`../ROUTE34_BUILD_BRIEF.md`), each a different
drive from every route before it, to the owner's review standard and the bar for new routes (80% on the evidence's
roads, 4 of 8 at known junctions).

**Evidence.** routepov.com's centre page (38 recorded test traces; road counts) was read and added as `s5`; with
drivingtesttips.biz it confirms Garretts Green Lane, Granby Avenue, Meadway, East Meadway, Chester Road, Cooks Lane and
Sheldon Heath Road. FSK Driving has no page for this centre. Ten YouTube test-route videos were found but could be read
by title only (bot check); they are recorded as `s6` on with no roads. Details in `ROUTES.md`.

**Choosing.** Granby Avenue is still the only way in and out. Route 1 takes Meadway east and The Radleys, route 2 Meadway
west and Queens Road. Route 3 goes north and east on the roads the recorded tests use most after Meadway (East Meadway,
Cooks Lane's lights) by Mirfield Road, the Lea Village roundabout and Kitts Green Road, and back by Shirestone Road, St
Giles Road and the Meadway roundabout. Route 4 is the first to leave Granby Avenue left: south on Garretts Green Lane, a
loop of Hengham Road, Billingsley Road and Averill Road (all on the route lists) from the Sheldon Heath Road roundabout,
and back. Route 3's first version had the Heynesfield Road mini-roundabout as challenge 2 (3 of 8 at known junctions);
it was swapped for the East Meadway lights, a known junction 200 m on, to meet the new bar.

**The scenes.** One download, larger than the first (half 2600 m), with the centre's fixes; two new scenes. Route 3's is
2.5 km square, 600 m north of route 1's; route 4's 2.1 km square, 680 m south-west of it (a first build centred further
south left the end of Granby Avenue outside the scene). No new map fixes were needed.

```
python3 -I tools/centres/fetch_osm.py gg.osm 52.47262 -1.7713 2600 6 --patches content/packs/birmingham-garretts-green/osm-patches.json
node tools/scenes/build_scene.mjs birmingham-garretts-green-route-3 "Birmingham (Garretts Green)" 52.47801 -1.7713 1250 gg.osm 52.472889,-1.771669 52.472458,-1.772259 849430648
node tools/scenes/build_scene.mjs birmingham-garretts-green-route-4 "Birmingham (Garretts Green)" 52.46723 -1.78089 1060 gg.osm 52.472889,-1.771669 52.472458,-1.772259 849430648
```

**Plan, probe, script.** As routes 1 and 2. Things learned:

- **Through points within 20 m of a road.** The planner counts a point as passed only within 20 m of the road; points
  put by eye from the map were snapped to the nearest centreline first.
- **The Lea Village roundabout from Lea Hall Road** could not be planned (its south arm); route 3 reaches it by Meadway
  and Mirfield Road, as the source's turn ("Mirfield Road roundabout right into Lea Village") does.
- **A road user whose points all lie on its first road** turns off at random: its plan is given a point on a road past
  a later junction and then cut (the car along St Giles Road, given a point on Bell Lane; Hengham Road's car, which
  went into Billingsley Road, given a point on Milstead Road).
- **Route 4's right turn into Billingsley Road was dropped**: the oncoming car on Hengham Road, eased out round the cars
  parked on its side, came within 1.3 m of where the car would wait. The Sheldon Heath Road roundabout's fourth exit is the
  challenge instead.

**Drives (route 3).**

| Found | Fix |
|---|---|
| The car touched the splitter-island bollards on the way in to the Meadway roundabout from Garretts Green Lane (as routes 1 and 2), into the Lea Village roundabout from Mirfield Road and into the Kitts Green Road roundabout from Lea Village | Kept 0.8 m left on each way in (`shifts`) |
| Leaving the Lea Village roundabout on to Lea Village, the line ran between the kerb at the corner and the splitter's bollard with too little room either side: the car went on the pavement, or, moved over, touched the bollard | Moved 0.6 m right coming off the ring and 0.5 m left once past the corner, the two kept apart (`shifts`) |
| The car stood for good just past the East Meadway lights: their line on East Meadway is mapped both ways, so leaving the junction it met a red that only the whole set's green clears | The whole set held green once the pedestrian is across (`lightsAll`) |
| Pattern 4: the car went on the pavement for a moment leaving the Meadway roundabout on to Garretts Green Lane (moving the line either way put it on the kerb or into the splitter's bollard) | The way out kept clear of traffic (a quiet circle on the challenge at that roundabout), the line left as planned |

`ROUTES=birmingham-garretts-green-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 pass.

**Drives (route 4).**

| Found | Fix |
|---|---|
| The car went on the pavement leaving the Sheldon Heath Road roundabout into Hengham Road (0.8 m right put it on the splitter's bollard) | Moved 0.4 m right off the ring (`shifts`) |
| The same leaving it on to Garretts Green Lane south-west, on the way back (moving left made it worse) | Moved 0.4 m right (`shifts`) |
| Pattern 14: the red car coming round the roundabout on the way back was held up by background traffic on Garretts Green Lane south-west and came 3.3 m from where it was to be | That arm kept clear of traffic while the challenge is in hand (quiet circles) |
| Pattern 4: the car stood 118 s on Hengham Road on the way back: parked cars down one side leave room for one way at a time, and traffic came the other way | Hengham Road kept clear of traffic from the end of Averill Road to the roundabout (`quietUntil` and quiet circles on challenge 6) |
| Patterns 4 and 14, and Skip ahead: the red car of challenge 7, paced from Garretts Green Lane south-west through traffic, was 3.6 to 6 m past its point when the moment came | Set going as the car comes to the line, 21 m short of its point, at 5 m/s (a car on the ring); Hengham Road's last 100 m kept clear of traffic |
| Skip ahead: the green car of challenge 2, set going from the Sheldon Heath Road roundabout, passed traffic queued at its entry | Its path starts 90 m up Garretts Green Lane; that stretch kept clear while the challenge is in hand |
| Skip ahead: the grey car of challenge 8, from the far end of its path in Mickleton Avenue, met traffic crossing there | Its path starts 45 m further on (cut 75 m on, the moment came with traffic on the mini-roundabout) |

`CENTRE=birmingham-garretts-green ROUTES=birmingham-garretts-green-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 pass.
