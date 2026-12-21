# How the Greenock route was built

Route 1 (21 December 2026, a Premium request), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`,
on the model of the Atherton (Manchester) routes. Judgement first (`../EVIDENCE_PLAN.md` section 7): the route list
pointed to the streets round the centre; the route was chosen for what it teaches and for what the engine drives as
depicted.

## 1. The site, and the evidence (pass 2)

Both centre pages read give 19A Union Street, PA16 8DD, DVSA's postcode; its position is on Union Street in the West
End's grid of streets. The centre has no car park on the map: the route starts and ends at the kerb on Union Street.

`content/sources/pass2/greenock-evidence.json`: two centre pages and a list of five routes by the author of one of them
(counted once with it). Confirmed: Union Street. Likely: Patrick Street, Brougham Street (the A770), Grey Place and
Dalrymple Street, Campbell Street, and the junctions most routes use (left into Patrick Street, the Brougham Street
lights).

## 2. Choose

The grid's north-south streets are one-way (West Blackhall Street and West Stewart Street north, Jamaica Street east,
Argyle Street west), so the loop is shaped by them: Union Street and Patrick Street as the list leaves, left at the
Brougham Street lights, down Robertson Street to Union Street, left into Jamaica Street, up West Blackhall Street to
Dalrymple Street, round by Laird Street and Argyle Street to West Stewart Street (the pull-up), and back by Houston
Street and Robertson Street. Turning from Campbell Street on to Union Street, the list's way back, is not open to the
route planner, so the route comes back by Robertson Street.

The corners from Jamaica Street, West Blackhall Street and Laird Street are tight: the car's way is kept wide of the
kerbs there (`shifts`).

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py gr.osm 55.9520 -4.7640 1700 4
node tools/scenes/build_scene.mjs greenock-route-1 "Greenock" 55.951543 -4.765263 520 gr.osm 55.952960,-4.769300 55.952750,-4.768900
```

No map fixes.

## 4. Route, checks

`src/decision/routes/greenockRoute1.ts` and `greenockRoute1Paths.ts`. Checker and drive results: `ROUTES.md`.
