# How the Bristol (Kingswood) route was built

Route 1 (23 December 2026, the build-all order, row 22 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

The Siston Centre, Station Road (BS15 4GQ). The map has the centre and its way in. Its 15 traces are from this site.

## 2. Choose

An earlier try reached 46% on traced roads. Going out by Station Road Link, turning round at Siston Hill Roundabout (on 8 of the 15 traces), and coming back down Station Road adds about 1 km of traced road.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py kin.osm 51.4720 -2.4850 2000 4 --patches content/packs/bristol-kingswood/osm-patches.json
node tools/scenes/build_scene.mjs bristol-kingswood-route-1 "Bristol (Kingswood)" 51.47443 -2.49048 850 kin.osm 51.47169,-2.48855 - 448661667
```

`osm-patches.json`: the way in named "Driving Test Centre".

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/bristol-kingswood.spec.json` (`node tools/centres/draft/gen.mjs`).
The Siston Hill challenge is its entry lights, with the instruction for the roundabout (the fourth exit, back the way the car came).
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
