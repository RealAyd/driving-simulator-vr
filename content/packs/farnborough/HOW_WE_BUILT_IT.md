# How the Farnborough routes were built

A requested centre (12 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, to
the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Bedford (`../bedford/HOW_WE_BUILT_IT.md`).
Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to Aerospace Boulevard and Government House Road
out of the centre, Queen's Roundabout, Farnborough Road both ways, Pinehurst Roundabout, Elles Road and Meudon Avenue.

## 1. Find the centre as it is now: Cirrus, Hercules Way

- **Farnborough**: 35 Hercules Way, Aerospace Boulevard, Unit C1, Cirrus, Farnborough GU14 6UU: gov.uk's Find a driving
  test centre (searched for GU14 6UU, 12 December 2026). Older sources (drivingtesttips.biz) give the Hawley Lane site.
- **Which car park**: gov.uk's pin falls on the offices on the west side of Hercules Way. OpenStreetMap maps a car park
  named "Driving Test Centre Parking" (way 727832195) on the east side, 30 to 60 m from the pin, with its own service
  road out to Hercules Way. `osm-patches.json` names that service road (way 28048900) and the car park's two aisles
  (1325487623, 1325487624) "Driving Test Centre", and reads Arrow Road's mouth as three lanes (section 5). To confirm on
  site.

## 2. Read the evidence, then choose

`content/sources/pass2/farnborough-evidence.json`: routepov.com's 26 recorded tests (Aerospace Boulevard, Farnborough
Road and Government House Road 26 of 26, Queen's Roundabout 23, Hercules Way 21, Pinehurst Roundabout 19, Elles Road 17,
Meudon Avenue 16), the chapter lines of one route publisher, and four instructors' pages.

- **Route 1** goes east and north: Aerospace Boulevard, Government House Road, the Queen's Gate lights, Queen's
  Roundabout, Farnborough Road north, right into Alexandra Road's side road and right again, a pull-up and move-off, the
  St Albans roundabout third exit, back down Farnborough Road and right into Hercules Way.
- **Route 2** goes further north and west: Queen's Roundabout, Farnborough Road to Pinehurst Roundabout (first exit),
  Elles Road through the Sulzers Roundabout, the Meadowgate Roundabout fourth exit, the Arrow Road mini-roundabout, a
  pull-up and move-off by Beverley Crescent, back by Elles Road and Government House Road to the Aerospace Boulevard zebra.

What the map changed:

- **Pinehurst Roundabout's south-east arc** is not one the planner takes: route 2's car there runs on a path laid by
  hand along the ring's centre line.
- **Meadowgate's service exit** counts as an exit only when its ways are in the scene: route 2's scene keeps ways
  348869838 and 348869841, so the instruction is the fourth exit, as on the road.
- **Route 2 has no lights, emerging right or right turn across traffic; route 1 has all three.** Route 1 has no
  mini-roundabout; route 2 has one.

## 3. Build the scenes

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.279056 -0.760426 930 5 --patches content/packs/farnborough/osm-patches.json
node tools/scenes/build_scene.mjs farnborough-route-1 "Farnborough" 51.279056 -0.760426 930 r1.osm 51.274106,-0.770898 51.273945,-0.770876 28048900,1325487623,1325487624
python3 -I tools/centres/fetch_osm.py r2.osm 51.281527 -0.762220 1030 6 --patches content/packs/farnborough/osm-patches.json
node tools/scenes/build_scene.mjs farnborough-route-2 "Farnborough" 51.281527 -0.762220 1030 r2.osm 51.274106,-0.770898 51.273945,-0.770876 28048900,1325487623,1325487624,348869838,348869841
```

Route maps: `content/sources/pass2/farnborough/farnborough-route-1.png` and `farnborough-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Bedford: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and parked cars by metres along it, each road user's path planned and cut to length.

## 5. Drive it headless

