# How the Sidcup route was built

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

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.
