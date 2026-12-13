# How the Clacton-on-Sea routes were built

A requested centre (12 December 2026, not Premium), by `../NEW_CENTRE_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of St Helens
(`../st-helens-liverpool/HOW_WE_BUILT_IT.md`).

## 1. Find the centre as it is now: 103 - 105 Carnarvon Road

- **Clacton-on-Sea**: 103 - 105 Carnarvon Road, Clacton-on-Sea, CO15 6QA: gov.uk's Find a driving test centre (searched
  for CO15 6QA, 13 December 2026), matched by routepov.com and the published lists. Not moved (pass 1's Centenary Way is
  not the centre).
- **Where the cars wait**: OpenStreetMap tags the building "DSA" (way 85641596) on the south side of the Carnarvon Road
  roundabout, between Carnarvon Road and Wellesley Road, with no car park. The lists leave by the roundabout and Pier
  Avenue and come back by Hayes Road and Carnarvon Road, so the drives start and end on Wellesley Road behind the building.
  No map fixes were needed (`osm-patches.json` is not used). To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/clacton-on-sea-evidence.json`: routepov.com's 30 recorded tests, drivingtesttips.biz's five
published lists from the same site, and instructors' and learners' videos (titles and chapters only).

- **Route 1** goes east: Wellesley Road, Pier Avenue, Rosemary Road, High Street over the Carnarvon Road lights, Holland
  Road, St Pauls Road, Marine Parade East and back up Carnarvon Road (2.9 km, 98%, 4 of 8).
- **Route 2** goes west: the roundabout, Wellesley Road, Olivers Road, Old Road, St Osyth Road, Alton Park Road, Anchor
  Road and back by the town centre and Hayes Road (2.9 km, 92%, 5 of 8).

What the map changed:

- **The town centre is one way**: Rosemary Road and High Street run east only, Pier Avenue south of Rosemary Road north
  only, and the A133 gyratory takes Wellesley Road north and Olivers Road west. Both routes follow those directions.
- **The St Osyth Road mini-roundabout comes 165 m after the Old Road zebra**: driven, not a challenge.
- **Both routes share one scene**, as St Helens' do: it covers the town centre, the seafront to St Pauls Road and Old
  Road to Olivers Road.

## 3. Build the scene

```
python3 -I tools/centres/fetch_osm.py routes.osm 51.7915 1.1525 900 4
node tools/scenes/build_scene.mjs clacton-on-sea-routes "Clacton-on-Sea" 51.7915 1.1525 900 routes.osm 51.79395,1.15178 51.79360,1.15163
```

The scene is 1.8 km square, centred on the town centre. (A first build centred 140 m further west stopped 12 m east of
St Pauls Road: widened.) Route maps: `content/sources/pass2/clacton-on-sea/clacton-on-sea-route-1.png` and
`clacton-on-sea-route-2.png`.

## 4. Plan the line, probe it, script the road users

As St Helens: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and mini-roundabouts by metres along it, each road user's path planned on the scene's roads and cut to length,
cyclists on the car's own line eased out round it, pedestrians on straight lines across the crossings. The stops at give
way lines are where the car's front meets the main road's edge (the mini-roundabout's or the ring's edge); at lights, 5.6
m before the stop line, where the car stops. Each roundabout's exits were counted from the scene (the arms round the
ring in order, in and out), so every "take the first exit" is the real first exit.

## 5. Drive it headless

`CENTRE=clacton-on-sea ROUTES=clacton-on-sea-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the car stood for good at the Carnarvon Road lights: its pause was 1.6 m past where the car stops at red | The pauses at lights 5.6 m before the stop line, as at St Helens |
| Route 1: from Pier Avenue into Rosemary Road the line ran over the island where Rosemary Road and the end of Pier Avenue meet | The line moved 2.8 m to the left there (`shifts`) |
| Route 1, with traffic: the car went through red at the far side of the Carnarvon Road lights, after the challenge had let the set go | The challenge holds the set until the car is past the far side (its end 45 m past the stop) |
| Route 2: at the roundabout, the green car came round 1.2 m from the car at the line | The give way stop 3.5 m further back |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the start on Wellesley Road
confirmed on site, then staging and the owner's drive.
