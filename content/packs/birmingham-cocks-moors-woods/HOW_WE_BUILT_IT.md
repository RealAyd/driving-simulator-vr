# How the Birmingham (Cocks Moors Woods Leisure Centre) route was built

Route 1 (23 December 2026, the build-all order, row 261 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Cocks Moors Woods Leisure Centre, Alcester Road South (B14 6ER), open since 2 March 2026. Its 15 traces are from this site.

## 2. Choose

The shortest loop that starts at the centre and stays on the traced roads. Highters Heath Lane and Maypole Lane bring it back.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py birmingham-cocks-moors-woods.osm 52.41141 -1.88287 1150 3 --patches content/packs/birmingham-cocks-moors-woods/osm-patches.json
node tools/scenes/build_scene.mjs birmingham-cocks-moors-woods-route-1 "Birmingham (Cocks Moors Woods)" 52.41141 -1.88287 1000 birmingham-cocks-moors-woods.osm 52.41141,-1.88287
python3 tools/centres/finish/split.py public/scenes/birmingham-cocks-moors-woods-route-1.json.gz highters-heath-lane-23747403 none-at-start
python3 tools/centres/finish/split.py public/scenes/birmingham-cocks-moors-woods-route-1.json.gz maypole-lane-38300335 none-at-end
```

No map fixes. Islands our layout rule put where the map has none stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/birmingham-cocks-moors-woods.spec.json` (`node tools/centres/draft/gen.mjs`).
Background traffic is kept out of the challenge junctions while a challenge is in hand.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
