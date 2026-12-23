# How the Slough (London) route was built

Route 1 (23 December 2026, the build-all order, row 43 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

12 Waterside Drive (SL3 6EZ). Its 32 traces are from this site. drivingtesttips.biz's lists start from the former Grays Place site and are not used.

## 2. Choose

An earlier try stopped at a 2.2 km loop with room for six challenges. High Street and London Road, both traced, make it 6 km. It was first built the other way round: the right turn out of High Street into London Road was sharper than the car could follow, so it runs so that this is a left turn.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py slo.osm 51.5085 -0.5580 2200 4 --patches content/packs/slough-london/osm-patches.json
node tools/scenes/build_scene.mjs slough-london-route-1 "Slough (London)" 51.50158 -0.55410 980 slo.osm 51.50895,-0.5470
python3 tools/centres/finish/split.py public/scenes/slough-london-route-1.json.gz langley-road-609456338 none-at-start
python3 tools/centres/finish/split.py public/scenes/slough-london-route-1.json.gz langley-road-157621623 none-at-end
```

`osm-patches.json`: short unnamed links at the High Street and London Road lights, and the left turn lane into Waterside Drive, named as the roads they belong to. Two islands our layout rule put at the Spencer Road roundabout, where the map has none, are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/slough-london.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
