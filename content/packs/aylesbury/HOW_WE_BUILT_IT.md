# How the Aylesbury routes were built

A requested centre (a Premium request, December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the
model of Chadderton (`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the
evidence pointed to the industrial estate's distributor roads (Brunel Road, Coldharbour Way, Rabans Lane) and the A41;
each route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now: Bell Business Park

- **Aylesbury**: Unit 9 Ground Floor, Bell Business Park, Aylesbury HP19 8JR, for car and motorcycle module 2 tests:
  gov.uk's Find a driving test centre (searched for HP19 8JR, 11 December 2026), matched by routepov.com,
  intensivelessons.co.uk and DVSA's notice of the move from Walton Grove (11 September 2017).
- **Which building**: OpenStreetMap has no DVSA point. gov.uk's pin falls in the car park of Bell Business Park, the
  slate-roofed offices at the north-west end of Smeaton Close (satellite imagery, viewed, not kept). The car park opens
  on to the business park's service way (way 4626394), which meets the end of Smeaton Close. `osm-patches.json` names
  it "Driving Test Centre" so the planner can start and finish on it. Which bays DVSA uses is to confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/aylesbury-evidence.json`. routepov.com's 21 recorded test traces count Brunel Road, Coldharbour
Way and Smeaton Close on every one, Bicester Road on 20, Rabans Lane 18, Churchill Avenue 17, Weedon Road 16, Stoke Road
13. testroutes.uk's ten practice routes agree on Brunel Road, Coldharbour Way, Bicester Road and Rabans Lane, and its
video names three roundabouts (Brunel Road / Coldharbour Way, Haydon Road / Bicester Road, Coldharbour Way / Griffin
Lane). FSK Driving has no Aylesbury page; the YouTube route videos (TOP GEAR, My Test Routes, Martin Langley) could not be
read (bot check): titles only. The old route lists (drivingtesttips.biz) are the Walton Grove site's: roads further out
only.

- **Route 1** goes north and east on the roads the recorded tests use most: Brunel Road, Rabans Lane and the A41 to the
  Haydon Road roundabout, round it, and back by Griffin Lane, Coldharbour Way and the Brunel Road roundabout (3.9 km, 98%
  on the evidence's roads, 4 of 8 at known junctions).
- **Route 2** goes south down Coldharbour Way, end to end, to Oxford Road, turns round by going all the way round the
  Thame Road South roundabout, and comes back up Coldharbour Way (4.9 km, 90%, 5 of 8). The first build (7.1 km) went on
  to the Churchill Avenue lights and turned round by Fowler Road and Rowland Way, roads no source names: 75%, under the
  80% the owner asked for on 12 December, so it was reworked.

What the map changed:

- **Smeaton Close is a dead end at the business park** with two ways on: its main stretch south-east to the Trenchard
  Street roundabout, and its arm south-west to Brunel Road. Both routes leave and come back by the arm (see section 5).
- **Unnamed carriageways.** The planner will not drive a short unnamed road (it takes one for a link). Brunel Road's
  southbound piece into the Coldharbour Way roundabout (way 46625001) and the A418, Oxford Road (40 short one-way pieces,
  mapped by number only), are named in `osm-patches.json`, each with its reason. Without them nothing could go south down
  Brunel Road into the roundabout, and the A418 could not be driven at all.
- **The planner never drives straight back into a street it has just left**, so route 2 cannot go out and back on one
  street; it turns round by going all the way round a roundabout on Oxford Road, which keeps it on the same road.
- **The Haydon Road roundabout's left slip** (Gatehouse Road to Bicester Road west) and **the Oxford Road roundabout's
  bus exit** are on the map and not driven; exits are counted as on the road (`ROUTES.md`).

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes applied, then the scene (scratch files outside the
repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.82217 -0.835503 820 5
python3 -I tools/centres/patch_osm.py r1.osm first-patch.json r1.osm   # the file's first fix only: see below
node tools/scenes/build_scene.mjs aylesbury-route-1 "Aylesbury" 51.82217 -0.835503 820 r1.osm 51.822141,-0.842943 51.822303,-0.842675 4626394,4626395
python3 -I tools/centres/fetch_osm.py r2.osm 51.815075 -0.8334 900 5 --patches content/packs/aylesbury/osm-patches.json
node tools/scenes/build_scene.mjs aylesbury-route-2 "Aylesbury" 51.815075 -0.8334 900 r2.osm 51.822141,-0.842943 51.822303,-0.842675 4626394,4626395
```

Route 1's scene (1.64 km square, centred 500 m east of the centre) was built with the file's first fix (the service
way's name) before the others were added. The Oxford Road fixes are outside its download, and `patch_osm.py` stops on a
way that is missing, so it is rebuilt with that first fix alone (`first-patch.json`, the first entry of
`osm-patches.json`). The Brunel Road fix is inside it, on a piece route 1 never drives: its road users avoid it (the car
coming round the Brunel Road roundabout comes from Arncott Way). Route 2's scene is 1.8 km square, centred 1 km south-east
of the centre. The car starts on the service way, facing the end of Smeaton Close. Route maps (OpenStreetMap roads, the
planned line and the eight challenges): `content/sources/pass2/aylesbury/aylesbury-route-1.png` and
`aylesbury-route-2.png`.

Routes 3 and 4 (21 December 2026), each with the file's first two fixes (the service way's name and Brunel Road's
southbound piece; the Oxford Road fixes are outside both downloads, `patches4.json` holding the first two entries):

```
python3 -I tools/centres/fetch_osm.py r3.osm 51.821185 -0.844867 650 5
python3 -I tools/centres/patch_osm.py r3.osm patches4.json r3.osm
node tools/scenes/build_scene.mjs aylesbury-route-3 "Aylesbury" 51.821185 -0.844867 650 r3.osm 51.822141,-0.842943 51.822303,-0.842675 4626394,4626395
python3 -I tools/centres/fetch_osm.py r4.osm 51.825227 -0.841239 760 5
python3 -I tools/centres/patch_osm.py r4.osm patches4.json r4.osm
node tools/scenes/build_scene.mjs aylesbury-route-4 "Aylesbury" 51.825227 -0.841239 760 r4.osm 51.822141,-0.842943 51.822303,-0.842675 4626394,4626395
```

Route 3's scene is 1.3 km square, centred on the centre's area at Rabans Lane; route 4's 1.52 km square, centred
450 m north of it. Route maps: `aylesbury-route-3.png` and `aylesbury-route-4.png`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads
and cut to length. Things to know here:

- **Through points on the arm.** From the service way, the planner took Smeaton Close's main stretch unless given a
  point on the arm near its fork as well as one in its middle.
- **The cyclist** (route 1) and **the van** (route 2) that pass the car pulled up are the car's own line, eased out
  round it and back in.

## 5. Drive it headless

`CENTRE=aylesbury ROUTES=aylesbury-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1200000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the white car coming up Smeaton Close drove through a car parked at its kerb | Its path eased 2 m out round the parked car |
| Route 1: at the crossing on Bicester Road the car stopped at the red light 1.4 m short of the stop point set for it, so the drive waited there for good | The stop point moved back to where the car stops (5.5 m before the stop line); the same on route 2's lights |
| Route 1 (first build): out of the Trenchard Street roundabout into Smeaton Close the car clipped the bollard on the island at Smeaton Close's mouth; moved left, it touched the kerb on the other side; moved right, the bollard again | The route comes back by the Brunel Road roundabout and Smeaton Close's arm instead (challenge 8 now there) |
| Route 1 (first build): the blue car coming round the Trenchard Street roundabout passed 1.8 m from the car waiting at the line | Gone with that challenge |
| Route 2 (first build), with traffic (patterns 4 and 14): cars met the car face to face on Rowland Way, a narrow residential loop, and touched it; a car backing up on Oxford Road held it up for 36 s | Rowland Way and Oxford Road kept clear; gone with the rework (the turn round is now the Thame Road South roundabout) |
| Route 2, with traffic (pattern 14): held up on Coldharbour Way, the car reached the Griffin Lane roundabout after the yellow car had passed its point | The yellow car shown waiting at Coldharbour Way south's give way line and pulling out, paced to the car (`waits`), and the roundabout's approaches kept clearer; the cars at the Thame Road South roundabout and coming back at the Griffin Lane roundabout the same |
| Route 2, with traffic (pattern 14): a car standing by the Keen Close roundabout touched the car going by | Coldharbour Way through the Keen Close roundabout kept clear until the pull-up (challenge 2's `quiet` and `quietUntil`) |
| Route 2, with traffic (pattern 14): coming back, a bus and the car each waited for the other for 46 s west of the Griffin Lane roundabout | Coldharbour Way from there to the Trenchard Street roundabout kept clear until the last direction (the Griffin Lane roundabout challenge's `quiet` and `quietUntil`) |
| Route 2, with traffic (pattern 4): a car went into the dead end of Smeaton Close and stood in the car's way 46 m from the end | The arm and Smeaton Close kept clear to the end (challenge 8's `quiet` and `quietUntil`) |
| Route 3 (first build): 48% on the evidence's roads, by Edison Road and Bessemer Crescent alone | Out by Smeaton Close's main stretch and the Trenchard Street roundabout instead of the arm: 58% |
| Route 3 (first build): coming back through the Trenchard Street roundabout into Smeaton Close, the car clipped the island's bollard and parked cars | The route comes back by the Brunel Road roundabout and the arm, as routes 1 and 2 do |
| Route 3: the line touched the bollard at the Trenchard Street entry, the kerb at the Bessemer Crescent and Edison Road corner, on Arncott Way's bend and at the corner into the service way | The line moved 0.6 to 0.8 m off each (shifts) |
| Route 3 (first build): the pull-up in the industrial estate, with cars parked on both sides; the cyclist's way out round the car went through them | The pull-up moved to Brunel Road |
| Route 3, with traffic (pattern 4): on Arncott Way's bend by Hampstead Close a car and the car each waited for the other for 70 s | The bend kept clear until past it (challenge 7's `quiet` and `quietUntil`) |
| Route 3, with traffic (pattern 14, and with Skip ahead): on Arncott Way west of the Coldharbour Way roundabout, cars edged past the car standing there with 0.1 to 0.16 m to spare | Arncott Way kept clear from the move-off to the Chelsea Road turn (challenge 6's `quiet` and `quietUntil`) |
| Route 3, with traffic (pattern 14): a car on the Trenchard Street roundabout as the car reached its line | The roundabout kept clear from the start (challenge 1's `quiet` and `quietUntil`) |
| Route 3, with Skip ahead: a car crossing Rabans Close met the white van turning into it, long after the emerging turn | The van's path ends 25 m into Rabans Close |
| Route 4: the blue car's path along Belgrave Road turned off down Grafton Road whatever points it was given | Its path is Belgrave Road's westbound lane, 1.5 m off the road's centreline (`tools/scenes/lane_path.py`) |
| Route 4: the silver car (5) and the yellow car (8) went by 1.6 to 1.7 m from the car waiting at the line | The waiting points moved back 2 m from the line of each car's path (and the red car's at the Bicester Road mini-roundabout 1 m) |
| Route 4, with Skip ahead: at Grafton Road's corner a car and the car each waited for the other for 55 s | The corner kept clear while the emerging turn on to Meadowcroft is in hand (challenge 5's `quiet`) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the bays and the way out
confirmed on site, then staging and the owner's drive.
