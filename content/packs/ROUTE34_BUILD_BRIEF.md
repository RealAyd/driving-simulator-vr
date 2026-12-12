# Building routes 3 and 4 for an existing centre

The owner's decision (11 December 2026): every built centre gets two more routes. Build them for each centre named in
your task, one centre after another.

Follow `content/packs/ROUTE2_BUILD_BRIEF.md` for the procedure, files, shared-file edits, the Scenarios rules, the
route points on a road driven both ways and the rules, with these changes:

- Make route 3 then route 4: ids `<slug>-3` and `<slug>-4`, files `<camel>Route3.ts` / `<camel>Route3Paths.ts` and
  `<camel>Route4.ts` / `<camel>Route4Paths.ts`, scenes `public/scenes/<slug>-route-3.json.gz` and `-route-4.json.gz`.
  Pontefract has only route 1: make `pontefract-2` and `pontefract-3`, and label its buttons "Pontefract route N".
- Each new route is a genuinely different drive from EVERY existing route at the centre: different main roads and a
  different set of junctions where the area allows. Read the existing routes first.
- Buttons in sim/index.html go right after the centre's last button, labelled "<Centre> route N", with --c colours
  not already used by that centre.
- Meet `content/packs/OWNER_REVIEW_STANDARD.md` in full (sources, exactly 8 decisions, real exit counts, maps, report).
- Commit each route on its own ("<Centre name>: route 3") and push before the next.
- Do not change existing routes. If you find a fault in one, report it instead.
- If the area cannot honestly give two more different routes, build what it can and say why.
