# How the Pitlochry route was built

Route 1 (23 December 2026, the build-all order, row 282 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Pitlochry Fire Station, 16 Atholl Road (PH16 5BX), temporarily and until further notice (gov.uk). The 5 traces do not say which site they start from.

## 2. Choose

The town has one loop, through Moulin. East Moulin Road is the only way back.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py pitlochry.osm 56.70805 -3.72974 950 3 --patches content/packs/pitlochry/osm-patches.json
node tools/scenes/build_scene.mjs pitlochry-route-1 "Pitlochry" 56.70805 -3.72974 800 pitlochry.osm 56.7021,-3.7300
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/pitlochry.spec.json` (`node tools/centres/draft/gen.mjs`).
The route finishes 250 m past the centre, so that it meets the signal crossing. Background traffic is kept out of the St Colm Place mini-roundabout and the sharp turn after it while the challenge there is in hand.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
