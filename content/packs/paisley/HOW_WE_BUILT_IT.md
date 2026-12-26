# How the Paisley route was built

Route 1 (21 December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`,
on the model of the Atherton (Manchester) routes. Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

DVSA's postcode and position (PA1 2FB) are on West Avenue, in the St James Business Centre off Linwood Road (the A761);
OpenStreetMap has a building there whose way in leaves West Avenue. The centre pages read give the older address in the
same business park (St James Business Centre, Linwood Road, PA3 3AT). Route 1 starts and finishes on that way in.

`content/sources/pass2/paisley-evidence.json`: two centre pages (the older address on Linwood Road) and one route list
copied word for word on two sites (counted once), from an older centre in the town, so used only for roads further out:
it drives Linwood Road through three roundabouts. Confirmed: Linwood Road. Likely: its roundabouts at West Avenue and
at Burnbrae Drive.

## 2. Choose

The business park sits between dual carriageways and the A737 interchange (the Linclive Roundabout, signal-controlled:
not used). The loop: West Avenue to its roundabout, Linwood Road east to the Burnbrae Drive roundabout, Burnbrae Drive
and Hillhead Drive (a quiet residential loop for the pull-up), back to the same roundabout from Burnbrae Drive and on up
Saturn Avenue, the Griffin Avenue and Pegasus Avenue roundabouts, and back down Pegasus Avenue to West Avenue. The
industrial estate's own roads by Griffin Avenue (two mini-roundabouts) are service roads with no names: the planner
does not take them.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py pa.osm 55.8438 -4.4793 1700 4 --patches content/packs/paisley/osm-patches.json
node tools/scenes/build_scene.mjs paisley-route-1 "Paisley" 55.843461 -4.473783 720 pa.osm 55.844215,-4.479412 55.844009,-4.478932 510429696
```

Then the real buildings, ground and trees (26 December 2026): `extract.py`, `buildings.py`, `ground.py` and `greens.py`, as in
`tools/centres/real/README.md`.

Map fix (`osm-patches.json`): the test centre's way in has no name on the map; named "Driving Test Centre" (the owner's
decision, 21 November 2026).

## 4. Route, checks

`src/decision/routes/paisleyRoute1.ts` and `paisleyRoute1Paths.ts`. Checker and drive results: `ROUTES.md`.
