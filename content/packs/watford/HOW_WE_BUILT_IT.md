# How the Watford route was built

Route 1 (23 December 2026, the build-all order, row 5 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

CP House, Otterspool Way (WD25 8HU), on the side road beside the A41. Its 17 traces are from this site.

## 2. Choose

An earlier try stopped at 35% on traced roads: it looked for a loop that did not need the Berrygrove Interchange. Aldenham Road can be driven down and back, turning round at the Bushey Hall Road roundabout, which has separate ways in and out. Only Park Avenue and Bushey Mill Lane are not traced.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py wat.osm 51.6664 -0.3652 2000 4 --patches content/packs/watford/osm-patches.json
node tools/scenes/build_scene.mjs watford-route-1 "Watford" 51.66056 -0.36954 950 wat.osm 51.66667,-0.36477
python3 tools/centres/finish/split.py public/scenes/watford-route-1.json.gz park-avenue-8457189 none-at-start
python3 tools/centres/finish/split.py public/scenes/watford-route-1.json.gz bushey-mill-lane-8457192 none-at-start
```

No map fixes. Two islands our layout rule put at the Park Avenue roundabout, where the map has none, stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/watford.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
