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

## Route 2

Built on 16 December 2026 in its own scene, north over the M8:

```
python3 -I tools/centres/fetch_osm.py r2.osm 55.8648 -4.1160 720 4
node tools/scenes/build_scene.mjs glasgow-baillieston-route-2 "Glasgow (Baillieston)" 55.8648 -4.1160 720 r2.osm 55.861018,-4.112871 55.860748,-4.112951
```

`public/scenes/glasgow-baillieston-route-2.json.gz`: 171 roads, 13 signal crossings, 5 sets of traffic lights. The car
starts where route 1's does (this scene's metres: route 1's less 22.6 m east and 766 m north). No map fixes.

The challenges were chosen to differ from route 1's (`ROUTES.md`, route 2). Two road users' paths were laid along the
road's centreline in their lane (`tools/scenes/lane_path.py`), where the planner took them off the way: the car waiting
to turn right into Bogbain Road (from the end of Westerhouse Road's eastbound carriageway), and the white car on
Aberdalgie Road (the car's own line after the junction).

| What the drive showed | Change |
|---|---|
| Every challenge after the first came at the end of the drive: the first one's end point lay nearer the way back along Springhill Parkway than the way out, so it was placed on the way back | The end point moved on to the way out's lane |
| The car touched the bollard on Springhill Parkway's splitter going on to the east roundabout | Its line kept 0.5 m left there |
| Coming off that roundabout on the way back, a tight left between the pavement's corner and the splitter's bollard, the car touched one or the other | Its line kept 1.4 m wide round the ring, then 1.2 m to the left of the way off; Springhill Parkway and the roundabout kept clear of traffic from the lights to Parkway Court, so the car is never held on the ring |
| The cyclist at the lights never set off: held by the red light shown in the decision after it | That decision shows the lights green |
| The oncoming car at the lights came within 2.1 m of the car waiting to turn | Its line 1.1 m further to its left |
| With traffic, cars pulling out of the side roads of Westerhouse Road and Aberdalgie Road came within touching distance, and a bus held the car at the end of Aberdalgie Road for over a minute | Those stretches kept clear of traffic until the car is past them (`quietUntil`) |

