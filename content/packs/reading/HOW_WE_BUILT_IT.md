# How the Reading route was built

Route 1 (21 December 2026, the build-all order, row 8 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`. Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. The site, and the evidence (pass 2)

DVSA's postcode is RG2 0TD (Pacific House, Imperial Way). All 15 of routepov.com's recorded test traces start on
Imperial Way, 50 m north-east of the Worton Drive roundabout, by the position we were given. The route starts there.

`content/sources/pass2/reading-evidence.json`: one source names roads, routepov.com's 15 traces (Basingstoke Road,
Imperial Way, Northumberland Avenue and Whitley Wood Road 15, Hartland Road and Whitley Wood Lane 14, Shinfield Road 12,
Whitley Street 10). Every road is likely, none confirmed.

## 2. Choose

One loop on the six roads the traces use most: Imperial Way, Basingstoke Road north, Hartland Road east, Northumberland
Avenue south, Whitley Wood Road west, the Whitley Wood Lane roundabout, Whitley Wood Lane north-west, and back to
Imperial Way. The planner could not bring the route the last 180 m back along Imperial Way to the start (the dual
carriageway pieces by the Worton Drive roundabout), so it ends on Imperial Way at Tidman Road.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py rdg.osm 51.41966 -0.9743 1700 4
node tools/scenes/build_scene.mjs reading-route-1 "Reading" 51.422130 -0.967101 660 rdg.osm 51.419301,-0.973868 51.419525,-0.973148
```

No map fixes.

## 4. Route, checks

`src/decision/routes/readingRoute1.ts` and `readingRoute1Paths.ts`. Checker and drive results: `ROUTES.md`.
