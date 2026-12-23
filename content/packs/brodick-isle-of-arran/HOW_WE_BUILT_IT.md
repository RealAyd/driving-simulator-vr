# How the Brodick (Isle of Arran) route was built

Route 1 (23 December 2026, the build-all order, row 262 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Royal Mail Delivery Office, Mayish Road (KA27 8AU). Alma Road is the road beside it.

## 2. Choose

Shore Road and Alma Road make the village's one loop; Sheean Drive turns the car round at the north end.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py brodick-isle-of-arran.osm 55.57800 -5.15000 1100 3 --patches content/packs/brodick-isle-of-arran/osm-patches.json
node tools/scenes/build_scene.mjs brodick-isle-of-arran-route-1 "Brodick (Isle of Arran)" 55.57800 -5.15000 950 brodick-isle-of-arran.osm 55.5760,-5.1500
```

`osm-patches.json`: the A841 along the front is named Shore Road. The map names its north end so, and the Douglas Hotel by the pier gives its address as Shore Road, KA27 8AW. Without the name the share is lower.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/brodick-isle-of-arran.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
