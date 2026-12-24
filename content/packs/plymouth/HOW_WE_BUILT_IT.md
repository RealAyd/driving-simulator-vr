# How the Plymouth route was built

Route 1 (23 December 2026, the build-all order, row 6 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

The car centre is on Ernesettle Lane (PL5 2EY); the map has the building and its way in. Plymouth LGV (Agaton Fort) is another centre. Its 26 traces are from this site.

## 2. Choose

An earlier try stopped because a loop through the Ernesettle estate was 45% on traced roads and did not plan. Ernesettle Lane can be driven both ways instead: every trace does, and the loop is made south of the A38. Victoria Road, Wolseley Road and Ernesettle Lane are traced; Fletemoor Road, Weston Mill Road, Trevithick Road and Roman Way bring it back.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py ply.osm 50.4120 -4.1720 2000 4 --patches content/packs/plymouth/osm-patches.json
node tools/scenes/build_scene.mjs plymouth-route-1 "Plymouth" 50.40957 -4.18187 1000 ply.osm 50.41690,-4.18660
```

`osm-patches.json`: the way in named "Driving Test Centre", and the short unnamed links between the two A38 roundabouts named by their road number (B3413), or the planner will not turn on to them.

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/plymouth.spec.json` (`node tools/centres/draft/gen.mjs`).
Background traffic is kept out of the Roman Way bend, the Fletemoor Road mini-roundabout and the Peter's Park Lane mini-roundabout while the challenge there is in hand: each held the car or a road user too close.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
