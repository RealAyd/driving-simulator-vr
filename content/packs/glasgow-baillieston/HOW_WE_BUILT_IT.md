# How Glasgow (Baillieston) route 1 was built

As Stevenage (`../stevenage/HOW_WE_BUILT_IT.md`), with the tools in `tools/centres/README.md`. Scratch files were kept
outside the repository.

## Evidence

`content/sources/pass2/glasgow-baillieston-evidence.json` (the method in `content/sources/pass2/INSTRUCTIONS.md`):
routepov.com's centre page for the address and the roads the fifteen recorded tests use most; pass 1's other finds are
template or paid pages. Roads and junctions were placed from the OpenStreetMap download (Nominatim refused requests from
this machine on 15 December 2026, so Gartcosh Road, Commonhead Road and Dungeonhill Road, beyond the download, are
unplaced).

## Map and scene

```sh
python3 -I tools/centres/fetch_osm.py r1.osm 55.857919 -4.116361 660 4
node tools/scenes/build_scene.mjs glasgow-baillieston-route-1 "Glasgow (Baillieston)" 55.857919 -4.116361 660 r1.osm 55.861018,-4.112871 55.860748,-4.112951
```

`public/scenes/glasgow-baillieston-route-1.json.gz`: 195 roads, 0 mini-roundabouts, 0 zebras, 17 signal crossings, 8
sets of traffic lights; the drive starts on Parkway Court.

## Choosing the route

The three roads on most traces (Springhill Parkway 15/15, Easterhouse Road 14, Edinburgh Road 12) form a loop south of
the M8 with the centre on it. Taken anticlockwise it gives emerging right out of Parkway Court, the Springhill Parkway
roundabout, emerging left on to the A8, the Easterhouse Road lights (left), the signal crossing on Easterhouse Road, and
Springcroft Road from the Rhindmuir Road loop (a straight stretch with no side roads for the pull-up) back to
Springhill Parkway and the right turn into Parkway Court. Easterhouse Road north of the loop was tried first and
dropped: the car could not leave the loop that way clear of the splitter island's bollard and the kerb (ROUTES.md). The other
direction would make the A8 junctions right turns across a dual carriageway's central reserve, and puts the pull-up
before the lights.

## Route files

`src/decision/routes/glasgowBailliestonRoute1.ts` and `glasgowBailliestonRoute1Paths.ts`. The car's way is planned on
the scene's roads (`decisionPath`); the road users' paths are lane paths planned the same way, the pedestrian's across
the crossing at right angles to the road, and the cyclist's the car's own line eased out round the car at the kerb.

## Route 2 (later)

North over the M8 on the Jimmy Young Bridge (Easterhouse Road) to Westerhouse Road and Auchinlea Road (9 and 6 of 15
traces), with the Westerhouse Road and Auchinlea Way lights and signal crossings, returning by Easterhouse Road and the
Springhill Parkway lights.
