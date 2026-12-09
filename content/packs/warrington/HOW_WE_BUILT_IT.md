# How the Warrington routes were built

Batch 7, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the batch 6 routes
(`../durham/HOW_WE_BUILT_IT.md`, `../sidcup-london/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md`
section 7): the evidence pointed to roads and junctions; the route was chosen for what it teaches and for what the
engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

gov.uk's find-driving-test-centre service could not be reached from this machine on 5 December 2026 (the connection
was refused). DVSA's centre data, as quoted on passrates.uk, gives Warrington Borough Council Orford Day Centre,
Festival Avenue, Warrington WA2 9EP, and every other page read agrees; DVSA's figures show 7,550 tests there in
2025-26, so it is open. OpenStreetMap has "Warrington Driving Test Centre" (node 11232602453, operator DVSA) at exactly
the position we were given, in the Orford Community Hub. Pass 1 noted one listing with a Winwick Road address (WA2
7NE); nothing says the centre moved. The hub's car park is reached only from Capesthorne Road, by an unnamed service
road (way 1024277754) and the car park's road behind it (way 932331385, access=private). The route starts in the car
park, facing the way out.

## 2. Read the evidence, then choose

`content/sources/pass2/warrington-evidence.json`: 7 confirmed and 49 likely roads plus 3 likely junctions or features,
from Drive A Test's free route list (built from published guides, not first-hand), Asia Driving School's guide, and
RouteBuddy's and Ashley Neal's pages (weak). The roads round the centre are well covered: Capesthorne Road, School
Road, Povey Road, Park Road, Birtles Road, Orford Green, Orford Road, Blackbrook Avenue, Padgate Lane and Station
Road. Only two junctions are named in reach (the way out, the Padgate Lane mini-roundabout), so the known-junctions
rule (3 of 8) cannot be met; `ROUTES.md` says why. The route copies no list: it takes their roads in a loop of our own.

The choice: left out on to Capesthorne Road, north-east along it (the pull-up, the move-off and the zebra), right at
its roundabout on to Blackbrook Avenue, south to Padgate, right at the mini-roundabout into Padgate Lane, right at the
Orford Road lights, the first exit at the Hilden Place roundabout on to Orford Green, School Road, Birtles Road, Burton
Road and Park Road, and right out of Park Road on to Capesthorne Road towards the centre (5.3 km, 93% on the
evidence's roads).

What the map changed:

- **The way out is private and unnamed.** Fixed in `osm-patches.json`: both ways named "Driving Test Centre" and the
  private tag dropped, so the scene keeps them and the planner drives out of them.
- **The first draft came home out of Povey Road**, a left turn, which with the left turn out of the centre left the mix
  without an emerging right turn. Park Road meets Capesthorne Road 45 m south of Povey Road from the other side, so the
  way home goes School Road, Birtles Road, Burton Road and Park Road, and comes out right.
- **The Orford Road lights are a small junction** (the stop line 10 m from the middle, a signal crossing between).
  Oakwood Avenue, opposite, is one way into it: the oncoming car comes from there, straight over.
- **The way back ends on Capesthorne Road**, 80 m past the Park Road junction and about 120 m short of the way in: the
  route planner runs a route on 80 m past its last junction, and a turn into the car park would pass the start point
  again.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2500 m, 7 x 7 tiles), the map fixes applied
(`patch_osm.py` with `osm-patches.json`), then the scene from it, 1.9 km square centred 0.6 km east and 0.3 km south of the centre:

```
python3 -I tools/centres/fetch_osm.py warrington.osm 53.41024 -2.57849 2500 7
python3 -I tools/centres/patch_osm.py warrington.osm content/packs/warrington/osm-patches.json warrington-p.osm
node tools/scenes/build_scene.mjs warrington-route-1 "Warrington" 53.40772 -2.56976 940 warrington-p.osm 53.410015,-2.577948 53.409791,-2.577737 1024277754,932331385
```

628 roads, 5 mini-roundabouts, 9 zebra crossings, 17 signal crossings, 9 sets of signals.

## 4. Plan the line, probe it, script the road users

As Durham: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings, give way
ends, furniture and parked cars by metres along it. The road users:

- the orange car (leaving), the green car (mini-roundabout) and the black car (Hilden Place) are planned on the scene's
  roads as the car's way is, so they keep out round parked cars and go round the roundabouts in lane;
- the blue car (Park Road) is Capesthorne Road's centreline offset into its left lane (`tools/scenes/lane_path.py`);
- the grey car (the lights) is Oakwood Avenue's centreline (one way, one lane), then Padgate Lane's offset 2 m into its
  left lane, wide past the car waiting to turn;
- the cyclist is the car's own line on Capesthorne Road, 0.5 m nearer the kerb, eased out round the car at the kerb to
  2.7 m from its middle;
- the pedestrian crosses the zebra from the car's side.

Every path is clear of the parked cars by the drive test's margin.

## 5. Drive it headless

`ROUTES=warrington-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (results in
`ROUTES.md`). Checked and fixed before the full run, from the probe, a line check (the car's box on the carriageway,
nothing fixed within reach) and single drives:

| Checked | Result |
|---|---|
| The left turn out of the car park's mouth | A wheel over the pavement on the first drive: the line is shifted 0.8 m right through the corner (`shifts`); none since |
| The grey car going straight over at the Orford Road lights | The planned line hugs the middle as it positions to turn; shifted 0.6 m left where it waits, so the grey car passes 2.6 m from its middle |
| The cyclist and the car at the kerb | Set going by the move-off, from 90 m behind; it passes 2.7 m from the car's middle |
| Lights before a pause | No signals between any instruction and its pauses but the Orford Road lights, held green (`lightsAll`) |
| Islands and bollards on Station Road before the mini-roundabout | 2.2 m or more from the line; no fixed hits |

## Route 2

December 2026, by `../ROUTE2_BUILD_BRIEF.md` (every centre gets two routes).

1. **Read the evidence again for what route 1 left out.** Route 1 names Long Lane and the A49 to the west as a possible
   second route. A fresh OpenStreetMap download (6 x 6 tiles, half 2600 m round the centre, the car park fixes applied)
   was surveyed for roundabouts, mini-roundabouts, signals and crossings before choosing. The A49 junctions are large
   signal-controlled gyratories; the Northway roundabout, Sandy Lane, Fisher Avenue and Howson Road are in reach.
2. **Choose.** Right out of the car park (route 1 goes left), School Road to Long Lane, Fisher Avenue (the Long Lane /
   Northway junction is a knot of one-way pieces the line cannot take on the road), the Northway roundabout, Howson
   Road and Poplars Avenue home, with its zebra and signal crossing.
3. **Build the scene.**

   ```
   python3 -I tools/centres/fetch_osm.py war.osm 53.41024 -2.57849 2600 6 --patches content/packs/warrington/osm-patches.json
   node tools/scenes/build_scene.mjs warrington-route-2 "Warrington" 53.41042 -2.58482 850 war.osm 53.410015,-2.577948 53.409791,-2.577737 1024277754,932331385
   ```

4. **Plan the line, probe it, script the road users.** As route 1, with the line checked for sharp turns, street
   furniture close to it and any of it off the carriageway. The road users' paths are planned on the scene's roads,
   except the blue car leaving (Capesthorne Road's centreline moved into its lane) and the grey car (the car's own lane
   on Howson Road moved out round the pull-up).
5. **Check and drive.** The checker, `decision.test.ts` and the drive test (`ROUTES.md`, route 2: drives).

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.
