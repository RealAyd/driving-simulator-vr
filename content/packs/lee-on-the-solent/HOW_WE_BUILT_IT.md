# How the Lee On The Solent route was built

Route 1 (23 December 2026, the build-all order, row 34 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

The Richard Sainsbury Building, Daedalus Drive (PO13 9JY). The map has the building; its way in is 20 m long, so the route starts on Daedalus Drive beside it. Only 5 traces are recorded from this site.

## 2. Choose

Daedalus Drive, Stubbington Lane, Gosport Road and Broom Way are all traced and make one loop. It is driven clockwise, so that its turns at lights are right turns.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py lee.osm 50.8200 -1.1950 2300 4 --patches content/packs/lee-on-the-solent/osm-patches.json
node tools/scenes/build_scene.mjs lee-on-the-solent-route-1 "Lee On The Solent" 50.81731 -1.20211 1100 lee.osm 50.8105,-1.2015
python3 tools/centres/finish/split.py public/scenes/lee-on-the-solent-route-1.json.gz daedalus-drive-581895548 none-at-end
```

`osm-patches.json`: short unnamed links at the Broom Way lights named as the roads they carry on; Broom Way given a lane each way (the map's one lane was read as one for both ways); an 11 m link there widened, as a car turning right clipped a lamp post. An island our layout rule put at the Daedalus Drive roundabout, where the map has none, is taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/lee-on-the-solent.spec.json` (`node tools/centres/draft/gen.mjs`).
The Peel Common challenge is at the lights on the roundabout itself.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
