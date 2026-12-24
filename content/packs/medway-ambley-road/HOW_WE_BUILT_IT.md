# How the Medway (Ambley Road) route was built

Route 1 (23 December 2026, the build-all order, row 278 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Ambley Road (ME8 0SJ). gov.uk: lorry and bus tests, and some car driving tests from 6 July 2026. It was Gillingham LGV.

## 2. Choose

The list's routes start and end in Campus Way. The loop keeps to the roads it names.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py medway-ambley-road.osm 51.36469 0.57484 1000 3 --patches content/packs/medway-ambley-road/osm-patches.json
node tools/scenes/build_scene.mjs medway-ambley-road-route-1 "Medway (Ambley Road)" 51.36469 0.57484 850 medway-ambley-road.osm 51.36469,0.57484
python3 tools/centres/finish/split.py public/scenes/medway-ambley-road-route-1.json.gz grosvenor-road-61832814 none
python3 tools/centres/finish/split.py public/scenes/medway-ambley-road-route-1.json.gz bailey-drive-23990870 none-at-start
```

No map fixes. Islands our layout rule put where the map has none stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/medway-ambley-road.spec.json` (`node tools/centres/draft/gen.mjs`).
Ambley Road is wide, so the pull-up is moved 1.7 m to the kerb. Background traffic is kept out of Will Adams Way just past its roundabout while the challenge there is in hand.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
