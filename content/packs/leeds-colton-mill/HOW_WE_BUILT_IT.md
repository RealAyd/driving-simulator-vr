# How the Leeds (Colton Mill) route was built

Route 1 (23 December 2026, the build-all order, row 273 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Colton Mill (LS15 9JN). Its 15 traces are from this site.

## 2. Choose

A short loop almost wholly on traced roads.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py leeds-colton-mill.osm 53.79380 -1.43728 1000 3 --patches content/packs/leeds-colton-mill/osm-patches.json
node tools/scenes/build_scene.mjs leeds-colton-mill-route-1 "Leeds (Colton Mill)" 53.79380 -1.43728 850 leeds-colton-mill.osm 53.79380,-1.43728
python3 tools/centres/finish/split.py public/scenes/leeds-colton-mill-route-1.json.gz colton-lane-4907492 none-at-start
python3 tools/centres/finish/split.py public/scenes/leeds-colton-mill-route-1.json.gz bullerthorpe-lane-4674758-0 none-at-start
```

No map fixes. Islands our layout rule put where the map has none stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/leeds-colton-mill.spec.json` (`node tools/centres/draft/gen.mjs`).
Background traffic is kept out of the School Lane mini-roundabout and the road just after it while the challenge there is in hand.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
