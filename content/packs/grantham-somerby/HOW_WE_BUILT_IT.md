# How the Grantham (Somerby) route was built

A batch 2 centre (`../BATCH_BUILD_BRIEF.md`), one route, built by the steps in `tools/centres/README.md` and the
pilots' method (`../morden-london/HOW_WE_BUILT_IT.md`), to the template's rules (`../ROUTE_TEMPLATE_RULES.md`):
judgement first (`../EVIDENCE_PLAN.md` section 7). The route is in `ROUTES.md`.

## 1. Find the centre as it is now

The evidence first gave 52.90194, -0.58734: the NG31 7TX postcode point, at the A52 / B6403 junction at Cold Harbour.
A first build used a site mapped "Vehicle testing Station" 200 m south of it. The owner corrected that (16 November
2026): the centre is on Spitalgate Airfield, near Somerby Hill. On the map the airfield is the former Prince William of
Gloucester Barracks, north of Somerby Hill; every mapped way into it joins Somerby Hill (none joins the B1174, which is
1.5 km west). The route uses the old main gate, a one-way pair (183635670 in, 183635688 out), and the site road behind
it (183635698), built into the scene by id; it starts and ends on that road. The evidence file's `centre_position` and
`owner_check` record this. *To confirm with the owner.*

## 2. Read the evidence, then choose

`content/sources/pass2/grantham-somerby-evidence.json`: 2 confirmed roads (A52 Somerby Hill, the A1), 53 likely roads
and 7 junctions, almost all from one route list for the old Cecil Street centre in the town (s1, repeated by s2), and
an instructor's page on the new centre (s3: the A52, the A1, hill starts). The old-centre list counts for roads further
out, never for leaving and returning; its roads were read for names only and the route copies none of its routes.

From the airfield, Somerby Hill runs west down into the town's east side (the hill s3 names) and east to the Somerby
Hill roundabout. The route takes the whole mix from the roads the evidence names, in one loop:

- **Somerby Hill**: leaving the centre (a right turn on to a 50 mph road), and the pull-up and move-off on the hill.
- **Harrowby Road**: its one set of lights, at Sandon Road, the route list's "Harrowby Road lights", turning right
  across oncoming traffic into Beacon Lane; and its zebra on the way back.
- **New Beacon Road and Harrowby Lane**: the New Beacon Road mini-roundabout, the only roundabout on Harrowby Lane, so
  the route list's "Harrowby Lane roundabout", turning right; round by Uplands Drive, Tennyson Avenue and Shelley
  Avenue, the shortest loop back to Harrowby Lane, emerging left on to it.
- **The Somerby Hill roundabout**: the only large roundabout in reach. Nothing beyond it leads back to the town or the
  airfield, so the route goes all the way round it and back up Somerby Hill. This is the end of the route: the first
  build found the planner will not plan a turn back there in the middle of a 12 km route (its search stops at 12 km).
- Pairs too close to be two challenges: the Harrowby Lane zebra and the mini-roundabout (230 m), Harrowby Road's zebra
  and the Bridge End Road junction (190 m), the Somerby Hill crossing and the hill (150 m).
- The town-centre places (Wharf Road and Barrowby Road roundabouts, Belton Lane and Watergate lights) and the A1 are
  out of reach (`ROUTES.md`).

## 3. Build the scene

The map download (one area 4.1 km square round 52.907105, -0.605211, half-size 2050, in 25 tiles), then the scene, 3.1
km square (half-size 1550, so that it holds the airfield, the town's east side, the mini-roundabout and the Somerby
Hill roundabout):

```
python3 -I tools/centres/fetch_osm.py <scratch>/grantham.osm 52.907105 -0.605211 2050 5
node tools/scenes/build_scene.mjs grantham-somerby-route-1 "Grantham (Somerby)" 52.907779 -0.612656 1550 <scratch>/grantham.osm 52.900143,-0.611852 52.899604,-0.611837 183635698,183635688,183635670
```

No map fixes were needed. (The first build's two, for the B6403 at Harrowby Lane and the vehicle testing site's way
in, went with it.)

## 4. Plan the line, probe it, script the road users

