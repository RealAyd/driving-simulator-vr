# How the Norris Green (Liverpool) routes were built

A requested centre (not Premium), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, to the owner's
review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of St Helens (Liverpool) (`../st-helens-liverpool/HOW_WE_BUILT_IT.md`).

## 1. Find the centre as it is now: Falklands Approach

- **Norris Green (Liverpool)**: Falklands Approach, Parthenon Drive, L11 5BR: gov.uk's Find a driving test centre (13 December
  2026), matched by OpenStreetMap (the building, way 899425801). Not moved.
- **Which way out**: the car park's one way out (way 732951564) is tagged private and gated; the engine leaves private ways
  out, so `osm-patches.json` drops the tag and names it "Driving Test Centre" (the owner's decision on unnamed ways into a
  centre, 21 November 2026). To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/norris-green-liverpool-evidence.json` (pass 2, 13 December 2026, by `../EVIDENCE_PLAN.md`):
routepov.com's fifteen recorded tests, a free route list (and a copy of it), and instructors' video titles.

- **Route 1** goes north by Townsend Avenue and East Lancashire Road and back by Parthenon Drive, across Townsend Avenue
  and round by the Utting Avenue East lights (3.4 km, 80%, 6 of 8).
- **Route 2** goes south-west by Strawberry Road and Townsend Avenue to the Broadway double roundabouts, along Broad Lane to
  the Lorenzo Drive loop and back up Lorenzo Drive (2.8 km, 54%, 4 of 8).

What the map changed:

- **Falklands Approach is 70 m long** and the Townsend Avenue crossroads and the Utting Avenue East lights are 170 m and
  120 m from its end: one challenge among them per pass.
- **The Townsend Avenue crossroads is staggered across the central reserve**: crossing it, the car runs 30 m along one
  carriageway. One decision, at the first carriageway.
- **The Lorenzo Drive roundabout** is a gyratory of short unnamed one-way ways: named "Lorenzo Drive" so the planner takes
  it.
- **Route 2's first plan** came back by estate roads (42%, under the bar): it comes back by Lorenzo Drive instead (54%).

## 3. Build the scenes

```
python3 -I tools/centres/fetch_osm.py r1.osm 53.4475 -2.9315 720 4 --patches content/packs/norris-green-liverpool/osm-patches.json
node tools/scenes/build_scene.mjs norris-green-liverpool-route-1 "Norris Green (Liverpool)" 53.4475 -2.9315 720 r1.osm 53.444268,-2.930234 53.444112,-2.930009 732951564
python3 -I tools/centres/fetch_osm.py r2.osm 53.4428 -2.9300 600 4 --patches content/packs/norris-green-liverpool/osm-patches.json
node tools/scenes/build_scene.mjs norris-green-liverpool-route-2 "Norris Green (Liverpool)" 53.4428 -2.9300 600 r2.osm 53.444268,-2.930234 53.444112,-2.930009 732951564
```

(A rerun of `fetch_osm.py` reuses the tiles it finds next to the output: the first route 1 scene was built from tiles of a
smaller area and lost the Broadway roundabouts' south arcs. Change the output name, or clear its tiles, when the area
changes.)

## 4. Plan the line, probe it, script the road users

As St Helens: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and parked cars by metres along it, each road user's path planned on the scene's roads and cut to length
(where the planner turned off, the road's other lane moved across, or its own line offset into the lane), cyclists on the
car's own line eased out round it at the kerb, pedestrians on straight lines across the crossings.

## 5. Drive it headless

`CENTRE=norris-green-liverpool ROUTES=norris-green-liverpool-N npx vitest run tests/unit/decisionDrive.centre.test.ts`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the pull-up 180 m after the Walton Hall Avenue lights, and the crossroads 235 m after the move-off | The lights' instruction given 40 m earlier, the pull-up moved 60 m on, the crossroads' instruction 15 m later |
| Route 2: the car touched the pavement turning out of the test centre, at the island where Strawberry Road joins Townsend Avenue, and on the Lorenzo Drive loop's way out | The line moved 1.2 to 1.5 m away at each (`shifts`) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the centre's car park confirmed on
site, then staging and the owner's drive.
