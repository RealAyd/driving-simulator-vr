# How the Rothesay route was built

Route 1 (23 December 2026, the build-all order, row 283 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

9 King Street (PA20 0DG). King Street is one way.

## 2. Choose

A longer loop by Eastlands Road was 38% on traced roads. Turning back at Leopold Road keeps it to the front.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py rothesay.osm 55.83910 -5.04380 1400 3 --patches content/packs/rothesay/osm-patches.json
node tools/scenes/build_scene.mjs rothesay-route-1 "Rothesay" 55.83910 -5.04380 1250 rothesay.osm 55.8363,-5.0560
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/rothesay.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
