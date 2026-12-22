# Stevenage: how the route was built

Built on 14 December 2026 (a requested centre, Premium). Route 2 followed on 16 December 2026 (section 7).

## 1. Evidence

`content/sources/pass2/stevenage-evidence.json` (the method in `content/sources/pass2/INSTRUCTIONS.md`): gov.uk for the
address and pin, routepov.com's centre page (nine recorded tests, road counts), the ten published lists, and YouTube
titles. 7 confirmed and 57 likely roads, 7 confirmed and 9 likely junctions. fskdriving.co.uk could not be reached.
Nothing was copied from a published route: the sources say which roads and junctions tests use, and the route was drawn
on the map from those.

## 2. The centre

gov.uk's pin is on Drapers Way. The lists start and end on Primett Road, and the only place to wait there is the public
car park on its west side, 50 m from the pin. Its three ways are unnamed in OpenStreetMap, so `osm-patches.json` names
them "Driving Test Centre": the way in and out (141257156), the one-way aisle (141257191) and the link across the aisle
(1507927518).

## 3. The scene

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.911452 -0.210595 600 4 --patches content/packs/stevenage/osm-patches.json
node tools/scenes/build_scene.mjs stevenage-route-1 "Stevenage" 51.911452 -0.210595 600 r1.osm 51.910240,-0.209130 51.910400,-0.209180 141257156,141257191,1507927518
```

`public/scenes/stevenage-route-1.json.gz`: 261 roads, 6 mini-roundabouts, 4 zebra crossings. The Lytton Way and Trinity
Road roundabout is a ring to the engine (about 36 m radius). The Old Town one-way system (James Way, Lytton Way, High
Street) is tagged as a roundabout but is too long to be one to the engine: one-way streets.

## 4. The route

`src/decision/routes/stevenageRoute1.ts` and `stevenageRoute1Paths.ts`. The car's way is planned on the scene's roads
through the route's waypoints; the road users' lane paths are planned the same way, cut and written to the Paths file.
Two paths were finished by hand:

- **The green car at the roundabout**: the planner took it out by Trinity Road and back in. Its path follows the ring's
  outer lane past the Trinity Road entry instead, then the planned line out down Lytton Way.
- **The silver car at the way in** (challenge 8): the planned line eases out early for a car parked at the kerb 20 m
  further up Primett Road, across the centre line beside the car waiting to turn. Its path keeps to its own lane past
  the waiting car and eases out after it.

The cyclist's path is the car's own line on Fairview Road, eased 2.1 m out round the car pulled in 0.5 m to the kerb.

## 5. Tuning from the drives

| What the drive showed | Change |
|---|---|
| The car's middle on the pavement turning out of the aisle's west side across the link (a right angle between two 2.8 m ways) | Start on the aisle's east side, which runs straight to the way out |
| The speed limit sign's post hit leaving the Pound Avenue mini-roundabout | The line 0.7 m tighter round the mini-roundabout (a shift to the right) |
| The car's middle over the corner of the pavement turning from Drapers Way into High Street, and on the inside of the bend into Letchmore Road | The line 0.9 m wider at the first, 0.8 m off the inside at the second |
| The stop at the roundabout placed 1.9 m from where the car stands at the give way line | The stop point moved to where the car stands |

## 6. Checks

- `node tools/centres/check_route.mjs stevenage-1`: passes (98% on confirmed or likely roads, 6 of 8 at known
  junctions, spacing met; note: no traffic lights).
- `npx tsc --noEmit -p .`: passes.
- `npx vitest run tests/unit/decision.test.ts`: the Stevenage route passes every rule. `stevenage-1:high-street-zebra`
  is added to the list of challenges that go ahead (no turn).
- `ROUTES=stevenage-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: see `ROUTES.md`.

## 7. Route 2

Built on 16 December 2026 in its own scene, east of route 1's:

```
python3 -I tools/centres/fetch_osm.py r2.osm 51.909161 -0.201275 620 4 --patches content/packs/stevenage/osm-patches.json
node tools/scenes/build_scene.mjs stevenage-route-2 "Stevenage" 51.909161 -0.201275 620 r2.osm 51.910240,-0.209130 51.910400,-0.209180 141257156,141257191,1507927518
```

`public/scenes/stevenage-route-2.json.gz`: 250 roads, 4 mini-roundabouts, 4 zebras, 2 signal crossings, 4 sets of
traffic lights. The car starts where route 1's does (this scene's metres: route 1's less 640 m east and 255 m north).
No new map fixes.

