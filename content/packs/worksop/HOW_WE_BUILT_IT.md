# How the Worksop routes were built

A requested centre (December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the
model of the earlier batches (`../belvedere-london/HOW_WE_BUILT_IT.md`, `../bodmin/HOW_WE_BUILT_IT.md`). Judgement
first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it
teaches and for what the engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now: The Point, Coach Road, not Slack Walk

- **Worksop**: Unit 4, The Point, Coach Road, Shireoaks, Worksop S81 8BW. DVSA's centre data as quoted on passrates.uk
  (DVSA find a driving test centre, OGL), matched by drivingtesttips.biz's centre page, driveJohnson's and Total Drive.
  postcodes.io puts S81 8BW at 53.32317, -1.15948, the position we were given: matches. drivingdata.co.uk has its
  2025-26 results (55.2% of 5,975 tests), so it is open.
- **Slack Walk**, in the town centre about 3.4 km south-east, is where every free route list (car, ADI and motorcycle)
  starts and ends: an older site. The lists are read for the roads and junctions further out only, never for how tests
  leave or return.

On the map the centre is one of the small units of The Point (the buildings with the S81 8BW postcode) on an unnamed
service road off the south-east side of Coach Road (way 674709762, with a parking aisle past the units, way 674709763),
about 290 m from Shireoaks Common and 450 m from the A57 roundabout. gov.uk's centre finder could not be checked (a
postcode form): *to recheck on the gov.uk centre finder*.

## 2. Read the evidence, then choose

`content/sources/pass2/worksop-evidence.json`: 0 confirmed and 67 likely roads, 0 confirmed and 12 likely junctions,
from one publisher (drivingtesttips.biz's car routes 1 to 10, ADI routes 1 to 3 and motorcycle routes 1 to 5, in one
format; intensivelessons.co.uk carries the car lists word for word, so all count once). Near the current centre the lists
name the A57 bypass and its roundabouts (Shireoaks Common / Claylands Avenue, Gateford, Sandy Lane), Claylands Avenue,
Gateford Road and its lights (Turner Road, Babbage Way, Raymoth Lane), the Gateford Road / Sandy Lane mini-roundabout,
Sandy Lane and its arms at Babbage Way, the Shireoaks Road roundabout, Shireoaks Road and Shireoaks Common.

The choice: right out of the service road on to Coach Road, Shireoaks Common to the A57 roundabout, ahead into
Claylands Avenue (pull up and move off), right on to Gateford Road, south through the Turner Road and Babbage Way lights,
right at the Sandy Lane mini-roundabout, left out of the Sandy Lane arm by Babbage Way, ahead at the Shireoaks Road
roundabout, Shireoaks Road through Rhodesia to Shireoaks, Shireoaks Row and Shireoaks Common, and right into Coach Road
to finish (9.0 km, 87% on the evidence's roads).

What the map changed:

- **The way out is unnamed**: the planner does not take short unnamed roads, so the service road and the aisle past the
  units are named "Driving Test Centre" in `osm-patches.json` (the owner's decision, 21 November 2026).
- **Tranker Lane into Claylands Avenue is a near hairpin** the planner will not turn (its sharpest-turn limit, measured
  20 m along the new road), so the route reaches Claylands Avenue from the A57 roundabout instead; no map patch.
- **The first scene was too small** for the way back through Shireoaks: it was rebuilt larger (half 1620 m) and centred
  further west.

## 3. Build the scene

One OpenStreetMap download round the scene with the fixes in `osm-patches.json` applied, then the scene, 3.24 km square
centred about 615 m south and 800 m east of the centre:

```
python3 -I tools/centres/fetch_osm.py wkb.osm 53.317645 -1.147448 1620 6 --patches content/packs/worksop/osm-patches.json
node tools/scenes/build_scene.mjs worksop-route-1 "Worksop" 53.317645 -1.147448 1620 wkb.osm 53.323215,-1.159179 53.323413,-1.159781 674709762,674709763
```

The car starts on the aisle past the units (way 674709763), facing the way out.

## 4. Plan the line, probe it, script the road users

As Belvedere: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads
and cut to length. The black car comes up the A57 from the south into the roundabout, round past the Shireoaks Common
entry and off north; the red car comes along Sandy Lane into the mini-roundabout and round on to Gateford Road south;
the blue car comes down Babbage Way past the end of the Sandy Lane arm; the silver car comes along Shireoaks Common from
the roundabout past the mouth of Coach Road. The white car on Coach Road is Coach Road's centreline offset 1.5 m into
the south-westbound lane (`tools/scenes/lane_path.py`): planned, it turned off into Coach Crescent, since the points it
was given were all on Coach Road. The cyclist on Claylands Avenue is the road's centreline offset into the car's lane
and eased out round the car at the kerb. The pedestrian crosses Gateford Road at the Babbage Way lights from the car's
left.

## 5. Drive it headless

`CENTRE=worksop ROUTES=worksop-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=900000`
(results in `ROUTES.md`: 6 of 6 pass). Tuning from the runs:

| Found | Fix |
|---|---|
| Without traffic, the silver car passed 1.2 m from the car's middle as it waited to turn right into Coach Road: the planned line ran 0.4 m over the middle of Shireoaks Common there (the test wants more than 2.2 m) | The line moved 1.3 m left on the approach to the wait (`shifts`); the wait's pause point moved with it. 2.5 m |
| With traffic (pattern 14), a car coming down Shireoaks Row crept past the car 0.15 m away at the right turn from Shireoaks Road into Shireoaks Row: the planned line cut the corner up to 0.9 m over the middle of both roads | The line moved 1.3 m left through the turn (`shifts`); all six drives pass |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive.

## Route 2 (December 2026)

By `../ROUTE2_BUILD_BRIEF.md`, north by the A57, Gateford Road and Gateford Park, as route 1's notes suggested. The
same download and a scene built exactly as route 1's (so the two share coordinates):

```
python3 -I tools/centres/fetch_osm.py wkb.osm 53.317645 -1.147448 1620 6 --patches content/packs/worksop/osm-patches.json
node tools/scenes/build_scene.mjs worksop-route-2 "Worksop" 53.317645 -1.147448 1620 wkb.osm 53.323215,-1.159179 53.323413,-1.159781 674709762,674709763
```

Planned, probed and driven as route 1. The lists' Raymoth Lane lights were tried as the lights and crossing challenge
and dropped (the crossing is part of the junction's set); the A57 roundabout coming back from Claylands Avenue took
its place. The rest is in `ROUTES.md`.
