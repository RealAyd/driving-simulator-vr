# Burton on Trent: how the route was built

Built on 14 December 2026 for a Premium request, to `../OWNER_REVIEW_STANDARD.md` and `../BATCH_BUILD_BRIEF.md`. Route 2
followed on 16 December 2026 (`../ROUTE2_BUILD_BRIEF.md`, section 6 here).

## 1. The centre

- gov.uk's Find a driving test centre (DE14 2TG, 14 December 2026): Burton on Trent, Wellington Park. Pin 52.795825,
  -1.656997.
- OpenStreetMap does not tag the centre. Satellite imagery (viewed, not kept) shows a motorcycle manoeuvring pad
  beside a service road off the north-east arm of the small roundabout at the end of Wellington Park, with a small
  building and car park at its top. That yard is taken as the centre; which building it is, is to confirm on site.
- The centre moved at some time (old lists start at Victoria Crescent), so old lists count only for roads further out.

## 2. Evidence

`content/sources/pass2/burton-on-trent-evidence.json`: the sources read, what each names, and each road and junction
with its confidence. Recorded traces (routepov.com's centre page), a local instructor's video titles, and the old
published lists. Nothing is copied: the route is our own choice among the roads and junctions named.

## 3. The map and the scenes

One map file for the area, patched, then one scene a route:

```
python3 -I tools/centres/fetch_osm.py <scratch>/all.osm 52.796499 -1.65982 1200 4 --patches content/packs/burton-on-trent/osm-patches.json
node tools/scenes/build_scene.mjs burton-on-trent-route-1 "Burton on Trent" 52.799778 -1.657591 760 <scratch>/all.osm 52.795214,-1.656551 52.795331,-1.656834 922005199,877420556,506394789,241826864,728094971
node tools/scenes/build_scene.mjs burton-on-trent-route-2 "Burton on Trent" 52.791783 -1.664425 600 <scratch>/all.osm 52.795214,-1.656551 52.795331,-1.656834 922005199,877420556,506394789,241826864,728094971
```

Service ways included: the centre's service road and yard road (922005199, 877420556); the garden centre's customer
way in (506394789), so the Wellington Park roundabout has its real exits; the short way across between Wellington
Road's carriageways at the crossroads (241826864) and the private arm opposite Wellington Park (728094971).

`osm-patches.json` (each with its reason):

| Way | Change | Why |
|---|---|---|
| 922005199, 877420556 | named "Driving Test Centre" | Unnamed ways into the centre: named so the planner takes them |
| 28480586, 49263439 | named "Parkway" | Short unnamed ways in to the Shobnall Road roundabout; the planner does not take an unnamed road under 40 m |
| 24385097 | named "Eighth Avenue" | A 17 m unnamed link south of the Wellington Road roundabout (for route 2; the name is to confirm) |
| 241826864 | named "Wellington Park" | The 9 m way across the crossroads, so right turns out of and into Wellington Park can be planned |

## 4. Choosing route 1

Every recorded test uses Wellington Park and Wellington Road; four of six use Shobnall Road; the old lists take Parkway
and its roundabouts; a local instructor calls the right turn off Wellington Road into Wellington Park "the last
junction you will do". So route 1 goes clockwise: right out at the crossroads, Wellington Road, Shobnall Road, Parkway,
and back along Wellington Road from the west to that right turn.

Challenges are at least 300 m apart (the pull-up and move-off pair apart). The lights on Wellington Road before the
Shobnall Road roundabout and the roundabouts at Wellington Street, Callister Way and Third Avenue are driven through
without a challenge.

The car starts at the top of the service road rather than on the yard road: the corner between the two is too sharp
for the car's line (it ran over the pavement there).

## 5. Problems found by the headless drive, and the fixes

| Problem | Fix |
|---|---|
| Starting on the yard road, the car crossed the pavement at the sharp corner on to the service road | The start moved to the top of the service road |
| At the Wellington Road lights the car stops 2.8 m short of the first stop point chosen, so the decision never came | The stop point set where the car stops (-189.6, 505.2) |
| The car touched the bollards on Parkway's splitter islands at the Fourth Avenue roundabout (in and out) and the Third Avenue roundabout (in) | Its line kept 0.8 m left there (`shifts`) |
| Going round the small Wellington Park roundabout to the third exit, the car ran wide on to the pavement; moved 1 m in, it touched the Wellington Park splitter's bollard | The line kept 1.4 m in round the ring before the corner and 0.6 m left once past it (two `shifts`): no pavement, no bollard |
| The red car's planned way along Sixth Avenue passed a car parked at the kerb | Its path ends before the parked car |
| With traffic (pattern 14), waiting to come back on to the Wellington Park roundabout, the car touched the Wellington Park splitter's bollard; 0.8 m and 0.4 m left put it on the pavement at the corner | 0.35 m left on the way in, eased off before the corner (`shift`) |
| Turning right out of Wellington Park, and right into it on the way back, the line cut the corner of the middle island between the carriageways | The line kept 1.2 m left along the way across going out, and 1.1 m left round the corner coming back (`shifts`); the waiting point in the junction moved with it |

## 6. Route 2

The scene `burton-on-trent-route-2` was built with route 1 (section 3); no new map fixes. Route 2 starts where route 1
does (the same point in this scene's metres: route 1's plus 460 m east and 890 m north) and keeps route 1's line fixes
round the Wellington Park roundabout and into Wellington Park.

Chosen to differ from route 1 (`ROUTES.md`, route 2): out left at the crossroads, a loop south through the Eighth Avenue
mini-roundabout, Clays Lane and Main Street, Branston (the "Main Street" of 5 of 6 recorded tests, added to the evidence
file as likely), and back up the A5121. The way back through the Wellington Park roundabout, Maple Way, was looked at
for a different way out: it is a dead-end estate, so both routes share the crossroads, with different situations.

| Problem | Fix |
|---|---|
| The grey car's way across the crossroads and up Wellington Park ran 1 to 2 m from the car's own line in the narrow mouth of Wellington Park (they came within 2.0 m) | Its line moved 1.1 m to its left once in Wellington Park |
| Turning left out of the mini-roundabout, the car touched the bollard on Eighth Avenue's splitter island (the planned line takes the short link on to Eighth Avenue's start) | Its line kept 1 m left there (`shift`) |
| At the First Avenue lights the car stops 2.4 m short of the stop point chosen | The stop point set where the car stops (-433.0, 14.7) |
| The blue car going out round the car stopped on Clays Lane came too near the cars parked on the far side | The stop moved back to past Cotswold Road, where the far side is clear |
| With traffic (patterns 4 and 14), the car and a car coming the other way met on Clays Lane by Bridgford Avenue, beside parked cars, and stood (up to 73 s) | Clays Lane kept clear of traffic until the car is past the parked cars (`quietUntil`) |

