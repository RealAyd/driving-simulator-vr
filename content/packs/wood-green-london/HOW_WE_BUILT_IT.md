# How the Wood Green (London) routes were built

Batch 4, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Tottenham and
Garretts Green routes (`../tottenham/HOW_WE_BUILT_IT.md`, `../birmingham-garretts-green/HOW_WE_BUILT_IT.md`). Judgement
first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it
teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now

gov.uk's "Check which driving test centres you can move your test to" (updated 15 October 2026) lists Wood Green
(London) as current; the centre finder could not be reached. DVSA's centre data (as quoted by passrates.uk) gives Wood
Green Crown Court, Woodhall House, Lordship Lane, N22 5LF. OpenStreetMap has the "Wood Green Driving Test Centre"
building on the north side of Lordship Lane at the given position, with a short way in (way 1285784813, permissive) to
a car park aisle (way 1285784815) beside it. One guide page's Coburg Road address is not used.

## 2. Read the evidence, then choose

`content/sources/pass2/wood-green-london-evidence.json`: 0 confirmed, 60 likely roads and 22 likely junctions, from
eight turn-by-turn lists by one author (drivingtesttips.biz; intensivelessons.co.uk copies them), plus a local forum
thread. Every list leaves and returns by Lordship Lane, so they fit the current address. They were read for names only.

The choice: east along Lordship Lane and a loop through Tower Gardens, back along Lordship Lane (89% on the evidence's
roads), so that the eight challenges cover the whole mix 300 m apart. See `ROUTES.md` for what was left out and why.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2000 m, 6 x 6 tiles), the centre's fixes applied,
then the scene, 1.9 km square, centred east of the centre to take in Tower Gardens:

```
python3 -I tools/centres/fetch_osm.py wg.osm 51.59859 -0.1044 2000 6 --patches content/packs/wood-green-london/osm-patches.json
node tools/scenes/build_scene.mjs wood-green-london-route-1 "Wood Green (London)" 51.59886 -0.09356 950 wg.osm 51.598660,-0.104085 51.598554,-0.103993 1285784813,1285784815
```

## 4. Plan the line, probe it, script the road users

As Tottenham: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, mini-roundabouts and parked cars by metres along it, and each road user's path planned on the scene's
roads (parked cars eased round) the same way, from a start pose through points. What the map and the plan changed:

- **The way in and aisle** are unnamed and under 40 m, so the planner would not turn into them: named in
  `osm-patches.json`. The car park lies within 20 m of Lordship Lane everywhere, so the last two through points sit
  just off the way in and the aisle, away from Lordship Lane.
- **The Tower Gardens Road crossroads with Turnant Road and Teynton Terrace** is a T where Turnant Road runs straight on
  into Teynton Terrace: a right turn there would be into a side road, not emerging. The emerging right turn is taken at
  Kevelioc Road's end on Lordship Lane instead.
- **The cyclist** passing the car at the kerb on Lordship Lane runs in its lane and 1.9 m out to the right round the car
  (pulled 0.6 m in): 2.4 m centre to centre (the drive test asks over 2.2; 1.6 m out and 0.5 m in gave 2.07).
- **The pedestrian at the way out** walks the footway 4.5 m from Lordship Lane's centre line; the car stops with its
  front about 1.4 m short of that line.

Every road user a pause waits for is set going from close in, as the car comes to its stop; at the mini-roundabout,
the roundabout, Kevelioc Road and the turn into the test centre the first decision is taken where the car waits.
Awlfield Avenue, Risley Avenue and Kevelioc Road (narrow, cars parked) are kept quiet from the mini-roundabout until the
car is at the end of Kevelioc Road (`quietUntil` on challenges 5 and 6).

## 5. Check it

The planned line checked on its own (not driven): the car's corners on the carriageway all the way but one rear corner
over the footway at the mouth of the way in as it turns in; street furniture: a post on the splitter island leaving the
Waltheof Avenue roundabout west came 0.15 m from the car's side, so the line is kept 0.5 m left there (`shifts`).

The full drive test (main session, then here), first run: all four drives failed on the cyclist at the pull-up, 2.07 m
from the car centre to centre (the test asks over 2.2): the car pulled in 0.6 m and the cyclist 1.9 m out round it.
Second run: all four drives put a wheel over the kerbed footway corner on the inside of the turn from the way in into
the car park aisle, at the very end: the line kept 1.6 m wide of it there (`shifts`).

## Route 2 (December 2026)

Built by `../ROUTE2_BUILD_BRIEF.md` the same way as route 1, with the same evidence and map fixes.

**Choosing.** Route 1 leaves left and works east (Tower Gardens). Route 2 leaves right, and the first roads west that
the evidence names are past the High Road lights: Station Road with its two mini-roundabouts, Park Avenue and Bounds
Green Road. The streets between (Coombe Road, St Albans Crescent, the Noel Park estate) are short and not named. The
loop comes back along High Road to Lordship Lane, so the route ends turning left into the centre.

**Scene.** The same download as route 1 (here half 1600 m, 4 x 4 tiles, the fixes applied), the scene 1.4 km square
centred 530 m west of route 1's scene and 250 m south:

```
python3 -I tools/centres/fetch_osm.py wg.osm 51.59859 -0.1044 1600 4 --patches content/packs/wood-green-london/osm-patches.json
node tools/scenes/build_scene.mjs wood-green-london-route-2 "Wood Green (London)" 51.598590 -0.111341 700 wg.osm 51.598660,-0.104085 51.598554,-0.103993 1285784813,1285784815
```

402 roads, six mini-roundabouts, six zebras, 30 signal crossings, 17 sets of lights. Route 1's coordinates move to
route 2's scene by (+1229.6, -30); the start and the last two points are route 1's.

**Road users.** Lane paths planned on the scene's roads: the orange car east along Lordship Lane past the way out, the
red car east along Station Road round the Mayes Road mini-roundabout into Mayes Road, the black car down Park Avenue
round the Park Avenue mini-roundabout to Station Road west; the cyclist is the car's lane on Park Avenue eased 1.8 m out
(2.3 m from the car's middle at the kerb). Three pedestrians: on the crossing just past the Lordship Lane stop line, on
the crossing at the start of High Road, and on the Lordship Lane zebra.

**Drives.**

| Found | Fix |
|---|---|
| Turning right out of Park Avenue's one-lane end on to Bounds Green Road, the car's middle crossed the island's corner (0.6 m, then 1.1 m, still touched) | The line kept 1.4 m left there |
| Into the car park, the kerbed corner route 1 met | Route 1's shift, 1.6 m wide of it |
| The decision tests: the Bounds Green Road lights first had a red light and then someone crossing on green (three decisions, kept only for two hazards at one place in the owner's list), and the Mayes Road mini-roundabout's "go" stage had no interior mirror | The lights taken on green, with the pedestrian; the mirror added |

With traffic (patterns 4 and 14) and with Skip ahead the route passed first time.

## Still to do

The drives; then played in the app and every paused picture checked (camera angles are first choices), then staging
and the owner's drive. Shared changes for the app (a button in `sim/index.html`, voice clips for the new directions,
the sources in `public/legal/credits.html`) are listed in the build report.