`CENTRE=farnborough ROUTES=farnborough-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the line passed a car parked on Aerospace Boulevard too close, and ran on the footway leaving the Aerospace Boulevard roundabout | The line moved off both (`shifts`) |
| Route 1: the line ran on the footway where the A3011 splits before Queen's Roundabout coming back | The line moved 3 m left there |
| Route 1: the car touched the splitter bollard at the Aerospace Boulevard roundabout and the island nose at Guildford Road East | The line eased away from each, in both directions round the roundabout |
| Routes 1 and 2, coming back west out of the Aerospace Boulevard roundabout: the line passed the splitter island's bollard on the wrong side, and, moved back, the car cut the left turn out of the ring on to the kerb corner | The way out of the ring moved right, so the car turns west before the island, and the line past the bollard moved left: 0.35 m clear of the kerb, 1.25 m from the bollard (more than the 1.1 m the car's half width needs) |
| Route 2: the line into Cody Road jogged right off Arrow Road's carriageway at the small roundabout, and the car, lagging it, ran on to the kerb | The line moved right on the approach, so the jog is spread out |
| Route 2: coming back off the same roundabout into Arrow Road, the way out between the splitter island's bollard and the kerb corner (mapped two lanes, 5.5 m) was narrower than the car turning off the ring: it touched one or the other whichever way the line moved | Arrow Road's last 48 m read as three lanes, the flared mouth of a roundabout arm (`osm-patches.json`, as at Gillingham) |
| Route 1, traffic pattern 4: a car met the car at Church Road West's mouth on Aerospace Boulevard | The zebra's challenge keeps that stretch clear (`quietUntil` and a quiet circle) |
| Route 1, traffic pattern 14: a car came within 0.1 m at the Alexandra Road side road | The emerge challenge keeps the side road clear to the pull-up (`quietUntil`) |
| Route 1: 248 m between the move-off and the St Albans roundabout's instruction | The instruction moved back |
| Route 2: pulling in to the kerb on Beverley Crescent's south side put the car on the footway, and the cyclist's path passed parked cars | The pull-up moved to the north side, without a pull-in shift, and the cyclist's path was planned again |
| Route 2: the Pinehurst junction did not count as known (the ring's centre was over 60 m from the instruction) | The way in from Farnborough Road, named by two sources, was added to the evidence as a junction |
| Route 1, traffic pattern 4: waiting at the Aerospace Boulevard roundabout's give way line on the way out, beside the splitter's bollard, the car touched it turning in from standstill | The first challenge keeps the roundabout clear until the car is through it (`quietUntil`) |
| Route 2, with traffic: at the Aerospace Boulevard roundabout's give way line the car touched the splitter's bollard turning in from standstill (pattern 4), and cars coming out of Shoe Lane held it for good (pattern 14) | The first challenge keeps the roundabout and the end of Shoe Lane clear until the car is past them (`quietUntil`), as on route 1 |
| Route 2, traffic pattern 14: queued at the Boundary Road lights beside a car in the other lane, the car stood with its front on the stop line, held by that car, and crept over the line on red when it moved | The approach to the Boundary Road lights kept clear while the first challenge is in hand, until the car is through them |
| Route 2, Skip ahead with traffic: a car coming out of Beverley Crescent met the car face to face in its mouth (0.248 m) | The mini-roundabout's challenge keeps the mouth clear until the car is on Beverley Crescent |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the centre's car park confirmed on
site, then staging and the owner's drive.

## Route 3

Built 20 December 2026 by `../ROUTE34_BUILD_BRIEF.md`. A wider download with the centre's map fixes, and a scene
centred north-east of the centre:

```
python3 -I tools/centres/fetch_osm.py fb.osm 51.281 -0.765 2200 5 --patches content/packs/farnborough/osm-patches.json
node tools/scenes/build_scene.mjs farnborough-route-3 "Farnborough" 51.281 -0.765 1500 fb.osm 51.274106,-0.770898 51.273945,-0.770876 28048900,1325487623,1325487624
```

Each car's way is planned on the scene's roads by the route planner, in its left lane, and cut to the stretch round its
junction; the car leaving along Hercules Way is route 1's, moved to the scene's origin. The pull-up on Church Road East is
placed between the cars parked on its far side, so the cyclist passes clear of them. At Pinehurst Roundabout a car
scripted to come round from Farnborough Road north never reached its mark in traffic (the car stood at the line for the
whole run), so that challenge has nothing coming round: the decision is to signal and go without stopping.

**Route 4** is not built: south of Government House Road (Shoe Lane, Forge Lane, Farnborough Road south) the map gives
no way in from the east except a U-turn at the Queens Gate Road lights, and the north-west, east and north-east are
routes 1 to 3.
