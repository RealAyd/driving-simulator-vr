# How the Islay Island route was built

Route 1 (23 December 2026, the build-all order, row 269 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Council Offices, Jamieson Street, Bowmore (PA43 7HL).

## 2. Choose

The list's roads are Bowmore's own streets, and the loop is made of them.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py islay-island.osm 55.75565 -6.28780 850 3 --patches content/packs/islay-island/osm-patches.json
node tools/scenes/build_scene.mjs islay-island-route-1 "Islay Island" 55.75565 -6.28780 700 islay-island.osm 55.7566,-6.2855
```

`osm-patches.json`: unnamed A and B roads named by their road numbers, or the planner will not turn on to them.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/islay-island.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
