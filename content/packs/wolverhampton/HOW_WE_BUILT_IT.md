# How the Wolverhampton routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`). Judgement first
(`../EVIDENCE_PLAN.md` section 7): the recorded tests all use Spring Road and Manor Road, most Birmingham New Road
(eleven of fifteen) and Millfields Road (nine); three instructors' channels have videos on the Bilston and Coseley
roundabouts. One route goes south and east round Coseley and Bilston, the other north and west by Parkfield Road and
Birmingham New Road.

## 1. Find the centre as it is now: Spring Road, Ettingshall

- gov.uk's Find a driving test centre (WV4 6JX, 11 December 2026): Spring Road, Spring Road Industrial Estate,
  Ettingshall. The pin and the postcode point are on the estate's road; the building and yard 95 m west (satellite
  imagery) are taken as the centre, as the evidence pass reads them.
- `osm-patches.json` names the estate's road and the one-way loop at its mouth "Driving Test Centre", so the planner can
  start the car on the estate road and bring it back.

## 2. Read the evidence, then choose

`content/sources/pass2/wolverhampton-evidence.json`: routepov.com's 15 recorded tests, YouTube titles and search-page
lines (no video could be watched), Drive Johnson's tip, FSK (no page), two generated guides and the old Ashland Street
lists for roads further out.

What the map changed:

- **Ettingshall Road and Bilston Road.** The evidence pass suggested a route north by Ettingshall Road and Bilston Road
  into Bilston. Bilston Road is mapped as a dual carriageway, and Ettingshall Road joins only its westbound side: the
  planner went round by side streets for the right turn. Run the other way, the left turn from Wolverhampton Street on to
  the A41 at its lights could not be planned either (the plan went round by Bell Street). Route 1 goes round Coseley and
  Bilston from the south instead, by the Black Country Route, the way the roundabout videos have it.
- **Birmingham New Road into Manor Road.** The right turn from Birmingham New Road north-westbound into Manor Road is not
  open as mapped (the plan went on to the Walton Road lights and back). So route 1 leaves by Manor Road (left on to
  Birmingham New Road) and route 2 comes back by it (left off Birmingham New Road).
- **No right turn** on the evidence roads could be planned; route 1 has emerging right.

## 3. Build the scene

One OpenStreetMap download round the scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py w.osm 52.5640 -2.0970 1700 6 --patches content/packs/wolverhampton/osm-patches.json
node tools/scenes/build_scene.mjs wolverhampton-route-1 "Wolverhampton" 52.5640 -2.0970 1700 w.osm 52.56350,-2.10274 52.56347,-2.10130 318277193,318277194
```

3.5 km square (about 830 KB), from Parkfield Road and Birmingham New Road in the west to Bilston and Coseley in the east.
Both routes use it.

## 4. Plan the line, probe it, script the road users

As Tilbury (`../tilbury/HOW_WE_BUILT_IT.md` section 4): the car's way planned through points on the scene's roads, a
probe listing roads, rings, stop lines and crossings by metres along it, the road users' paths planned on the scene's
roads and cut to length. Things to know here:

- **Lights with someone crossing the road turned into** (route 1's Birmingham New Road and Manor Road lights, route 2's
  Parkfield Road, Birmingham New Road and Manor Road lights): no crossing is mapped at these junctions' mouths, so the
  pedestrian crosses the road turned into 20 to 36 m past the stop line, kerb to kerb, while the junction's lights are
  red.
- **Coseley Road Island**: the planner will not take a road user from Coseley Road round past the Black Country Route's
  entry, so the grey car's way is its planned approach, then the ring's own line.
- **The cyclists** coming past the car pulled up are the car's own line, eased 2.6 m out round it.

## 5. Drive it headless

`CENTRE=wolverhampton ROUTES=wolverhampton-N npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in
`ROUTES.md`). Both routes drove the right answers to a pass as first built.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the building, bays and the loop's
lanes confirmed on site, gov.uk rechecked for the Science Park centre, then staging and the owner's drive.
