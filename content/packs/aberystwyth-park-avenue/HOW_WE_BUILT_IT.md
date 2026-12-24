# How the Aberystwyth (Park Avenue) route was built

Route 1 (23 December 2026, the build-all order, row 10 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Aberystwyth Football Club, Park Avenue (SY23 1PG). The way in is where Park Avenue meets Boulevard St Brieuc. Its 18 traces are from this site.

## 2. Choose

An earlier try could not close the loop back to Llanbadarn Road. It closes by Ffordd Sulien, Quebec Road and Llanbadarn Road once a 12 m link at the end of Northgate Street is named.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py abe.osm 52.4100 -4.0700 2000 4 --patches content/packs/aberystwyth-park-avenue/osm-patches.json
node tools/scenes/build_scene.mjs aberystwyth-park-avenue-route-1 "Aberystwyth (Park Avenue)" 52.41045 -4.07147 950 abe.osm 52.41025,-4.07985
python3 tools/centres/finish/split.py public/scenes/aberystwyth-park-avenue-route-1.json.gz park-avenue-1482638947 none-at-start
```

`osm-patches.json`: the way in named "Driving Test Centre", and the link at the end of Northgate Street named by its road number (A487). An island our layout rule put at Park Avenue's end is taken out (`split.py`): the map has none.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/aberystwyth-park-avenue.spec.json` (`node tools/centres/draft/gen.mjs`).
Small `shifts` keep the wheels on the road at the two roundabouts and at the turn into Thespian Street.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