## 7. Per-centre files

- `content/sources/pass2/burton-on-trent-evidence.json`, `content/sources/pass2/burton-on-trent/burton-on-trent-route-1.png`
- `content/packs/burton-on-trent/osm-patches.json`, `ROUTES.md`, this file
- `public/scenes/burton-on-trent-route-1.json.gz`, `burton-on-trent-route-2.json.gz`
- `src/decision/routes/burtonOnTrentRoute1.ts`, `burtonOnTrentRoute1Paths.ts`, `burtonOnTrentRoute2.ts`,
  `burtonOnTrentRoute2Paths.ts`; their entries in `src/decision/routes/index.ts`; straight-ahead keys in
  `tests/unit/decision.test.ts`; route 2's button in `sim/index.html`

Left for the main session (shared files): the centre's buttons in `sim/index.html`, `src/decision/routeCentres.ts`,
`src/decision/routeEvidence.json`, `public/integrations/centre-routes.json` and then
`public/integrations/centre-roads/burton-on-trent.json` (`tools/centres/centre_roads.py` only writes centres listed in
centre-routes.json), `public/centres/index.json`, `content/centres/REQUESTED_QUEUE.md`.

## Route 3 (21 December 2026)

```
python3 -I tools/centres/fetch_osm.py b3.osm 52.796274 -1.648837 1000 5
python3 -I tools/centres/patch_osm.py b3.osm patches3.json b3.osm   # osm-patches.json less the one way outside it (24385097)
node tools/scenes/build_scene.mjs burton-on-trent-route-3 "Burton on Trent" 52.796274 -1.648837 1010 b3.osm 52.795214,-1.656551 52.795331,-1.656834 922005199,877420556,506394789,241826864,728094971
```

The scene is 2.02 km square, centred 560 m east of the centre. Route map:
`content/sources/pass2/burton-on-trent/burton-on-trent-route-3.png`. The road users' paths are lane paths from the
roads' centrelines (`tools/scenes/lane_path.py`).

| Found | Fix |
|---|---|
| The Wellington Park roundabout's south arm (Maple Way) leads only into a closed estate: no way east from the centre but the crossroads | The route goes out and back by the crossroads |
| Built at 1000 m, the scene parked a car on Wellington Park just off the roundabout, which the car clipped on the way out (routes 1 and 2's scenes have none there) | Built at 1010 m: parked cars are placed by one deterministic sequence over the scene's roads, and the slightly larger scene places none there |
| The line touched the street name post and the splitter bollard at the Wellington Park roundabout | Routes 1 and 2's shifts there, in this scene's coordinates |

