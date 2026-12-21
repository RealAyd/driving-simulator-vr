# How the Glasgow (Anniesland) route was built

Route 1 (21 December 2026, the build-all order, row 7 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Dudley and Atherton routes. Judgement first
(`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

DVSA's postcode is G13 1XS (351 Anniesland Road); 14 of routepov.com's 15 recorded test traces start on Ryvra Road,
30 m south of Anniesland Road. The route starts on Ryvra Road and comes back into it.

`content/sources/pass2/glasgow-anniesland-evidence.json`: one source names roads, routepov.com's 15 traces (Anniesland
Road 15, Crow Road 12, Balshagray Avenue 8, Southbrae Drive 8, Clydeside Expressway 7, Alderman Road 6, Balshagray Drive 6,
Dumbarton Road 6). Every road is likely, none confirmed.

## 2. Choose

A loop south of the centre on Anniesland Road and Southbrae Drive, the two traced roads within reach: down Ryvra Road,
Helensburgh Drive, Seggielea Road, Jordanhill Drive, Chamberlain Road south, Southbrae Drive west through the Westbrae
Drive lights, Anniesland Road north-east, and back into Ryvra Road. Crow Road and Balshagray Avenue are 800 m and more
east and south, past a loop of the usual length.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py ann.osm 55.88924 -4.33845 1700 4
node tools/scenes/build_scene.mjs glasgow-anniesland-route-1 "Glasgow (Anniesland)" 55.886545 -4.340453 640 ann.osm 55.889186,-4.338915 55.888971,-4.338851
```

No map fixes.

## 4. Route, checks

`src/decision/routes/glasgowAnnieslandRoute1.ts` and `glasgowAnnieslandRoute1Paths.ts`. Checker and drive results:
`ROUTES.md`.
