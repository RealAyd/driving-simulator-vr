# How the Bristol (Avonmouth) routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to Kings
Weston Lane, Kings Weston Road and Merebank Road; each route was chosen for what it teaches and for what the engine can
drive as depicted.

## 1. Find the centre as it is now: Unit M6, Cabot Park, Merebank Road

- gov.uk's Find a driving test centre (searched for BS11 8AQ, 11 December 2026): Unit M6, Cabot Park, Merebank Road,
  Avonmouth, BS11 8AQ, for car and ADI part 3 tests. Every other source agrees. Not moved.
- **Which site.** gov.uk's pin falls on trees and the postcode point on a storage yard (satellite imagery, Esri World
  Imagery, viewed, not kept). The DVSA site is the one 180 m north-east on Merebank Road's north-west side: lorry test
  lanes, a yard with a painted turning circle, a curved office building with its car park, and a one-way system with stop
  markings (2nd2none warns of them). OpenStreetMap maps its roads (ways 549393298 to 549393303) without naming the centre;
  `osm-patches.json` names them "Driving Test Centre" so the planner can use them. The car starts on the one-way way out
  and finishes in the car park south of the office.

## 2. Read the evidence, then choose

`content/sources/pass2/bristol-avonmouth-evidence.json`. routepov.com's 25 recorded tests (Kings Weston Lane, Kings Weston
Road, Merebank Road 25 of 25; Long Cross 16; Shirehampton Road 15; Henbury Road 13; Lower High Street 13; High Street 12)
and 2nd2none's roundabouts (St Andrews, St Brendans, Portway; Henbury and Crow Lane). FSK Driving has no Avonmouth page.
The YouTube videos (Eversafe, A&M, Navigator, Drive53, Top Hat, TeacherDrivingSchool) could be listed by title only.

- **Route 1** drives the counted roads: Merebank Road, Kings Weston Lane through the Long Cross roundabout, Kings Weston
  Road, Shirehampton Road and Park Hill, the High Street (its zebra) and Lower High Street (the Kings Weston Avenue lights),
  back by Kings Weston Avenue, Long Cross and Kings Weston Lane (9.9 km, 96%).
- **Route 2** drives 2nd2none's roundabouts: Kings Weston Lane west to Saint Andrews Road, the St Andrews roundabout, the
  Avonmouth Road mini-roundabout, the Portway Roundabout's left-hand way, the St Brendans Roundabout and Crowley Way, back
  up Saint Andrews Road (7.9 km, 80%), with the Cabot Park roundabout's fourth exit on the way out.

What the map changed:

- **Avonmouth Way is a dead end** at its east end (a footpath meets Kings Weston Lane): a first plan of route 2 that came
  back that way was dropped for Crowley Way and Saint Andrews Road.
- **The Portway Roundabout** sat on the first route 2 scene's edge: the scene was rebuilt 110 m further south.
- **Merebank Road's end** is two one-way arms round an island: route 1 leaves by one and comes back by the other.
- **Merebank Road's parked cars** are in the north-west lane: route 1's car at the way out comes from the left, in the lane
  the car joins; route 2's from the right on the car's own line, clear of the parked cars.

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.5030 -2.6685 1650 5 --patches content/packs/bristol-avonmouth/osm-patches.json
node tools/scenes/build_scene.mjs bristol-avonmouth-route-1 "Bristol (Avonmouth)" 51.5030 -2.6685 1650 r1.osm 51.517043,-2.679432 51.516874,-2.679399 549393298,549393299,549393300,549393301,549393302,549393303
python3 -I tools/centres/fetch_osm.py r2.osm 51.5080 -2.6870 1320 4 --patches content/packs/bristol-avonmouth/osm-patches.json
node tools/scenes/build_scene.mjs bristol-avonmouth-route-2 "Bristol (Avonmouth)" 51.5080 -2.6870 1320 r2.osm 51.517043,-2.679432 51.516874,-2.679399 549393298,549393299,549393300,549393301,549393302,549393303
```

Route 1's scene is 3.3 km square (from Merebank Road to Shirehampton's High Street); route 2's 2.64 km square (from the
Cabot Park roundabout to the Portway Roundabout). Route maps: `content/sources/pass2/bristol-avonmouth/`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and the roads by metres along it, and each road user's path laid along a road's centreline in
its lane (or planned on the scene's roads, for the ring cars) and cut to length. The cyclists are the car's own line,
eased out round the car at the kerb.

## 5. Drive it headless

`CENTRE=bristol-avonmouth ROUTES=bristol-avonmouth-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1800000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the white car's path on Merebank Road ran through the cars parked in its north-west lane | The white car comes down Merebank Road from the left instead, in the lane the car joins (the challenge reworded: look both ways) |
| Route 1: entering the Long Cross roundabout from a standstill, the car's wheels crossed the kerb at its tight entry | The stop moved back to the give way line's approach (no move on the way in) |
| Route 1: round the Long Cross roundabout (9.5 m ring, 3.2 m lanes) the planned line kept to the inside of the ring and met the bollards the scene puts on each arm's splitter, going out at the Kings Weston Lane exit and coming back at the Long Cross entry and the Kings Weston Lane exit | The line moved out (left) 0.8 m round the ring going (1.2 m put the car over the outer kerb at the exit); coming back, 1.4 m left past the Long Cross bollard, 1 m right into the ring where its outer kerb comes in tight, and 0.3 m right on the way out on to Kings Weston Lane (`shifts`). Each tried first against the car's outline and the kerbs, then in a right-answers drive |
| Route 1: turning right into Merebank Road's north-west arm, the car crossed the island's kerb; past it, a lamp | The line eased 0.4 m left through that turn |
| Route 1: the left wheels touched the kerb in the one-lane pinch on Kings Weston Lane by Campbell Farm Drive (3.2 m) | The line moved 0.8 m right through the pinch |
| Route 2: turning right out of Merebank Road's arm on to Kings Weston Lane, the car cut the corner over the island (a 0.8 m move right made it worse) | The line moved 1.2 m out (left) through the turn |
| Route 1: with traffic, a car coming the other way stood face to face with the car in Kings Weston Lane's bend into Kings Weston Road, and a car waiting at The Green and Park Hill came 0.23 m from it | Both kept clear of traffic until the car is past them |
| Route 2: with traffic, the car and a car waiting in Merebank Road's arm stood face to face at the right turn out of it on the way back, for good | The turn is kept clear of traffic until the car is round it |
| Route 2: with traffic, 52 to 55 s at the St Andrews roundabout's lights after the Crowley crossing | Fixed in the engine (12 December): past the challenge's own lights, other lights change for the car after 12 s |
| Route 2: the yellow car's path on Avonmouth Road passed two parked cars | Its path cut to the stretch between them |
| Route 2: where Avonmouth Road narrows to one lane east of Cook Street, the line kept to the left kerb and the car's wheels went over it | The line moved 1 m right there |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the start in the car park confirmed
on site, then staging and the owner's drive.
