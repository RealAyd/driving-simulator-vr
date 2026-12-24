# How the Ballachulish route was built

Route 1 (23 December 2026, the build-all order, row 258 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Mountain Rescue Centre, Glencoe (PH49 4HP).

## 2. Choose

Glencoe has no loop of its own, so the route goes along the A82 to Ballachulish and back.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py ballachulish.osm 56.67820 -5.12240 1500 3 --patches content/packs/ballachulish/osm-patches.json
node tools/scenes/build_scene.mjs ballachulish-route-1 "Ballachulish" 56.67820 -5.12240 1350 ballachulish.osm 56.6825,-5.1060
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them. The 12 m between Loan Fern and West Laroch is named West Laroch.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/ballachulish.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
