# How the Gosforth route was built

Route 1 (23 December 2026, the build-all order, row 35 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Sandy Lane (NE3 5HB). Only 6 traces are recorded.

## 2. Choose

The loop is the one first built on 21 December 2026. Checked again, its first challenge said "turn left" where the car turns right on to Sandy Lane, and its pull-up stood 2.1 m from the kerb; the challenges were made again.

## 3. Map, scene

```sh
# as first built, 21 December 2026
```

No map fixes.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/gosforth.spec.json` (`node tools/centres/draft/gen.mjs`).
Sandy Lane is wide, so the pull-up is moved 2.25 m to the kerb.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
