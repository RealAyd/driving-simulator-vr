# How the Uxbridge (London) routes were built

Routes 1 and 2 (19 December 2026, a Premium request), by `../BATCH_BUILD_BRIEF.md`, `../ROUTE2_BUILD_BRIEF.md` and the
steps in `tools/centres/README.md`, on the model of the Huddersfield routes. Judgement first (`../EVIDENCE_PLAN.md`
section 7): the evidence pointed to roads and junctions; the routes were chosen for what they teach and for what the
engine can drive as depicted.

## 1. The site, and the evidence (pass 2)

Every listing read gives Unit 7, Trade City Business Park, off Cowley Mill Road, UB8 2DB, DVSA's postcode; the position
we were given is inside the estate. Its road (no name on the map) meets Cowley Mill Road at signalled crossroads
opposite Waterloo Road. Both routes start and finish on it.

`content/sources/pass2/uxbridge-london-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Three usable sources
(a one-route list whose later roads are round Hendon, a centre page naming the A4007, a driving school's page on the
test area); route sellers, previews of paid routes and generated pages mixing other towns' roads were not used. Names
were matched on the OpenStreetMap download of the area. Confirmed: Cowley Mill Road and Cowley Road. Likely: the A4020
(Hillingdon Road, Oxford Road), the A4007 (Slough Road, Saint John's Road, Rockingham Road), High Road, and two
junctions (the test centre's exit at the Cowley Mill Road lights, the Cowley Mill Road / Cowley Road lights).

## 2. Choose

Route 1 leaves right, as the one-route list does, then loops east: Cowley Mill Road (a straight for the pull-up), Cowley
Road, The Greenway (a zebra, then the Hillingdon Road lights with a crossing at the stop line), the A4020 Hillingdon
Road to its roundabout with High Street and Park Road (the area's give-way roundabout), and back by Cowley Road.

Route 2 leaves left and loops west and north on the A4007: Cowley Mill Road west (the pull-up, on the other side of the
test centre), the Slough Road mini-roundabout, Saint John's Road, the Rockingham Road zebra, Rockingham Bridge, then How's
Road and Wellington Road to Cowley Road (avoiding the town-centre one-way system, a signal-controlled gyratory), and the
Cowley Mill Road lights on green with an oncoming car. A loop by Waterloo Road was too short for eight challenges 300 m
apart; loops by Station Road or Bridge Road ran mostly on roads no source names.

## 3. Map, scenes

```
python3 -I tools/centres/fetch_osm.py ux.osm 51.5355 -0.4830 1700 4 --patches content/packs/uxbridge-london/osm-patches.json
node tools/scenes/build_scene.mjs uxbridge-london-route-1 "Uxbridge (London)" 51.540708 -0.479255 640 ux.osm 51.53698,-0.48568 51.53743,-0.486545
node tools/scenes/build_scene.mjs uxbridge-london-route-2 "Uxbridge (London)" 51.541 -0.4864 560 ux.osm 51.53698,-0.48568 51.53743,-0.486545
```

Route 1's scene is 1280 m square, centred 425 m east and 425 m north of the centre; route 2's 1120 m square, centred
70 m west and 457 m north. Both start on the test centre's road by the units.

**Map fixes** (`osm-patches.json`):

- The test centre's road and its roundabout have no name: named "Driving Test Centre" (the owner's decision, 21
  November 2026), so the planner turns into them.
- A 5 m unnamed piece of Cowley Mill Road at the Cowley Road lights: named Cowley Mill Road.
- The A4007's 30 m unnamed piece between Saint John's Road and Rockingham Road: named Rockingham Road.
- The test centre's road has its signal crossing mapped at the stop line but no signal of its own, so the scene had no
  stop line on it: the crossing node is tagged as the arm's signal, for traffic leaving only.

Not fixed: at the Cowley Road lights, Cowley Mill Road's eastbound signal is on a way's end node, so that approach has
no stop line in the scenes. Neither route stops there;
moving it would put the line 26 m back, on the next node.

## 4. Plan the line, script the road users

Each car's way planned through points on the scene's roads; stop lines, crossings, the roundabout and the
mini-roundabout listed by metres along it; each road user's path planned on the scene's roads the same way (the blue
car down Park Road and round the Hillingdon Road roundabout, the red car down Saint John's Road and round the
mini-roundabout, the grey and white cars up Cowley Road). The cyclists' paths are the car's own lane, eased 2.1 m out
round it pulled up (pulled in 0.5 m). Pedestrians cross at the mapped zebras and signal crossings.

## 5. Drive them headless

`ROUTES=uxbridge-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`, then the same
for `uxbridge-london-2`: 6 of 6 each, after these changes from what the drives showed:

- At lights, each challenge's `lights` point is on the car's own stop line (the junction's middle picked another
  approach), and the pause at the line is 6 m back from it, where the car stops for the red.
- The car is kept 1.6 m left past the splitter bollard into the test centre's little roundabout, and both routes end on
  the test centre's road before it on the way back.
- Route 2: the sharp left turn from How's Road into Wellington Road kept 1 m wider, and traffic kept off it; the white
  car 0.4 m nearer its kerb past the car waiting to turn right; the Rockingham Road zebra's decision taken at the line
  (traffic on Rockingham Road held the car up by uneven amounts, so a moment on the move came with the car stopped);
  the Cowley Mill Road lights instructed before Walford Road, with traffic kept out of its mouth.
