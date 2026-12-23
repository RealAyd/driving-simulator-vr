# How the Sale route was built

Route 1 (23 December 2026, the build-all order, row 36 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

36 - 38 Poplar Grove (M33 7ER). Its 39 traces are from this site.

## 2. Choose

The loop is the one first built on 21 December 2026. Its lights were pointed past their stop lines; the challenges were made again, with the right turn into Poplar Grove that parked cars had kept out.

## 3. Map, scene

```sh
# as first built, 21 December 2026
```

No map fixes.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/sale.spec.json` (`node tools/centres/draft/gen.mjs`).

Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