As the pilots: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and parked cars by metres along it, give way lines worked out from where the car's front comes within a
metre of the main road's edge, and each road user's path planned on the scene's roads from a start through points (the
car pulled up at the kerb given room as a parked car). The red car's path up Somerby Hill is the car's own lane there
(planned on its own, it stopped short at the airfield's way in). Things to know:

- Uplands Drive is one way in the map that loops back on itself: the planner cannot turn from its end into its own
  middle, so the route goes round its south side to Tennyson Avenue.
- The planner searches 12 km at most: a route near that length that cannot be planned may just be too long.
- Planning points must be on the road (within 20 m), and a point near two parallel lanes cannot tell them apart: a
  turn back is made by the roads after it, not by a point on the way back.
- A road user waiting for a moment is safe to start early (it is held short of its point until the car is there); a
  late one is not.

## 5. Drive it headless

`ROUTES=grantham-somerby-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: the route with the right answers,
without traffic, with 30 background road users in two patterns (4 and 14), and with Skip ahead pressed whenever offered.
Tuning on the way (the first build's two routes included, where it applies):

| Found | Fix |
|---|---|
| A road user passing the car pulled up drove through it | Its path re-planned round the car where it really stops |
| A road user at a mini-roundabout, held by a signal crossing just before its point, came late, so an "on the move" decision came with the car stopped | Decisions at junctions with a signal crossing just before them taken at the line, stopped |
| A road user turned into a close ahead of the car on a narrow estate road and met background traffic there: all stood for good | Road users keep off the car's way on narrow roads; the estate roads kept clear of traffic while the car is on them |
| The oncoming car at the Sandon Road lights passed 2.2 m from the car waiting in the junction | The car waits 3 m further back |
| With traffic (pattern 4), on the way back down New Beacon Road a background car met the car at the Beacon Lane junction and a bus held it there for minutes | New Beacon Road and Beacon Lane kept clear of traffic from Shelley Avenue until the car is nearly at the lights |
| With traffic (pattern 14), the car stood at the mini-roundabout's line for good: the orange car it waits for never came (most likely a background car standing in its way along Harrowby Lane: not seen in the log) | Harrowby Lane kept clear from where the orange car sets off to the mini-roundabout |
| With Skip ahead, a bus queuing into the Somerby Hill roundabout on High Dike met the blue car going out | High Dike north and the relief road approach kept clear while the roundabout is in hand |
| With traffic (pattern 14), the brown car at the Sandon Road lights was 2.2 m past its point when the car, held up on the way, came to a stand in the junction | It is set going once the car is in the junction, 50 m short of its point |
| With traffic, a car coming the other way, queued south of the Harrowby Road zebra for the pedestrian, was inside the zebra's quiet circle when the scene stopped | The circle covers the zebra and the car's approach only |
| With traffic (pattern 14), a car coming out of Bridge End Grove met the move-off's cyclist turning in | Bridge End Grove's mouth kept clear until the cyclist is in; its path ends 30 m in |
| With traffic (pattern 14), a background cyclist already on Beacon Lane met the car at the New Beacon Road junction on the way back | Beacon Lane and New Beacon Road kept clear from the Sandon Road lights challenge on, out and back |
| With traffic, the Harrowby Road zebra's pedestrian, set going 115 m out, had walked 2 to 3 m past its point by the time the car (held up on the way) came to the zebra | Set going 24 m before the decision, as the car comes to the zebra |

## Still to do

Add the route to the home screen (`sim/index.html`) and the sources to `public/legal/credits.html` (shared files, not
touched), record the voice clips (`node tools/voice/make_voice.mjs`), play it in the app and look at every paused
picture, then staging and the owner's drive. Open items are in `ROUTES.md`.

## Route 2 (8 December 2026)

When the owner gave every centre two routes, route 2 was built by `../ROUTE2_BUILD_BRIEF.md`, the same steps as above.

**Choose.** Every way out is Somerby Hill, and the only large roundabout in reach (the Somerby Hill roundabout) is
route 1's, so route 2 goes the other way at the bottom of the hill: west into the town, to the evidence's "Wharf Road
roundabout" (the Wharf Road / London Road / St Catherine's Road lights) and back up the hill for the hill start the
evidence names. Two loops were tried first and dropped: Springfield Road and Huntingtower Road (no right turn into
Huntingtower Road on the map; the scene's network has no turn into it from Harlaxton Road either), and London Road,
Station Road East and Station Road the other way round (the planner took Commercial Road and Grantley Street instead).
The loop kept runs London Road, Wharf Road, Station Road and Station Road East.

**Scene.** A new download round the town and the airfield (`fetch_osm.py`, 52.907, -0.628, half 2300, 6 x 6 tiles),
no map fixes, then the scene 2.6 km square, centred so that it holds the airfield's way in with Somerby Hill to its east
(a first build, centred further west, ended the world just east of the gate):

```
python3 -I tools/centres/fetch_osm.py grantham2.osm 52.907 -0.628 2300 6
node tools/scenes/build_scene.mjs grantham-somerby-route-2 "Grantham (Somerby)" 52.903901 -0.627926 1300 grantham2.osm 52.900143,-0.611852 52.899604,-0.611837 183635698,183635688,183635670
```

**Line, probe, road users.** As route 1. Each car's path planned on the scene's roads; the white car on Somerby Hill
starts at the scene's edge, 200 m east of the gate, set going as the car comes down the airfield road. The grey car on
the hill, planned in the car's lane, is moved out 3.3 m (into the other lane) past the car pulled up. The pedestrians
walk straight lines across the crossings.

**Drive.** Found with single drives (`decisionDrive.ts`'s `drive`):

| Found | Fix |
|---|---|
| After the zebra the car stood for good, short of the pull-up | The pull-up's stop, moved 0.35 m to the kerb, lay nearer the way down Somerby Hill than the way up (the runner looks for a pause at the nearest point of the whole way): no shift, the stop on the way up's own line |
| With traffic (pattern 14, first test run: 4 of 6 passed), the car stood on the bend of the narrow one-way link from Wharf Road into Station Road (3 m wide, a signal crossing on it) with its middle over the kerb | Its line kept 0.6 m left through the bend (a `shift`; a first try to the right made it worse, and ran the red at the link's stop line) |
| With Skip ahead, a car from London Road was in the Bridge End Road junction beside the car as it waited to turn right: the whole set of lights had been held green | Only the car's own approach held green (and Springfield Road's, opposite, with it), and the junction's quiet circle made small enough to leave out the other ways' stop lines, where traffic waits at red |

## Route 3 (December 2026)

**Choosing it.** The sources found for routes 3 and 4 (`ROUTES.md`) put Barrowby Road, Harlaxton Road and Springfield
Road on most recorded tests, and name four junctions on the west side of the town: the Harlaxton Road lights ("KFC"),
the Barrowby Road signal crossing (the route list's "Barrowby Road roundabout" point), the Asda roundabout, the
Watergate / Brook Street lights and the
Belton Lane / Manthorpe Road lights. Route 3 links them in one loop out of Springfield Road and back through the town.
Planned the other way round first (Harlaxton Road, Dysart Road, Sankt Augustin Way, the Asda roundabout): the map bans
the turns between Dysart Road and Sankt Augustin Way, and the scene's plan cannot take Sankt Augustin Way on to the Asda
roundabout ("Found on the map" in `ROUTES.md`), so the loop runs clockwise and crosses the Asda roundabout west to east.

**The scene.** A new download (52.9100, -0.6400, half 3000 m, 6 x 6 tiles) and a scene 4.06 km square, the largest of
the centre's (0.94 MB), to hold the airfield and the Barrowby Road roundabout 3.5 km west of it:

```
python3 -I tools/centres/fetch_osm.py gr.osm 52.9100 -0.6400 3000 6
node tools/scenes/build_scene.mjs grantham-somerby-route-3 "Grantham (Somerby)" 52.9060 -0.6405 2030 gr.osm 52.900143,-0.611852 52.899604,-0.611837 183635698,183635688,183635670
```

**Plan, probe, script, drive.** As routes 1 and 2. Found on the way:

| Found | Fix |
|---|---|
| The move-off and the Barrowby Road roundabout were 120 m apart (the rule asks 300) | The pull-up moved 200 m back down Barrowby Gate |
| The Asda roundabout's red car could not be planned on the scene's roads (see above) | Its path drawn on the ring's line (radius 17 m), from Sankt Augustin Way's northbound carriageway round to Mount Street |
| Leaving the Asda roundabout, the line ran 1 m from the splitter island: the car went on the pavement | Kept 1 m left (`shifts`) |
| The one-way streets from North Street to Brook Street are mapped as one large roundabout (60 m across), and the scene puts chevrons and a bollard round it: the line ran over them at North Street | Kept 1.5 m left there (`shifts`) |
| Turning left out of Brook Street into Watergate (the Watergate / Brook Street lights, the first choice for challenge 8) the car crossed the pavement: the plan's line ran between Brook Street's own arm and the one-lane link, and every shift large enough to reach the link looped on the tight corner | Ahead along Brook Street instead, up Manthorpe Road to the Belton Lane lights (a right turn across oncoming traffic), and home by Hill Avenue and Sandon Road; the Belton Lane lights placed at their junction in the evidence |
| The car cut the hairpin round the tip of the loop's island at the Brownlow Street / Swine Gate corner (centre on the pavement for a moment), with a chevron post just beyond the apex | The line moved 0.9 m out before the apex and 1.2 m left after it (two `shifts`, found by measuring the clearance to both; one shift moved both legs together) |
| The car came within 2.22 m of the cyclist after moving off | The cyclist's path kept 2.7 m out once past the car |
| With traffic (pattern 4), a car that had led the learner along Barrowby Road (let into the kept-clear junction, as traffic leading the learner is) waited on the slip lane for the red car, then came round in front of the entry as the car stopped at the line | The red car set going 4 s after the direction is given, so that car is round and gone first; the red car still reaches its mark as the car stops |
| With traffic (pattern 4), a car crossing at the Hill Avenue crossroads on the way home stood in the box 0.25 m from the car | The Belton Lane lights keep traffic out until past the crossroads (`quietUntil`, and a circle on it) |

**Drives.** All 6 pass (13 December 2026, 72 minutes); see `ROUTES.md`. The first full run failed 3 of 6 (off the road
at the hairpin); the next two failed 1 of 6 each (traffic pattern 4, both at the Asda roundabout;
the drive also showed the near miss at the Hill Avenue crossroads), each fixed as in the table.

## Route 4 (December 2026)

**Choosing it.** The owner's bar of 12 December asks for 2 named junctions, not 4, so route 4 is the shorter east route
the coordinator asked for: Harrowby Lane (17 of 26 recorded tests) out to High Dike (26 of 26) and back by the Somerby
Roundabout (17 of 26). Its named junctions are the Sandon Road lights and the New Beacon Road mini-roundabout (the route
list's "Harrowby Road lights" and "Harrowby Lane roundabout", now placed at those junctions) and the Somerby Roundabout.
Harrowby Lane meets High Dike at a bend in the map (the B6403 north of it is not in the download), so the second emerge
is at Cold Harbour, out of High Dike on to the A52.

**The scene.** A new download (52.9085, -0.6030, half 2300 m, 6 x 6 tiles) and a scene 4.1 km square north and east of
the centre:

```
python3 -I tools/centres/fetch_osm.py gr5.osm 52.9085 -0.6030 2300 6
node tools/scenes/build_scene.mjs grantham-somerby-route-4 "Grantham (Somerby)" 52.9078 -0.6069 2050 gr5.osm 52.900143,-0.611852 52.899604,-0.611837 183635698,183635688,183635670
```

**Plan, probe, script, drive.** As routes 1 to 3. Found on the way:

| Found | Fix |
|---|---|
| Harrowby Lane meets High Dike at a bend in the scene (the B6403 north is not in the download): no emerge there | The second emerge is at Cold Harbour, out of High Dike on to the A52 |
| At the end of Signal Road the blue car passed 2.0 m from the car (the test asks more than 2.2) | The stop 1 m further back up Signal Road |
| With traffic (pattern 14), leaving Hill Avenue on to Signal Road the car ran on the road's mapped centre, which is off to one side of the narrow carriageway: 0.16 m from a car waiting the other way | Kept 0.25 m left there (`shifts`; 0.4 m put the car's side over the kerb) |
| With traffic (pattern 14), a car ahead of the learner on Harrowby Road met one coming the other way and the two stood nose to nose: the learner stood 163 s behind them | The Sandon Road lights keep traffic out of that stretch of Harrowby Road too (a circle on it) |

**Drives.** All 6 pass (13 December 2026, 15 minutes); see `ROUTES.md`. The first full run failed 4 of 6, fixed as in
the table.

