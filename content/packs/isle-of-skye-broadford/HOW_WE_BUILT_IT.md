# How the Isle of Skye (Broadford) route was built

Route 1 (23 December 2026, the build-all order, row 270 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Fire Station, Old School House (IV49 9AQ), on Rathad na Seann Sgoile.

## 2. Choose

Pàirc an Aoil (the list's Lime Park) does not join the A87 at its west end, so the car turns round by Rathad na h-Atha (the list's Ford Road).

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py isle-of-skye-broadford.osm 57.24135 -5.90750 1050 3 --patches content/packs/isle-of-skye-broadford/osm-patches.json
node tools/scenes/build_scene.mjs isle-of-skye-broadford-route-1 "Isle of Skye (Broadford)" 57.24135 -5.90750 900 isle-of-skye-broadford.osm 57.2425,-5.9130
python3 tools/centres/finish/split.py public/scenes/isle-of-skye-broadford-route-1.json.gz sealladh-a-bh-igh-39894251 none-at-start
python3 tools/centres/finish/split.py public/scenes/isle-of-skye-broadford-route-1.json.gz rathad-a-ghlinne-39894066 none-at-start
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them. Islands our layout rule put where the map has none stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/isle-of-skye-broadford.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
