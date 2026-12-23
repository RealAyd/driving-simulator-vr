# How the Swansea route was built

Route 1 (23 December 2026, the build-all order, row 31 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Burrows Road, off Langdon Road (SA1 8QY). gov.uk notes that tests ran from the Ibis Hotel on Langdon Road from 16 June to 10 July 2026 during refurbishment; the site itself has not moved. Its 26 traces start on Langdon Road.

## 2. Choose

The loop is the one first built on 21 December 2026, on the most traced roads. Its last challenge failed because parked cars pushed the oncoming car against the waiting car; those cars are now taken out, and the challenges were made again.

## 3. Map, scene

```sh
# as first built, 21 December 2026 (3 x 3 tiles)
python3 tools/centres/finish/split.py public/scenes/swansea-route-1.json.gz langdon-road-1596148457 none-at-start
```

No map fixes. An island our layout rule put at the east roundabout, where the map has none, is taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/swansea.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