The loop route 1's notes planned, with its challenges chosen to differ from route 1's (`ROUTES.md`, route 2). The car
park's aisle lies within 20 m of Primett Road, so the way back is planned through a point on the aisle's far side,
beyond that reach, to turn in rather than drive past.

| What the drive showed | Change |
|---|---|
| The speed limit sign's post hit leaving the Pound Avenue mini-roundabout by the third exit, as on route 1 | The line 0.7 m tighter round the mini-roundabout there (a shift to the right) |
| The cyclist's and the silver car's ways up Primett Road ran close by the car parked at the kerb by the car park's way in | Their lane paths planned clear of the parked cars, as the car's own is |
| With traffic (pattern 14), a car coming along Sish Lane out round the cars parked on its far side met the car between the crossing and Barclay Crescent, and stood near the 45 s limit; another came into the Letchmore Road mini-roundabout as the car stopped there | Sish Lane kept clear of traffic from the crossing to Barclay Crescent (`quietUntil`); the mini-roundabout's instruction given 40 m earlier, and its south-west arm kept clear too |

## 8. Left for the main session

Shared files this build did not touch: `src/decision/routeCentres.ts` (`stevenage:'Stevenage'`), the route's button in
`sim/index.html`, `src/decision/routeEvidence.json` (`node tools/centres/check_route.mjs --all --json`),
`public/integrations/centre-routes.json` and then `python3 -I tools/centres/centre_roads.py stevenage`, the voice
recordings (`tools/voice/make_voice.mjs`), and the status in `content/centres/REQUESTED_QUEUE.md`.

## 9. Route 3 (21 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`: more routes, each different from every route at the centre.

- **Evidence first.** routepov.com's 9 recorded tests from this centre name Drapers Way, High Street, Lytton Way, James
  Way, Hitchin Road, Almonds Lane, Letchmore Road and Stevenage Road most; fskdriving.co.uk has no page (404); YouTube's
  results could not be read from here. Routes 1 and 2 take the west and the east; route 3 takes the Old Town north-east
  by Walkern Road and Almonds Lane, back by North Road.
- **Scene.** A fresh download round the centre (the centre's fixes applied), the scene 1.5 km square:

  ```
  node tools/scenes/build_scene.mjs stevenage-route-3 "Stevenage" 51.91500 -0.20300 750 wide.osm 51.910240,-0.209130 51.910400,-0.209180 141257156,141257191,1507927518
  ```

- **Line and road users** as routes 1 and 2: the way planned through points and probed; the cars giving way at the
  junctions on lane paths planned from the map; the cyclist on the car's own line eased out round it at the kerb;
  pedestrians on straight lines across the zebras.

| What the drive showed | Change |
|---|---|
| With traffic (pattern 14), traffic round the James Way mini-roundabout held the car on the High Street and Drapers Way, and it ended 29 m short of the end | The High Street kept clear from the mini-roundabout to Drapers Way while the car drives it (`quietUntil`), and the mini-roundabout's and Drapers Way's ends kept clear |

## 10. Route 4 (21 December 2026)

As route 3, south: Lytton Way (on all 9 recorded tests) and the new town's roundabouts.

- **Scene.** The same download, Lytton Way's unnamed northbound pieces named first (`osm-patches.json`, twelve ways), the
  scene 1.6 km square:

  ```
  python3 -I tools/centres/patch_osm.py wide.osm content/packs/stevenage/osm-patches.json wide4.osm
  node tools/scenes/build_scene.mjs stevenage-route-4 "Stevenage" 51.90500 -0.20350 800 wide4.osm 51.910240,-0.209130 51.910400,-0.209180 141257156,141257191,1507927518
  ```

- **Line and road users** as routes 1 to 3: the way planned through points and probed (through points that snapped to the
  other carriageway of Lytton Way taken out); each roundabout's road user on its ring's line from the arm before the
  car's entry, round past it and off by the next exit; the pedestrian on a straight line across the signal crossing.

| What the drive showed | Change |
|---|---|
| With traffic (pattern 14), a car just ahead of the learner's went on to the Fairlands Way roundabout and gave way there to the blue car coming round | The roundabout's direction given 55 m earlier, past the last side road, and Lytton Way kept clear from there to the roundabout |
| With traffic (pattern 4, and with Skip ahead), cars held at junctions beyond the Monkswood Way and Six Hills roundabouts stood where the grey and green cars' paths ended | Both paths end 25 m sooner, the "clear" moment with them |
