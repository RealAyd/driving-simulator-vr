# How the Ashford (London Middlesex) route was built

Route 1 (23 December 2026, the build-all order, row 257 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

18/19 Fir Tree Place, Church Road (TW15 2PJ).

## 2. Choose

The list's routes start on Fordbridge Road at the Church Road lights. The loop keeps to the roads it names.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py ashford-london-middlesex.osm 51.43295 -0.46400 1000 3 --patches content/packs/ashford-london-middlesex/osm-patches.json
node tools/scenes/build_scene.mjs ashford-london-middlesex-route-1 "Ashford (London Middlesex)" 51.43295 -0.46400 850 ashford-london-middlesex.osm 51.43295,-0.46400
```

`osm-patches.json`: short unnamed links named after the roads they join.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/ashford-london-middlesex.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
