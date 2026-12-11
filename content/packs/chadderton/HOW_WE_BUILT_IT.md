# How the Chadderton routes were built

A requested centre (December 2026; reworked after the owner's review, 11 December), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the
model of Stafford and Tolworth (`../stafford/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7):
the evidence pointed to Broadway; each route was chosen for what it teaches and for what the engine can drive as
depicted. Two routes, each carrying as much of the mix as the area allows.

## 1. Find the centre as it is now: 9 Broadgate

- **Chadderton**: 9 Broadgate, Broadway Business Park, Chadderton, Oldham OL9 9XA, for car and ADI part 3 tests:
  gov.uk's Find a driving test centre (searched for OL9 9XA, 10 December 2026), matched by every other source. OL9 0HX,
  from pass 1, is passrates.uk's location line only. Not a move.
- **Which building** (the owner's review, 11 December): gov.uk's pin is the postcode point and falls on a haulage yard
  (satellite imagery, viewed, not kept). OpenStreetMap tags the centre (node 13321618148, DVSA, November 2025) 210 m
  south-south-east, on the large building with a bay and lane yard and its own one-way loop in and out off Broadgate
  (way 167003769). The routes start on the loop (departure on to Broadgate at 53.530724, -2.167720) and come back in by
  its way in (53.530562, -2.167524) to finish on the aisle round the car park (way 167003770). `osm-patches.json` names
  both "Driving Test Centre" so the planner can use them. To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/chadderton-evidence.json`. The first build had only general naming (Broadway's junctions, the
A663); the owner then supplied routepov.com (ten recorded test traces: Greengate 10/10, Greengate Roundabout 8/10,
Grimshaw Lane 8/10, Middleton Road 5, Broadway 4, Hollinwood Avenue 4, Oldham Road 4, Foxdenton Lane 3) and FSK Driving's
practice route (Broadgate, Grimshaw Lane, Greengate, Mainway East, the Mainway and Kingsway roundabouts, and a lane
tutorial for the Greengate Roundabout). The two YouTube videos could not be read (bot check); only their titles are
recorded.

- **Route 1 was rebuilt** round what the recorded tests use most: Broadgate and Grimshaw Lane, left on to Greengate,
  FSK's Mainway East and Mainway roundabout, Greengate south to the Greengate Roundabout, and back by Hollinwood Avenue,
  Semple Way, junction 21 and the Broadgate roundabout (7.1 km, 88% on the evidence's roads, 4 of 8 at known
  junctions). The first route 1 (Lydia Becker Way, Cavalier Square and Broadway south) was dropped: none of the new
  sources uses Lydia Becker Way.
- **Route 2 kept** its eastern loop (Broadway, the Eaves Lane mini-roundabout, Foxdenton Lane), now on roads the
  recorded tests use, with two changes: traffic off the M60 slip at the Broadgate roundabout, and its emerging left moved
  to the Broadgate and Grimshaw Lane bend (4.6 km, 85%, 2 of 8).

What the map changed:

- **The M60 slip road.** Scenes do not build motorways. Only one slip road meets the Broadgate roundabout, the M60
  off-slip (way 82291110), one way in; `osm-patches.json` builds it as a link road so it is seen and traffic comes off it.
  It is a way in only, so the exits are numbered as on the road, and no route drives it.
- **Mainway East** has Brookside Crescent, a loop, off it: the planner took that as the way round until the through
  point was put beyond it, at the Mainway roundabout.
- **Hollinwood Avenue** runs south of the centre: route 1's scene is 2.34 km square to take it in.
- **The way in is a left turn from the south** (the centre is on Broadgate's west side): route 1 comes back from the
  south, route 2 from the north with the right turn in.
- **The Greengate Roundabout is controlled by lights**: its decision is the signal crossing at its entry, with the exit
  numbered as on the road (Greengate East first, Hollinwood Avenue second).

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 53.531901 -2.16911 1170 5 --patches content/packs/chadderton/osm-patches.json
node tools/scenes/build_scene.mjs chadderton-route-1 "Chadderton" 53.531901 -2.16911 1170 r1.osm 53.530634,-2.167901 53.530724,-2.16772 167003769,167003770
python3 -I tools/centres/fetch_osm.py r2.osm 53.533877 -2.160045 820 4 --patches content/packs/chadderton/osm-patches.json
node tools/scenes/build_scene.mjs chadderton-route-2 "Chadderton" 53.533877 -2.160045 820 r2.osm 53.530634,-2.167901 53.530724,-2.16772 167003769,167003770
```

Route 1's scene is 2.34 km square, centred 40 m south of the gov.uk pin (from Grimshaw Lane and the Mainway roundabout
to the Greengate Roundabout and Hollinwood); route 2's 1.64 km square, centred about 590 m east. The car starts on the
loop, facing the way out. Route maps (OpenStreetMap roads, the planned line and the eight challenges):
`content/sources/pass2/chadderton/chadderton-route-1.png` and `chadderton-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Stafford: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads
and cut to length. Things to know here:

- **The planner sends a path along Broadgate through the centre's loop** (the loop's two ends are on Broadgate): the
  road users on Broadgate, and on Greengate, are laid along the road's centreline in their lane instead.
- **The cyclists** are the car's own line, eased 3.2 m out round the car at the kerb and back in.

## 5. Drive it headless

`CENTRE=chadderton ROUTES=chadderton-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| First route 1 (since replaced): the car touched the lamp column on the left of the narrow one-way approach to the Lydia Becker Way lights | The line moved 1 m right up to the lights (`shifts`) |
| First route 1: a car crossing from Foxdenton Lane on its green, while the car waited at the Eaves Lane lights at red, never came: holding the car's light red holds the whole set red, so it waited at its own red for good | The challenge became the signal crossing over Broadway at those lights, with someone crossing (an engine limit: a junction's other ways cannot be shown green while the car's is held red) |
| First route 1, with traffic (pattern 14): cars crossing Broadway's last stretch and junction 21 jammed and held the car up for 80 s on its way to the Broadgate roundabout | Kept clear of traffic until the car is past junction 21 (`quietUntil` on challenge 7) |
| Route 2: the line turned into the way in at the end before it opens out, and the car crossed the pavement at its corner | The line moved 1 m left through the turn (`shifts`) |
| Route 2, with traffic (pattern 4): cars coming down Broadway held the car up for 60 s waiting to turn right at the Whitegate Lane lights | Kept clear until the car is in Whitegate Lane (`quietUntil` on challenge 2) |
| Route 2, with traffic (pattern 14), once that was kept clear: a car coming on to Broadway by Gorse Street touched the car | Broadway by Gorse Street kept clear too (challenge 2's `quiet`) |
| Route 2, with traffic (pattern 4 and Skip ahead): a car stood at the Broadway stop line inside the Eaves Lane crossing's circle as the scene stopped | That circle made smaller, round the crossroads itself |
| Route 1: the black car coming round the Broadgate roundabout from Gateway Crescent set off through a car parked at that road's kerb | Its first 25 m moved 1.8 m out, round the parked car |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the building and the way out
confirmed on site, then staging and the owner's drive.
