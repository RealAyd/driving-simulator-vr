# How the Nottingham (Chilwell) route was built

Route 1 (23 December 2026, the build-all order, row 32 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Unit 24, Eldon Business Park, Eldon Road (NG9 6DZ). All 25 traces start on Eldon Road.

## 2. Choose

The loop is the one first built on 21 December 2026. The map has no way east along Nottingham Road past Eldon Road, so a longer loop on traced roads could not be planned. The first build stood for ever at the High Road lights: its pause was past the stop line. The challenges were made again.

## 3. Map, scene

```sh
# as first built, 21 December 2026 (3 x 3 tiles, half 1100 m)
python3 tools/centres/finish/split.py public/scenes/nottingham-chilwell-route-1.json.gz ranson-road-12354783 none-at-start
```

No map fixes. An island our layout rule put at the Ranson Road roundabout, where the map has none, is taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/nottingham-chilwell.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
