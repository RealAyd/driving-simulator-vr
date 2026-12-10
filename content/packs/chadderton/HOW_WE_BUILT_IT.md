# How the Chadderton routes were built

A requested centre (December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the
model of Stafford and Tolworth (`../stafford/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7):
the evidence pointed to Broadway; each route was chosen for what it teaches and for what the engine can drive as
depicted. Two routes, each carrying as much of the mix as the area allows.

## 1. Find the centre as it is now: 9 Broadgate

- **Chadderton**: 9 Broadgate, Broadway Business Park, Chadderton, Oldham OL9 9XA, for car and ADI part 3 tests:
  gov.uk's Find a driving test centre (searched for OL9 9XA, 10 December 2026), matched by drivingtesttips.biz's centre
  page, intensivelessons.co.uk's centre page, Drive Johnson's and Total Drive. gov.uk's pin (53.532263, -2.169110) is the
  postcode point (postcodes.io: 53.532183, -2.168839, the position we were given).
- **OL9 0HX**, from pass 1, is passrates.uk's location line only; its pages give OL9 9XA as the address. Not a move.
- **On the map** the centre itself is mapped ("Chadderton Test Centre", DVSA, node 13321618148, November 2025) about
  210 m south-south-east of the pin, on the west side of Broadgate, with its car park, a one-way loop in and out off
  Broadgate (way 167003769) and an aisle round the car park (way 167003770). `osm-patches.json` names both "Driving
  Test Centre" so the planner can use them. The routes start on the loop and finish on the aisle: the loop is one way,
  so a route finishing on it would run back over the stretch it starts on.

## 2. Read the evidence, then choose

`content/sources/pass2/chadderton-evidence.json`: no free route lists exist for Chadderton. Two school publishers
name roads in general (drivingtesttips.biz: the A663's dual carriageways, multi-lane roundabouts, mini-roundabouts;
Drive Johnson's: Broadway's junctions, Chadderton Way's roundabouts, Rochdale Road, Lees Road, and a tip on crossroads at
lights), and a generated guide (passrates.uk) names the A669 and the A627. Broadway (the A663) is the one confirmed road
within reach; Chadderton Way (the A627, also confirmed) is 3.4 km away. Broadgate is recorded as likely: it is the
centre's only way in and out.

So both routes are built round Broadway, with Broadgate at each end, and differ in everything else:

- **Route 1** north by Broadgate, Grimshaw Lane, Foxdenton Lane and Lydia Becker Way, then the whole of Broadway south
  to junction 21 and back by the Broadgate roundabout (5.6 km, 60% on the evidence's roads).
- **Route 2** south by the Broadgate roundabout and junction 21, Broadway north to Whitegate Lane, the Eaves Lane
  mini-roundabout, Eaves Lane and the length of Foxdenton Lane, back down Broadgate from the north (4.6 km, 52%).

What the map changed:

- **The way in is a left turn from the south**: the centre is on Broadgate's west side, so only route 2, coming back
  from the north, ends with the right turn into it. Route 1's right turn across oncoming traffic is at the bend at the
  north end of Broadgate, where Broadgate and Grimshaw Lane west are the main road.
- **No side road on route 1's stretch of Broadway gives an emerging right turn**: Thatch Leach is drawn as one way that
  loops back on itself (the planner cannot come out of it), and Derwent Drive is not joined to Mill Fold Gardens. It
  comes from Cavalier Square, a loop off Lydia Becker Way with one way in and out.
- **Known junctions**: the evidence names no junction, so the known junctions are Broadway's lights by our reading.
  Spacing leaves two of them as challenges on route 1 and one on route 2 (ROUTES.md).

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 53.534596 -2.159668 1000 4 --patches content/packs/chadderton/osm-patches.json
node tools/scenes/build_scene.mjs chadderton-route-1 "Chadderton" 53.534596 -2.159668 1000 r1.osm 53.530634,-2.167901 53.530724,-2.16772 167003769,167003770
python3 -I tools/centres/fetch_osm.py r2.osm 53.533877 -2.160045 820 4 --patches content/packs/chadderton/osm-patches.json
node tools/scenes/build_scene.mjs chadderton-route-2 "Chadderton" 53.533877 -2.160045 820 r2.osm 53.530634,-2.167901 53.530724,-2.16772 167003769,167003770
```

Route 1's scene is 2.0 km square, centred about 600 m north-east of the centre (from the Lydia Becker Way roundabout to
junction 21); route 2's 1.64 km square, centred about 590 m east. The car starts on the loop, facing the way out.

## 4. Plan the line, probe it, script the road users

As Stafford: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads
and cut to length. Things to know here:

- **The planner sends a path along Broadgate through the centre's loop** (the loop's two ends are on Broadgate): the
  road users on Broadgate are laid along Broadgate's centreline in their lane instead (`chaddertonRoute1Paths.ts`,
  `chaddertonRoute2Paths.ts`).
- **The Broadgate roundabout** has three arms on the scene (Broadgate north, Gateway Crescent, Broadgate to junction
  21); the M60 slip roads are not built. Route 1 is told to go straight ahead there, route 2 to take the second exit,
  which is the second on the scene and on the road.
- **The cyclists** are the car's own line, eased 3.2 m out round the car at the kerb and back in.

## 5. Drive it headless

`CENTRE=chadderton ROUTES=chadderton-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the car touched the lamp column on the left of the narrow one-way approach to the Lydia Becker Way lights | The line moved 1 m right up to the lights (`shifts`) |
| Route 1: a car crossing from Foxdenton Lane on its green, while the car waited at the Eaves Lane lights at red, never came: holding the car's light red holds the whole set red, so it waited at its own red for good | The challenge became the signal crossing over Broadway at those lights, with someone crossing (an engine limit: a junction's other ways cannot be shown green while the car's is held red) |
| Route 1, with traffic (pattern 14): cars crossing Broadway's last stretch and junction 21 jammed and held the car up for 80 s on its way to the Broadgate roundabout | Kept clear of traffic until the car is past junction 21 (`quietUntil` on challenge 7) |
| Route 2: the line turned into the way in at the end before it opens out, and the car crossed the pavement at its corner | The line moved 1 m left through the turn (`shifts`) |
| Route 2, with traffic (pattern 4): cars coming down Broadway held the car up for 60 s waiting to turn right at the Whitegate Lane lights | Kept clear until the car is in Whitegate Lane (`quietUntil` on challenge 2) |
| Route 2, with traffic (pattern 14), once that was kept clear: a car coming on to Broadway by Gorse Street touched the car | Broadway by Gorse Street kept clear too (challenge 2's `quiet`) |
| Route 2, with traffic (pattern 4 and Skip ahead): a car stood at the Broadway stop line inside the Eaves Lane crossing's circle as the scene stopped | That circle made smaller, round the crossroads itself |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the new sentence recorded, then
staging and the owner's drive.
