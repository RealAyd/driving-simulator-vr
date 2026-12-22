# How the Sidcup routes were built

Batch 6, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the earlier batches
(`../preston/HOW_WE_BUILT_IT.md`, `../kettering/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section
7): the evidence pointed to roads and junctions; the route was chosen for what it teaches and for what the engine can
drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

The evidence file gives 2 Crayside, Five Arches Business Estate, Maidstone Road, Sidcup DA14 5AG, from DVSA's centre
data as quoted on a pass-rate site and matched by a second page; pass 1 records 12,809 tests, so it is open. gov.uk's
centre finder refused this machine: *to recheck on the gov.uk centre finder*. The postcode's point is the position we
were given, and OpenStreetMap has a building tagged DA14 5AG (way 535431725) about 50 m from it on the estate. The
free route lists are older than this site: they start and end at a centre by St Johns Road in the middle of Sidcup,
about 1.4 km north-west (see section 2).

The estate's roads are unnamed service ways: the estate road (way 7954471), a one-way way out to Maidstone Road (way
189950831) and a one-way way in (way 37248795). All three are named "Driving Test Centre" in
`osm-patches.json` (the owner's rule: an unnamed way in is named so) and added to the scene by their ids. The route
starts on the estate road, facing the way out.

## 2. Read the evidence, then choose

`content/sources/pass2/sidcup-london-evidence.json`: 0 confirmed and 119 likely roads plus 7 likely junctions, all from
one route-list publisher (drivingtesttips.biz, routes 1 to 13), whose lists predate the move. By the rules they count
for roads further out only, never for leaving and returning. What was "further out" from the old centre is next to the
new one: Foots Cray High Street, Maidstone Road, Ruxley Corner, North Cray Road, the North Cray estate (St James Way,
Ellenborough Road, Palm Avenue), Rectory Lane, Knoll Road and Sidcup Hill. One learner's account on the publisher's
centre page describes the kinds of road on test and names none. The searches for first-hand sources returned nothing
from this machine.

The choice: left out of the way out on to Maidstone Road, the first exit at Ruxley Corner on to North Cray Road, left
into St James Way, round Ellenborough Road to pull up and move off past Harvill Road, Palm Avenue and right on to
Maidstone Road, right at the Foots Cray lights into Rectory Lane, left at the mini-roundabout into Knoll Road, left on
to Sidcup Hill and over its zebra, ahead at the lights and along Foots Cray High Street to the way in (6.0 km, 94% on
the evidence's roads).

What the map changed:

- **The way out is fixed**: the estate's only way out meets Maidstone Road 300 m west of Ruxley Corner. Left leads to
  the roundabout, right to the Foots Cray lights; left was taken so the route meets the roundabout first and comes back
  through the lights.
- **The North Cray estate has one way through**: it joins North Cray Road only at St James Way (the link at Chambers
  Avenue is a service road, which a route may not use) and Maidstone Road only at Palm Avenue. So North Cray Road, St
  James Way, Ellenborough Road, Palm Avenue and the right turn at its end run in the order the lists run them, for 1.5
  km: the map allows no other. Inside the estate the route keeps to Ellenborough Road, its longest road, where the
  lists wander by Thursland Road, Bedens Road and St George's Road.
- **North Cray Road is a 40 mph dual carriageway** with no turn across it between Ruxley Corner and St James Way; its
  signal crossing is driven, not a challenge.
- **The first scene was too small to the east**: the St James Way junction lay outside it and the route could not be
  planned. The scene was rebuilt centred 85 m further east.
- **Rectory Lane is a single track for 760 m** between the houses north of Foots Cray and Bexley Lane (`lanes=1` on
  the map): the route's "country road". The engine has no passing places, so background traffic is kept out of it
  while the car is in it (section 5).
- **The way back ends on the estate road**, about 85 m short of the start: the route planner runs a route on 80 m past
  its last junction.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 1300 m, 4 x 4 tiles), the three names patched in,
then the scene, 1.7 km square centred 80 m north and 15 m west of the postcode's point:

```
python3 -I tools/centres/fetch_osm.py wide.osm 51.41939 0.1226 1300 4
python3 -I tools/centres/patch_osm.py wide.osm content/packs/sidcup-london/osm-patches.json sidcup.osm
node tools/scenes/build_scene.mjs sidcup-london-route-1 "Sidcup (London)" 51.420109 0.122384 850 sidcup.osm 51.418644,0.122715 51.418537,0.123018 7954471,189950831,37248795
```

185 roads, three mini-roundabouts, two zebras, four signal crossings and three sets of lights.

## 4. Plan the line, probe it, script the road users

As Preston: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads.
The orange car (the way out) and the blue car (Palm Avenue) are two lengths of one lane path south-east along Maidstone
Road; the black car comes in from Edgington Way and round Ruxley Corner; the green car comes down The Drive and right
round the mini-roundabout; the grey car at the lights is the car's own way back, down Sidcup Hill and straight over.
The cyclist on Ellenborough Road is the car's lane path, eased 1.8 m out round the car at the kerb. The pedestrian
crosses the Sidcup Hill zebra from the car's side.

Ellenborough Road has cars parked on the car's side above Harvill Road and again 30 m below the pull-up: the pull-up is
on the clear stretch between, 30 m past Harvill Road, and the car is shifted 0.5 m to the kerb there (0.7 m put its
left corners over the pavement), so the cyclist passes 2.3 m from the car's middle.

## 5. Drive it headless

`ROUTES=sidcup-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (results in
`ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| The pull-up's shift to the kerb (0.7 m) put the car's left corners over the pavement (found before driving, checking the planned line) | 0.5 m, and the cyclist eased 1.8 m out, so it still passes 2.3 m from the car's middle |
| With traffic (patterns 4 and 14, and with Skip ahead), the car stood for good at the Bexley Lane end of Rectory Lane, face to face with a background car: 760 m of Rectory Lane is a single track on the map (`lanes=1`, 3.2 m in the scene), with no room to meet | The single track is kept quiet from the Foots Cray lights until the car is out of it (`quietUntil` on the lights challenge, 14 circles along the lane); the mini-roundabout's direction is given 20 m later, clear of the Bexley Lane junction |
| With traffic (pattern 14), turning left off North Cray Road into St James Way (5.5 m wide), the car's front swung within 0.09 m of a car waiting at the give way line. A first fix, the line moved 0.7 m to the left round the corner, put the car's middle over the corner's pavement (offRoad, at (792.3, -263.2)) | The line left as planned; the end of St James Way is kept quiet until the car is round the corner (`quietUntil` on the roundabout challenge, one circle), as Enfield's Innova Way end is |

## Route 2 (December 2026)

Built by `../ROUTE2_BUILD_BRIEF.md` (the owner's decision: two routes per centre), the same way as route 1, with the
same evidence and the same three map fixes.

**Choosing.** Route 1 leaves left and goes east and north (Ruxley Corner, the North Cray estate, Rectory Lane). Route 2
leaves right, towards Foots Cray, and goes south: the lists' other big roundabout, Crittall's Corner, is 700 m down Cray
Road from the Foots Cray lights, and south of it Sevenoaks Way, Midfield Way, Bostall Road and Valley Road are all on
the lists. The way back comes along Edgington Way to Ruxley Corner from the other side, so the route ends with a right
turn into the centre where route 1 ends with a left turn.

**Scene.** The same download (`fetch_osm.py`, half 1400 m, 4 x 4 tiles, the fixes applied), the scene 1.5 km square
centred 325 m west and 700 m south of the postcode's point:

```
python3 -I tools/centres/fetch_osm.py wide.osm 51.41939 0.1226 1400 4 --patches content/packs/sidcup-london/osm-patches.json
node tools/scenes/build_scene.mjs sidcup-london-route-2 "Sidcup (London)" 51.413102 0.117921 750 wide.osm 51.418644,0.122715 51.418537,0.123018 7954471,189950831,37248795
```

175 roads, two mini-roundabouts, one zebra, seven signal crossings, four sets of lights. Route 1's coordinates move to
route 2's scene by (+310, -780).

**What the map changed.**

- **Crittall's Corner** has the Sidcup By-pass on a bridge over it (level 1 on the map, so it is not a junction) and
  lights only where the by-pass's westbound slip road joins the ring and on the ring just before it. The car's way in
  from Cray Road and round the east and south sides has none; the black car starts just past the slip road's lights.
- **Cray Road's last 120 m before the roundabout** is a one-lane one-way piece that widens to three lanes at the give way
  line: the car's planned line took the far lane early, over the kerb (the first drive ran off the road there). The
  line is kept 2.2 m to the left there (`shifts`).
- **Sevenoaks Way's two halves** taper into one point on the map just north of Midfield Way (both one-way ways end at
  the same node), so for 60 m the two directions' lanes overlap. The car turns right there without a challenge, and the
  way back past it is kept quiet (below).
- **The test centre's way in** is a 2.8 m service road: turning right into it from Maidstone Road, the car swung wide
  over the outside kerb, then (with the line moved in too far) over the island between the way in and the way out. The
  line is kept 0.75 m to the right through the mouth.

**Road users.** Lane paths planned on the scene's roads, as route 1: the orange car along Maidstone Road from Ruxley
Corner, the black car off the slip road round Crittall's Corner's north side to Edgington Way, the green car up Sandy
Lane round Ruxley Corner to North Cray Road, the grey car along Maidstone Road from Foots Cray; the cyclist is the
car's lane on Midfield Way eased 1.8 m out (2.3 m from the car's middle at the kerb, pulled in 0.5 m); the pedestrian
crosses the Sevenoaks Way signal crossing from the island.

**Drives** (`ROUTES=sidcup-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`):

| Found | Fix |
|---|---|
| Without traffic, the car ran over the kerb on Cray Road's one-lane piece before Crittall's Corner, cut the corner turning left out of Midfield Way, and ran over the kerb turning right into the way in | The line kept 2.2 m left on Cray Road, 0.5 m right out of Midfield Way, 0.75 m right into the way in |
| With traffic (pattern 4), a car coming out of Cornwall Drive met the car on Sevenoaks Way; (pattern 14) the car stood for good at the Midfield Way junction, where the two halves of Sevenoaks Way meet at one point, and a car crept past it within 0.3 m at the Bostall Road mini-roundabout | The way back from the move-off to Crittall's Corner (the Bostall Road mini-roundabouts, Valley Road, the Midfield Way junction, Sevenoaks Way past Cornwall Drive) kept quiet until the car is at Crittall's Corner (`quietUntil` on the move-off, 16 circles); Skip ahead is not offered on that stretch |

## Still to do

Both routes: played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.

## Route 3 (21 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`: more routes, each different from every route at the centre.

- **Evidence first.** routepov.com's 30 recorded tests from this centre name Maidstone Road, Foots Cray High Street, the
  High Street, Main Road, the Sidcup By-pass, Cray Road, Crittall's Corner and Station Road most; fskdriving.co.uk has no
  page (404); YouTube's results could not be read from here. Routes 1 and 2 take the south and east; route 3 takes the
  High Street and Sidcup Hill, west.
- **Scene.** A fresh download (6 x 6 tiles, the centre's fixes applied), the scene 1.8 km square centred 800 m west of
  the centre:

  ```
  python3 -I tools/centres/fetch_osm.py wide.osm 51.41939 0.1226 2000 6 --patches content/packs/sidcup-london/osm-patches.json
  node tools/scenes/build_scene.mjs sidcup-london-route-3 "Sidcup (London)" 51.42000 0.11070 900 wide.osm 51.418644,0.122715 51.418537,0.123018 7954471,189950831,37248795
  ```

- **Line and road users** as routes 1 and 2: the way planned through points and probed; the van's and the blue car's
  paths a road's centreline moved into its lane or planned on the scene's roads; the cyclist's eased 2.1 m out round the
  car at the kerb.
- **Tuning from the drives.**

| Found | Fix |
|---|---|
| Off Chislehurst Road into Frognal Avenue (one lane, 3 m wide) the car's line ran over the corner's kerb and then the footway (its lane path sat 1.2 m left of a one-lane road's middle, and the junction's surface leaves a kerb wedge between the two roads) | The way moved 1.3 m left from the crossing through the bend |

## Route 4 (21 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`, as route 3.

- **Evidence first.** The same reading as route 3 (routepov.com's 30 recorded tests; no fskdriving.co.uk page; YouTube
  not readable from here). Route 4 takes the estates north of Foots Cray: Rectory Lane, Bexley Lane, Longmead Drive,
  Kimberley Drive, Maylands Drive and Royal Road are all on the published lists except Kimberley Drive and Royal Road.
- **Scene.** The same download as route 3, the scene 2.1 km square centred on Rectory Lane:

  ```
  node tools/scenes/build_scene.mjs sidcup-london-route-4 "Sidcup (London)" 51.42620 0.12250 1050 wide.osm 51.418644,0.122715 51.418537,0.123018 7954471,189950831,37248795
  ```

- **Line and road users** as route 3: the way planned through points and probed; the grey, blue and red cars' paths a
  road's centreline moved into its lane (the blue car's round the ring on the ring's own line); the cyclist's eased 2 m
  out round the car at the kerb; the pedestrian on the zebra's line.
- **Tuning from the drives.**

| Found | Fix |
|---|---|
| Out of the way out on to Maidstone Road the car's line clipped the footway between the way out and the way in | The way moved 1.0 m left through the turn |
| Down Kimberley Drive the line ran over its splitter island's bollard, and out on to Maylands Drive over the next one | The way moved 1.5 m left down to the roundabout, and 0.6 m left round it and out |
| Harefield Road to Onslow Drive is a hairpin round an island: the line ran over its tip | Rerouted: Maylands Drive on to Royal Road instead |
| Out of Bexley Lane left into Rectory Lane the line ran over the kerb on the inside of the corner | The way moved 1.0 m right through the turn |
| On Rectory Lane's S-bends (the carriageway narrows there in the scene) the line ran off the right-hand edge | The way moved 1.3 m left through both bends |
| Longmead Drive, where the car first pulled up, has cars parked along its left kerb: the line in to the kerb and the cyclist's past it ran into them | The pull-up moved to Rectory Lane on the way back (nothing parked along it) |
| The blue car's lane on Maylands Drive has cars parked along it | Its path starts and ends clear of them |
| With traffic, pattern 4: on a narrow bend on Rectory Lane a car coming the other way crept past the car 0.1 m away; pattern 14: a cyclist did the same on the S-bend, and a car waiting to turn into Bexley Lane and the car turning out of it held each other up for 90 s | The narrow bends and the end of Bexley Lane kept clear of background traffic while the car is on them (`quietUntil` on challenges 1, 5 and 7) |
| With Skip ahead: a background car already on the Kimberley Drive roundabout sat inside its kept-clear circle at the pause | The circle dropped; only St Andrew's Road's mouth kept clear |
