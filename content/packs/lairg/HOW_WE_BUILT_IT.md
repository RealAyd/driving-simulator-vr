# How the Lairg route was built

Route 1 (23 December 2026, the build-all order, row 271 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Fire Station, Main Street (IV27 4DB).

## 2. Choose

The village has one loop. Culbuie Road and Laundry Road bring it back.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py lairg.osm 58.02620 -4.39800 1000 3 --patches content/packs/lairg/osm-patches.json
node tools/scenes/build_scene.mjs lairg-route-1 "Lairg" 58.02620 -4.39800 850 lairg.osm 58.0238,-4.3985
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/lairg.spec.json` (`node tools/centres/draft/gen.mjs`).
Saval Road and most of Laundry Road are a single lane, so no road user is met there and background traffic is kept off them: two cars cannot pass.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
