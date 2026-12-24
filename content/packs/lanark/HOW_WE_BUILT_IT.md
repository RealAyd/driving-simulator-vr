# How the Lanark route was built

Route 1 (23 December 2026, the build-all order, row 183 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`,
`tools/centres/README.md` and the draft tools (`tools/centres/draft`). Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

Lanark Agricultural Centre (ML11 9AX), about 2 km south-east of the town. Its 27 traces are from this site.

## 2. Choose

An earlier try stopped at 42% on traced roads. The A73 between the centre and the town has no name on the map, so about 2 km of it was not counted. It is Hyndford Road: the centre's own address is Hyndford Road, ML11 9AX (lawrieandsymington.com, nfumutual.co.uk and shepherd.co.uk all give it), and the map gives the name to the next stretch. Named so, the loop is 81% on traced roads. The share depends on that name.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py lanark.osm 55.66890 -3.76119 1470 3 --patches content/packs/lanark/osm-patches.json
node tools/scenes/build_scene.mjs lanark-route-1 "Lanark" 55.66890 -3.76119 1320 lanark.osm 55.66301,-3.74686
python3 tools/centres/finish/split.py public/scenes/lanark-route-1.json.gz hyndford-road-24561249 none-at-start
python3 tools/centres/finish/split.py public/scenes/lanark-route-1.json.gz hyndford-road-24561252 none-at-start
python3 tools/centres/finish/split.py public/scenes/lanark-route-1.json.gz ladyacre-road-91240068 none-at-end
python3 tools/centres/finish/split.py public/scenes/lanark-route-1.json.gz hyndford-road-153044972 none-at-end
```

`osm-patches.json`: five ways of the A73 named Hyndford Road, for the reason above. Islands our layout rule put where the map has none stood in the car's way and are taken out (`split.py`).

## 4. Route, checks

The route was generated from `tools/centres/draft/specs/lanark.spec.json` (`node tools/centres/draft/gen.mjs`).
The start is on Acorn Road by the centre. Two small shifts keep the wheels on the road there, and one at the foot of High Street.
Parked cars in the way of the car or a road user are taken out by `src/decision/kerbClear.json`. Checker and drive results: `ROUTES.md`.
