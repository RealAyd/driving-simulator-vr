# Burton on Trent: how the route was built

Built on 14 December 2026 for a Premium request, to `../OWNER_REVIEW_STANDARD.md` and `../BATCH_BUILD_BRIEF.md`. Route 1
only for now (the owner's decision); route 2 follows later.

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

## 6. Per-centre files

- `content/sources/pass2/burton-on-trent-evidence.json`, `content/sources/pass2/burton-on-trent/burton-on-trent-route-1.png`
- `content/packs/burton-on-trent/osm-patches.json`, `ROUTES.md`, this file
- `public/scenes/burton-on-trent-route-1.json.gz` (and `-route-2.json.gz`, for the route to come)
- `src/decision/routes/burtonOnTrentRoute1.ts`, `burtonOnTrentRoute1Paths.ts`; one entry in `src/decision/routes/index.ts`;
  two straight-ahead keys in `tests/unit/decision.test.ts`

Left for the main session (shared files): the centre's buttons in `sim/index.html`, `src/decision/routeCentres.ts`,
`src/decision/routeEvidence.json`, `public/integrations/centre-routes.json` and then
`public/integrations/centre-roads/burton-on-trent.json` (`tools/centres/centre_roads.py` only writes centres listed in
centre-routes.json), `public/centres/index.json`, `content/centres/REQUESTED_QUEUE.md`.
