# How the Kings Lynn routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), with Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`) as the worked example. Judgement first (`../EVIDENCE_PLAN.md` section 7): the
recorded tests pointed to Hardwick Road, Oldmedow Road and Scania Way (all ten) and an eastern loop by Queen Elizabeth
Way, Gayton Road, Lynn Road and Gaywood Road (five to seven of ten); each route was chosen for what it teaches, for the
evidence bar and for what the engine can drive as depicted.

## 1. Find the centre as it is now: Rollesby Road

- gov.uk's Find a driving test centre (PE30 4LS, 12 December 2026): Rollesby Road, Hardwick Industrial Estate, Kings Lynn
  PE30 4LS; pin 52.74692, 0.42097, 25 m from the position given. Pass 1's Saddlebow Road address is not used (one
  pass-rate page only); the free route lists start from an older site on Bergen Way.
- OpenStreetMap has the "Driving Test Centre" building on the north side of Rollesby Road at the Oldmedow Road corner,
  with its car park, an aisle and a service way out on to Rollesby Road (satellite imagery, viewed, not kept, matches).
  `osm-patches.json` names the aisle and the service way "Driving Test Centre": the service way was not connected to
  Rollesby Road in the first scene until it was named and kept. The car starts on it and leaves by it; the drive ends in by
  it, on the aisle.

## 2. Read the evidence, then choose

`content/sources/pass2/kings-lynn-evidence.json`: routepov.com's 10 recorded tests, YouTube titles (the page itself
behind the bot check every time), FSK (no page), and the old-site route lists for roads and junctions further out. Every
junction a source names is named by the old lists or a video title, so both routes are built round those junctions on the
roads the recorded tests use.

What the map changed:

- **One way in and out.** Rollesby Road east of the centre is a dead end; every test leaves and returns by the Oldmedow
  Road corner, 35 m west, so both routes share Oldmedow Road's first 1.7 km in both directions.
- **The west loop cannot be driven.** The evidence pass suggested a second route by Wisbech Road and Saddlebow Road, back by
  the A47 and the Hardwick Roundabout. In the scene Saddlebow Road does not join the Saddlebow Interchange, and the planner
  finds no way off the Hardwick Roundabout from the A47's slip. A route by Morston Drift and Nar Ouse Way reached the A47
  but stopped at the same roundabout. Route 2 is instead route 1's loop the other way round, from Oldmedow Road's west arm,
  tested at different junctions or from other arms.
- **The South Gates Roundabout's Hardwick Road arm has traffic lights** before its give way line: route 2 drives through it
  untested.
- **The Elvington mini-roundabout.** Elvington joins Gayton Road from the north: on the right for route 1 (westbound), on
  the left for route 2 (eastbound). Route 1's car comes out of Elvington, route 2's comes the other way along Gayton Road
  and turns right into it across the car's way.

## 3. Build the scene

One OpenStreetMap download round the scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 52.7480 0.4265 1850 7 --patches content/packs/kings-lynn/osm-patches.json
node tools/scenes/build_scene.mjs kings-lynn-route-1 "Kings Lynn" 52.7480 0.4265 1850 r1.osm 52.747168,0.421218 52.746988,0.421067 903873240,903873238
```

3.7 km square (785 KB), from Gaywood and the Gayton Road roundabout in the north-east to the South Gates Roundabout in the
south-west. Both routes use it (as the Brentwood routes share theirs). A smaller second scene, for the west loop, was built
and dropped with the loop.

## 4. Plan the line, probe it, script the road users

The car's way planned through points on the scene's roads; a probe listing, by metres along it, the roads, roundabout
rings, give way lines (as the engine draws them), signal stop lines and crossings; each road user's path planned on the
scene's roads from a start in its lane and cut to length. Things to know here:

- **Route 2's points are route 1's in reverse**, with Oldmedow Road's west arm and Hansa Road added; the planner picks the
  other carriageway where a road is split.
- **The Hardwick Road lights**: the signal crossing on Hansa Road is 10 m before the junction's stop line, so route 2 stops
  at the crossing, with a pedestrian on it, and turns right on green.
- **The pedestrians** walk the car's line's normal at each crossing, from kerb to kerb.
- **The cyclist** is the car's own line on Tennyson Road, eased 3.2 m out round the car at the kerb and back in.

## 5. Drive it headless

`CENTRE=kings-lynn ROUTES=kings-lynn-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1800000`
(results in `ROUTES.md`).

What the drives taught on route 1:

- **The Queen Mary Road lights hold every stop line red at once.** Coming west, the car meets the junction's first stop
  line on Gayton Road and stands there, so a crossing challenge on the far side (Lynn Road, 73 m on) never comes. The
  crossing is the one on the Gayton Road side, its pause 5 m short of that stop line.
- **The Gayton Road splitter**: the one-way exit from the Queen Elizabeth Way roundabout joins two-way Gayton Road on its
  centre line. The car's line is eased 0.6 m left at the join, and the roundabout's quiet zone runs on 50 m past it, or a
  bus coming the other way and the car hold each other up.
- **Hardwick Road left into Hansa Road** (on the way back): the car's line is eased 1.5 m left through the turn, clear of
  traffic waiting at the mouth.
- **With traffic**, the Gayton Road roundabout and the Tennyson Avenue approach are kept clear (a 30 m circle on the
  roundabout, 22 m circles on Gaywood Road), so the car is not slowed in the last metres and the road user is where the
  picture shows.

Route 2:

- South Gates Roundabout: the road data draws the island tight, so the first line round the west side, from Hardwick Road
  to the third exit, passed 0.09 m from a chevron post on the island edge. The line is eased 1.8 m outward round that
  side, which keeps it on the circulating lane and clear of every post.
- The Tennyson Avenue pull-up is eased 0.5 m to the kerb over its last 20 m, so the car stops close to the left as a
  candidate would.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), which bays tests use confirmed on
site, then staging and the owner's drive.
