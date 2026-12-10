# How the Stafford routes were built

A requested centre (December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the
model of Worksop and Belvedere (`../worksop/HOW_WE_BUILT_IT.md`, `../belvedere-london/HOW_WE_BUILT_IT.md`). Judgement
first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; each route was chosen for what it
teaches and for what the engine can drive as depicted. Two routes, each carrying as much of the mix as the area allows.

## 1. Find the centre as it is now: Greyfriars Business Park

- **Stafford**: Unit 7, Greyfriars Business Park, Frank Foley Way, Stafford ST16 2RF, for car and ADI part 3 tests:
  gov.uk's Find a driving test centre (searched for ST16 2RF, 9 December 2026), matched by DVSA's centre data on
  passrates.uk (captured 2026-05-12), drivingtesttips.biz's centre page and Drive Johnson's Stafford page. postcodes.io
  puts ST16 2RF at 52.812621, -2.124505, the position we were given: matches. drivingdata has its 2025-26 results
  (45.8% of 5,365 tests), so it is open.
- **Weston Road (ST16 3RS) and Beaconside (ST18 0BF)**, from pass 1, come from two generated directory pages only;
  ST18 0BF is the Beaconside Health Centre's postcode. Not used.
- **The free route lists** start and end at "DTC, Greyfriars Way", the business park's road: the same site, so they are
  used for leaving and returning too.

On the map the business park (way 549573266) is at the south end of Greyfriars Way, Frank Foley Way off its west side;
the units are not named. The centre's position falls on the units along the park's east service road (way 708453440),
which `osm-patches.json` names "Driving Test Centre" so the planner can use it.

## 2. Read the evidence, then choose

`content/sources/pass2/stafford-evidence.json`: 1 confirmed and 40 likely roads, 3 confirmed and 14 likely junctions,
from one route-list publisher (drivingtesttips.biz's car routes 1 to 8; intensivelessons.co.uk carries them word for
word, so they count once) and Drive Johnson's tip (tests very often turn out on to the A34 at Greyfriars, roundabouts at
both ends, two lanes going ahead on one). Near the centre the lists name Greyfriars and its roundabout, Stone Road and
the North Avenue lights, the Beaconside roundabout, Beaconside, Sandon Road and the Browning Street mini-roundabout,
Foregate Street, the Gaol Square roundabout, Chell Road, Tenterbanks, Doxey Road and its roundabout, and further out
Weston Road, Lammascote Road, Queensway and Eccleshall Road.

The choice for route 1: north by Greyfriars and Stone Road to the Beaconside roundabout, east on Beaconside with a loop
round Parkside Avenue for the right turn and the emerging right, and back down Sandon Road to the Browning Street
mini-roundabout. 8.0 km, 82% on the evidence's roads.

What the map changed:

- **Greyfriars Way runs straight on into Greyfriars Place's short arm**: the first give way is on to Greyfriars itself,
  so that is where route 1 leaves.
- **Crossroads drawn as one way through another are not joined** in the scene (Freemen Street and Henry Street across
  Oxford Gardens): a first plan that left Sandon Road through Hopton Street and Oxford Gardens was dropped.
- **The emerging right turn** the main roads lack comes from the Parkside Avenue loop off Beaconside, which also gives
  the right turn across oncoming traffic at its crossroads with Andrus Way.

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene:

```
python3 -I tools/centres/fetch_osm.py r1.osm 52.822501 -2.118643 1260 6 --patches content/packs/stafford/osm-patches.json
node tools/scenes/build_scene.mjs stafford-route-1 "Stafford" 52.822501 -2.118643 1260 r1.osm 52.81262,-2.124168 52.812809,-2.124213 708453440
```

Route 1's scene is 2.52 km square, centred about 1.1 km north and 400 m east of the centre. The car starts on the
service road past the units, facing the way out.

## 4. Plan the line, probe it, script the road users

As Worksop: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, side road mouths and parked cars by metres along it, and each road user's path planned on the scene's
roads and cut to length. Two things to know here:

- **A roundabout drawn as several ways round a ring** (Beaconside, Broad Eye, Doxey, Gaol Square) is one junction to the
  planner: a through point on the ring itself is never counted, so the car's and road users' points are put on the
  roads before and after it.
- **The cyclist** is the car's own line offset into the second lane of Stone Road (route 1), eased out round the car at
  the kerb and back.

## 5. Drive it headless

`CENTRE=stafford ROUTES=stafford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| As planned, the oncoming car on Beaconside passed 1.6 m from the car waiting to turn right into Parkside Avenue | The line moved 0.9 m left on the approach to the wait (`shifts`) |
| Without traffic and with pattern 14, the car's corner crossed the inside kerb turning from Greyfriars Way into the way in at the end | The line moved 0.8 m right through the turn (`shifts`); all six drives pass |
| With traffic (pattern 4), a car turning from Sandon Road into Wogan Street cut across the car coming down Sandon Road to the mini-roundabout | The mouth of Wogan Street kept clear of traffic while the mini-roundabout challenge is in hand (a `quiet` circle) |

## Route 2 (December 2026)

South and west, by Greyfriars Place, Pans Road, Foregate Street, Chell Road and Doxey Road, back by Pans Road (route 1
goes north and east). Its own scene, 1.24 km square, centred about 290 m south of the centre (the point given to the
build tool; the scene reaches the Unicorn Way roundabout in the west and Gaol Square in the east):

```
python3 -I tools/centres/fetch_osm.py r2.osm 52.810003 -2.124733 620 3 --patches content/packs/stafford/osm-patches.json
node tools/scenes/build_scene.mjs stafford-route-2 "Stafford" 52.810003 -2.124733 620 r2.osm 52.81262,-2.124168 52.812809,-2.124213 708453440
```

Planned, probed and driven as route 1. What the map changed:

- **The arm of Greyfriars Place crosses Pans Road's two carriageways as one way through another**, so the planner
  cannot turn right from it on to Pans Road west: a first plan went east to the Foregate Street junction and back. Route
  2 turns left there instead and goes south by Foregate Street and the Gaol Square one-way system.
- **No mini-roundabout** within reach to the south: the one at Tenterbanks and Victoria Road is reached from Broad Eye
  only by Railway Street the wrong way, and the Broad Street ones are within 300 m of the Broad Eye roundabout. Route 1
  has the mini-roundabout.
- **The cyclist** is the car's own line on Mahogany Drive offset into the other half of the road while it passes, back
  in before the cars parked opposite past the bend.

Tuning from the drives (`CENTRE=stafford ROUTES=stafford-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`):

| Found | Fix |
|---|---|
| The car's corner crossed the inside kerb turning from Greyfriars Way into the way in at the end, and (with traffic) from Pans Road into Greyfriars Place | The line moved 0.8 m right through both turns (`shifts`) |
| The scene puts a roundabout's chevron board at the end of Foregate Street, where the car runs on into Snow Hill, on the car's line: the car touched it | The line moved 2.5 m left past it |
| With traffic, cars crossing between the carriageways at the Foregate Street and Chell Road junction held the car up for 48 s and came within touching distance | Foregate Street and Gaol Square kept clear of traffic until the car is round on to Chell Road (`quietUntil` on challenge 2) |
| With traffic, a car met the car face to face on Timberfields Road, and another crept past it on Pans Road after the Doxey roundabout | The estate's roads kept clear from the pull-up until the car is coming back down Timberfields Road; Pans Road kept clear past its bend |
| With Skip ahead, a car on Broad Eye's link road stood inside the Broad Eye roundabout's quiet circle as the scene stopped | That circle made smaller |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive.
