# How the Colchester routes were built

Batch 7, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Sidcup and Herne
Bay routes (`../herne-bay/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed
to roads and junctions; the route was chosen for what it teaches and for what the engine can drive as depicted. One
route per centre, carrying as much of the mix as the area allows.

## 1. Find the centre as it is now

The evidence file gives Grange Way, Colchester, CO2 8HF, from DVSA's centre data as quoted on a pass-rate site (updated
May 2026) and matched by two local driving schools' pages. gov.uk's centre finder gave back its empty search form from
this machine: *to recheck on the gov.uk centre finder*. OpenStreetMap has the building itself (way 352587533, tagged as
a driving test centre) 53 m north-east of the postcode's position, on an unnamed access road (way 32985947) off Grange
Way. The route starts on that access road, facing out.

## 2. Read the evidence, then choose

`content/sources/pass2/colchester-evidence.json`: 7 confirmed and 85 likely roads plus 2 confirmed and 16 likely
junctions. The route lists (drivingtesttips.biz; intensivelessons.co.uk and two YouTube drives repeat them) start and
end at Grange Way, so they can be used for the way out and back; two local schools' pages (Mutlows, Costello's)
confirm Grange Way, Whitehall Road, Old Heath Road and the Whitehall Road mini-roundabout among others. The route
copies none of the lists.

The choice: south-west by Whitehall Road and Old Heath Road to the lights at Military Road, then Wimpole Road, Harsnett
Road and Port Lane down to the Hythe, east along Hythe Hill, Maudlyn Road and Hythe Quay to the Haven Road roundabout,
up Haven Road to its mini-roundabout, and back by Whitehall Road and Grange Way (74% of the length on the evidence's
roads). Everything the mix asks for is within 1.5 km of the centre.

What the map changed:

- **The zebra is on Old Heath Road**, 80 m past the Whitehall Road mini-roundabout (driven through), so the
  direction for it is given straight after the mini-roundabout, as "Follow the road ahead".
- **The pull-up is on Old Heath Road** past Scarletts Road: no cars are parked along it and no street furniture, so the
  cyclist has room to pass. Harsnett Road and Port Lane have cars parked along them.
- **The emerging right turn is from Port Lane on to Hythe Hill**: the lists name Hythe Hill, not Port Lane, which is
  the map's way down to it from Wimpole Road and Harsnett Road.
- **No osm-patches.json**: the planner found every road on the line as mapped.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2500 m, 5 x 5 tiles), then the scene from it,
1.56 km square, centred 1 km south-west of the centre so the Hythe is inside it:

```
python3 -I tools/centres/fetch_osm.py colchester.osm 51.87212 0.92817 2500 5
node tools/scenes/build_scene.mjs colchester-route-1 "Colchester" 51.878453 0.923078 780 colchester.osm 51.872425,0.928286 51.872605,0.928606
```

The scene has 301 roads, 12 mini-roundabouts, 6 zebras, 12 signal crossings and 6 sets of lights.

## 4. Plan the line, probe it, script the road users

As Herne Bay: the car's way planned through points on the scene's roads, a probe listing roads, roundabouts, kerbs
and street furniture by metres along it, and each road user's path planned on the scene's roads. The cyclist's is the
car's own lane on Old Heath Road, 2.3 m left of the car's line, eased out round the car pulled up (2.65 m between
them at the closest). Every road user a pause waits for is set going from close in, as the car comes to its stop, and
each path ends soon after its moment. Stops at the roundabouts are 3.2 m outside each junction's disc, and at the
T-junctions the car's nose is 1 to 2 m short of the main road's edge.

- **The lights** (Old Heath Road, Military Road, Bourne Road and Wimpole Road) are held green for the car
  (`lightsAll`), and the grey car comes from Military Road opposite, going straight over.
- **The Haven Road roundabout**: the black car comes round from Haven Road and leaves by Colne Causeway, across the
  car's way in from Hythe Quay.
- **The Haven Road mini-roundabout**: the white car comes along Whitehall Road and goes on along Haven Road east,
  across the car's way.
- **Background traffic** is kept off each challenge's junction by quiet circles: the road users' ways in and out, and
  the car's.

## 5. Drive it headless

`ROUTES=colchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (results in `ROUTES.md`).
Before the first drive, the scratch run without traffic was checked for the batch 4 problems: nothing hit (no post,
bollard or island nose), no wheel over the kerb, the cyclist past the car pulled up at 2.62 m, no red light short of a
pause, and every pause as depicted. Tuning from the first runs:

| Found | Fix |
|---|---|
| Pattern 14: on Port Lane, with cars parked along it, the car and a background car coming the other way each waited for the other for good (0.22 m apart) | Harsnett Road and Port Lane kept quiet from the lights challenge until the car is at the end of Port Lane (quiet circles along both, and `quietUntil` on challenge 5) |

## Route 2

December 2026, by `../ROUTE2_BUILD_BRIEF.md` (every centre gets two routes): a genuinely different drive from the same
way out.

1. **Read the evidence again for what route 1 left out.** Route 1 takes the roads north and west to the Hythe. The
   evidence's roads to the south (Old Heath Road, Fingringhoe Road, Mersea Road, Abbot's Road, Berechurch Hall Road) and
   its Mersea Road mini-roundabouts were unused. A fresh OpenStreetMap download (6 x 6 tiles, half 2600 m round the
   centre) was surveyed for roundabouts, mini-roundabouts, signals and zebras before choosing.
2. **Choose.** Out the only way (left on to Grange Way), then south: left at the Whitehall Road mini-roundabout (route
   1 turns right there), Old Heath Road and Fingringhoe Road, Weir Lane across to Blackheath (the only road joining
   Fingringhoe Road and Mersea Road), north up Mersea Road and home by Abbot's Road. No lights or large roundabout in
   reach to the south; route 1 has both.
3. **Build the scene.** The same start as route 1, the scene 2.4 km square round the loop's middle:

   ```
   python3 -I tools/centres/fetch_osm.py col.osm 51.87212 0.92817 2600 6
   node tools/scenes/build_scene.mjs colchester-route-2 "Colchester" 51.86506 0.92087 1180 col.osm 51.872425,0.928286 51.872605,0.928606
   ```

4. **Plan the line, probe it, script the road users.** The car's way planned through points placed on the roads they
   mean, then probed for mini-roundabouts, crossings, stop lines and parked cars by metres along it, and checked for
   sharp turns, street furniture close to the line and any of it off the carriageway (none). Each road user's path is
   planned on the scene's roads the same way (the green car down Old Heath Road, the red car up Fingringhoe Road, the
   black car down Blackheath, the white car along Abbot's Road); the grey car is the car's own lane on Fingringhoe Road
   moved out to 0.7 m right of the middle round the pull-up; the pedestrians walk straight lines (along the Grange Way
   footway, over the Mersea Road zebra). Pause points are taken from the planned line itself.
5. **Check and drive.** The checker, `decision.test.ts` and the drive test (`ROUTES.md`, route 2: drives).

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.
