# How the Pontefract route was built

Batch 6, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Kettering and
Tottenham routes (`../kettering/HOW_WE_BUILT_IT.md`, `../tottenham/HOW_WE_BUILT_IT.md`). Judgement first
(`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it teaches
and for what the engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

The evidence file gives 7 Flemming Court, Whistler Drive, Castleford, WF10 5HW, from DVSA's centre data as quoted on a
pass-rate site (captured May 2026) and matched by three driving schools' pages; pass 1 records 4,883 tests, so it is
open. gov.uk could not be opened from this machine: *to recheck on the gov.uk centre finder*. The centre keeps the name
Pontefract but moved from Baghill Station in Pontefract, about 3 km away; the position we were given is the new site.
OpenStreetMap has Flemming Court (way 320499710) there, on the north side of Whistler Drive (A6196), reached by one
service road (way 701233460). The service road was added to the scene by its id. The route starts on it, facing
Whistler Drive.

## 2. Read the evidence, then choose

`content/sources/pass2/pontefract-evidence.json`: 1 confirmed and 105 likely roads plus 3 likely junctions, but nearly
all from one route-list publisher (drivingtesttips.biz, routes 1 to 10 and its ADI routes; intensivelessons.co.uk
copies it) whose lists start and end at the old centre. So they were not used for how the route leaves and returns,
and nearly all their roads are out of reach from Flemming Court. Within reach the evidence gives the A639 (Park Road
from the old lists; the A639 "and its roundabouts" from one driving school's page about lessons in Castleford), which
on the map is Colorado Way and Park Road. The route copies no list.

The choice: left out of the centre, the Colorado Way roundabout, Colorado Way west over the signal crossing by Xscape,
the Keystone Avenue estate, and back the same way. Colorado Way is the evidence's road; the estate is there for the
emerging right turn and for quiet roads between the main-road challenges.

What the map changed:

- **No mini-roundabout in reach**: the route goes without one (`ROUTES.md`), and the eighth challenge is the
  Colorado Way roundabout a second time, turning right from the other side.
- **The only junction lights in reach** are where Colorado Way meets Park Road, two dual carriageways: left out. The
  lights are the signal crossing on Colorado Way, met on red with someone on it.
- **The Thunderhead Ridge roundabout** is driven through both ways without a challenge: on the way out it is under
  300 m before the Keystone Avenue turn; on the way back the pull-up follows it.
- **The way back ends in the centre's way in**: right off Whistler Drive, as Morden's route ends.
- **The overlap and known-junction rules are not met** (38%, 2 of 8): the evidence is about the old site
  (`ROUTES.md`).

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2000 m, 5 x 5 tiles), one map fix
(`osm-patches.json`: the Colorado Way crossing tagged as the signal crossing it is), then the scene from it, 1.2 km
square, centred 280 m north of the centre so that Colorado Way and the estate fit:

```
python3 -I tools/centres/fetch_osm.py pontefract.osm 53.70778 -1.34057 2000 5
python3 -I tools/centres/patch_osm.py pontefract.osm content/packs/pontefract/osm-patches.json pontefract.osm
node tools/scenes/build_scene.mjs pontefract-route-1 "Pontefract" 53.710295 -1.341329 600 pontefract.osm 53.707466,-1.340669 53.707160,-1.340691 701233460
```

## 4. Plan the line, probe it, script the road users

As Kettering: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and side roads by metres along it, and each road user's path planned on the scene's roads (eased 0.35 m
over the centre line round the car pulled up, for the cyclist: about 2.6 m centre to centre). Each car the car waits
for at a line was checked to pass at least 4 m from the car's nose there. Every road user a pause waits for is set
going from close in, as the car comes to its stop, and each path ends soon after its moment. The crossing's stop is
set where the car stops for the red, short of the line, as Kettering's first run taught. The estate has one way out,
by Keystone Avenue to the roundabout, so background traffic is kept quiet on its roads from the Keystone Avenue turn
until the car is back at the roundabout (`quietUntil`).

## 5. Drive it headless

`ROUTES=pontefract-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (results in `ROUTES.md`).
Tuning from the first trial drive:

| Found | Fix |
|---|---|
| The car's centre crossed the kerb for a moment on the tight left turn from Keystone Avenue into Lee Way | The car's way eased 1.1 m to the right round the corner (`shifts`) |
| The checker measured challenges 1 and 2 as just under 300 m apart | The roundabout's instruction point moved 4 m on (304 m) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging
and the owner's drive. Shared changes for the app (a button in `sim/index.html`, the sources in
`public/legal/credits.html`) are listed in the build report; every direction used already has a voice clip on another
route.

## Route 2

Built on 16 December 2026 in its own scene, west and north of route 1's:

```
python3 -I tools/centres/fetch_osm.py p.osm 53.7085 -1.3460 1100 4 --patches content/packs/pontefract/osm-patches.json
node tools/scenes/build_scene.mjs pontefract-route-2 "Pontefract" 53.7085 -1.3460 750 p.osm 53.707466,-1.340669 53.707160,-1.340691 701233460
```

`public/scenes/pontefract-route-2.json.gz`: 160 roads, 3 signal crossings, 4 sets of traffic lights. The car starts
where route 1's does (this scene's metres: route 1's plus 307.8 m east and 199.8 m north); the cars at the Colorado Way
roundabout and on Whistler Drive follow route 1's paths there, moved the same. The map fix for the signal crossing by
Xscape (`osm-patches.json`) applies to this scene too.

The challenges were chosen to differ from route 1's (`ROUTES.md`, route 2).

| What the drive showed | Change |
|---|---|
| Through the small roundabout on Tomahawk Trail, a tight left between the pavement's corner and the bollard on Tomahawk Trail's splitter, the car's middle went over the corner; kept off it, it touched the bollard | Its line kept 1.9 m right going round, then 1.1 m left on the way off |
| A button pressed after the decision is not marked, so "pressing every button" at the crossing passed | The crossing's flash and horn buttons come before its decisions |
