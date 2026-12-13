# How the Chichester routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), with Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`) as the worked example. Judgement first (`../EVIDENCE_PLAN.md` section 7): the
recorded tests pointed to the A27, the Portfield Roundabout, Westhampnett Road and the Tangmere Road and Longacres Way
corridor; each route was chosen for what it teaches, for the evidence bar and for what the engine can drive as depicted.

## 1. Find the centre as it is now: York House, City Fields Way

- gov.uk's Find a driving test centre (PO20 2FR, 11 December 2026): York House, City Fields Business Park, City Fields
  Way, PO20 2FR; pin 50.85304, -0.71101, the position given. Moved here in 2019 from Wyman House, Shopwhyke Road.
- The pin falls on the middle of three office buildings on City Fields Way's south side, with parking front and back and
  a short service way either side (satellite imagery, viewed, not kept). `osm-patches.json` names both service ways
  "Driving Test Centre": the car starts on the east one and leaves by it; the drive ends in by the west one, on the aisle
  behind.

## 2. Read the evidence, then choose

`content/sources/pass2/chichester-evidence.json`, redone to the owner's standard: routepov.com's 15 recorded tests
(Meadow Way, the Portfield Roundabout, Tangmere Road and Westhampnett Road on all 15; Chichester Bypass, Longacres Way,
Shopwhyke Road and Spitalfield Lane on 14), YouTube (two descriptions readable, the rest titles only), FSK (no page),
and the old-site route lists for roads and junctions further out.

The new bar (4 of 8 challenges at junctions a source names) decided the shape: the only junction a current source names
is the Portfield Roundabout; the rest (the Westhampnett Road roundabouts and mini-roundabouts, the Oving Road
mini-roundabout and lights) are named by the old lists, all west of the A27's Portfield junction. So both routes go
west to Portfield and Westhampnett Road, one by the A27 and back by the Longacres Way corridor, the other the other way
round. A first plan with a south loop only (Tangmere Road, Shopwhyke Road, Longacres Way, back by the A27) was dropped:
it reached no named junction.

What the map changed:

- **The A27's slips are one way.** Longacres Way joins the westbound carriageway only, Western Road the southbound one
  only: route 1 comes off the A27 south into Western Road; route 2 goes on to the A27 west from Longacres Way.
- **The Oving Road junction on the A27 has changed** since the old lists: Oving Road meets the northbound carriageway by
  a left turn at the lights, and Shopwhyke Road no longer crosses. Route 2 turns left there.
- **The old bypass road south from the Resort Hotel roundabout** runs straight on to the A27 east past the Portfield
  Roundabout (a free left): route 2 comes back that way without entering the roundabout from the north.
- **The planner searches 12 km at most** (an engine constant): route 2's first loop, on to Spitalfield Lane and round by
  Swanfield Drive and Barnfield Drive, came to 12.3 km and could not be planned. Its loop by St James' Road and Oving
  Road is 11.3 km.

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 50.8465 -0.7335 1880 6 --patches content/packs/chichester/osm-patches.json
node tools/scenes/build_scene.mjs chichester-route-1 "Chichester" 50.8465 -0.7335 1880 r1.osm 50.853000,-0.710611 50.853319,-0.710576 848762639,848762640
python3 -I tools/centres/fetch_osm.py r2.osm 50.8455 -0.7380 2000 7 --patches content/packs/chichester/osm-patches.json
node tools/scenes/build_scene.mjs chichester-route-2 "Chichester" 50.8455 -0.7380 2000 r2.osm 50.853000,-0.710611 50.853319,-0.710576 848762639,848762640
```

Route 1's scene is 3.76 km square (543 KB), from Tangmere to the Resort Hotel roundabout; route 2's 4 km square (646 KB),
from Tangmere to St James' Road. The car starts on the east service way, facing City Fields Way.

## 4. Plan the line, probe it, script the road users

The car's way planned through points on the scene's roads; a probe listing, by metres along it, the roads, roundabout
rings, give way lines (as the engine draws them), signal stop lines and crossings; each road user's path planned on the
scene's roads from a start in its lane and cut to length. Each stop is put 3 m short of the give way or stop line the
engine draws. Things to know here:

- **Long straight map segments.** The A27 needed through points past the Boxgrove (A285) junction, or the planner took
  the off-slip, round the junction's roundabout and back on.
- **The pedestrians** walk the car's line's normal at each crossing, from the left kerb to the right.
- **The cyclist** is the car's own line on Shopwhyke Road, eased 3.2 m out round the car at the kerb and back in.

## 5. Drive it headless

`CENTRE=chichester ROUTES=chichester-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1800000`
(results in `ROUTES.md`).

What the drives changed on route 1 (each a fix to the route's own file, none to the engine):

- **The start** is the scene's spawn point on the east service way: a start a few metres off it began on the pavement.
- **The service way's mouth**: the line is moved 1.2 m right over its last 30 m, or the car's corner crossed the kerb.
- **The Barnfield Drive roundabout** on Westhampnett Road is small (ring radius 9 m): the line is moved 0.8 m right at its
  exit, between the outer kerb and the bollard on the splitter island's nose.
- **Portfield Way**: the planned line moves to the right-hand lane for the third exit while still on the single-lane
  approach; six staggered 0.5 m moves to the left keep it in that lane until the road widens.
- **The green car at Portfield** (challenge 5) is set going as the car leaves the Westhampnett Road roundabout, so it is
  at its mark with or without Skip ahead.
- **The A27 slip node at Western Road**: the off-slip, the on-slip and Western Road meet at one point; with background
  traffic a car heading for the on-slip met the learner there face to face. Challenge 6 keeps traffic out of a 22 m
  circle round that point.
- **Route 1's pull-up** is moved 0.5 m to the kerb over its last 20 m.

What the drives changed on route 2:

- **The crossings' pauses** (Longacres Way, the Oving Road lights) are 5 m short of the signal stop line, where the car
  stands at red; a pause past that point was never reached and the drive ran out of time.
- **The silver car at the test centre turn** (challenge 8) eases 0.7 m towards its kerb over its last 70 m, so it passes
  the car waiting to turn right with room; eased only there, its start stays clear of a parked car.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), which bays tests use confirmed on
site, then staging and the owner's drive.
