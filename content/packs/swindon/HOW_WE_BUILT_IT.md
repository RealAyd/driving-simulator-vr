# How the Swindon routes were built

A requested centre (11 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the recorded tests point to
Mead Way and Peatmoor Way on every test, then Great Western Way, Tewkesbury Way, the Hillmead roundabout, Purton Road
and Roughmoor Way; each route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now: 1 Fenn Close

- **Swindon** (the car test centre; Swindon LGV at Chisledon Camp is a separate lorry and bus centre): 1 Fenn Close,
  Peatmoor, SN5 5BL, gov.uk's Find a driving test centre (searched for SN5 5BL, 11 December 2026), matched by
  drivingtesttips.biz's centre page and routepov.com. Not a move: the Drakes Way address pass 1 met is the older site.
- **Which building**: gov.uk's pin is on OpenStreetMap's centre building (way 167486312), 6 m away, on Fenn Close, a
  cul-de-sac off Peatmoor Way. The car park aisle (way 167486314) is named "Driving Test Centre" in `osm-patches.json`
  so the planner can start and finish there.

## 2. Read the evidence, then choose

`content/sources/pass2/swindon-evidence.json`: routepov.com's 15 recorded tests (road counts from its centre page; the
route pages are kept out of automated reading by the site's robots rules and were not read), the titles and timestamps
of instructors' YouTube videos (the videos themselves answer this machine with YouTube's bot check), drivingtesttips.biz's
centre page. FSK Driving has no Swindon page. The only Swindon route lists (intensivelessons.co.uk, drivingtesttips.biz)
describe the older site and are not used.

- **Route 1** (south-west and back up Mead Way) takes Peatmoor Way, Roughmoor Way, Tewkesbury Way, Tewkesbury Cross and
  Mead Way through the Hillmead roundabout: 4.8 km, 77% on the evidence's roads, 4 of 8 at known junctions.
- **Route 2** (north) takes Mead Way, the Pepperbox Hill mini-roundabout, Cowleaze, the Sparcells roundabout and Purton
  Road, and comes home by Hillmead Drive and the Century Road roundabout: 5.4 km, 55%, 3 of 8.
- **Not taken**: The Meads, Great Western Way, Mannington, Bruce Street Bridges and Blagrove (1.3 to 3 km out, big
  roundabouts with lights on a dual carriageway): a loop to them and back with eight challenges needs a scene about 3 km
  square. A third route there is the next step if the owner wants it.

What the map changed:

- **Pepperbox Hill west does not go through** to Shearwood Road and Swinley Drive on the map, so route 2 reaches Cowleaze
  from the mini-roundabout by Tower Road, Horcott Road, Ratcoombe Road, Letterage Road, Swinley Drive and The Buffer.
- **Route 2's first way home** (straight back from the Wild Duck Mead roundabout) left it at 47% on the evidence's roads;
  going on to the Hillmead roundabout and round Hillmead Drive to the Century Road roundabout (both named) brought it to
  55%, and gave the route a third exit at a roundabout.
- **The Buffer meets Cowleaze** as a left turn (route 2's emerging decision is left, as its leaving one is; route 1 has
  the emerging right).

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.56678 -1.83198 1000 5 --patches content/packs/swindon/osm-patches.json
node tools/scenes/build_scene.mjs swindon-route-1 "Swindon" 51.56678 -1.83198 1000 r1.osm 51.57450,-1.83262 51.57462,-1.83254 167486314
python3 -I tools/centres/fetch_osm.py r2.osm 51.578642 -1.834144 700 4 --patches content/packs/swindon/osm-patches.json
node tools/scenes/build_scene.mjs swindon-route-2 "Swindon" 51.578642 -1.834144 700 r2.osm 51.57450,-1.83262 51.57462,-1.83254 167486314
```

Route 1's scene is 2 km square, centred 870 m south of the centre (from Peatmoor Way to Tewkesbury Cross); route 2's
1.4 km square, centred 450 m north (from Peatmoor Way and Hillmead Drive to Purton Road and Mustang Way). The car starts
in the car park aisle, facing Fenn Close. Route maps (OpenStreetMap roads, the planned line and the eight challenges):
`content/sources/pass2/swindon/swindon-route-1.png` and `swindon-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing lights, crossings,
roundabouts and mini-roundabouts by metres along it, each roundabout's arms listed by bearing to count the exits as on
the road, and each road user's path planned on the scene's roads. The cyclists are the car's own line, eased 3.2 m out
round the car at the kerb and back in.

## 5. Drive it headless

`CENTRE=swindon ROUTES=swindon-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000` (results
in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: leaving Tewkesbury Cross, the car's line clipped the kerb where the one-lane exit splits from the slip road beside it (in all four drives) | The line moved 1.5 m right through the split (`shifts`) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), where tests wait to leave the car
park confirmed on site, then staging and the owner's drive.
