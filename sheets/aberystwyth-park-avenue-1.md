# aberystwyth-park-avenue-1: Aberystwyth: Boulevard St Brieuc and Northgate Street
8 scenarios, 4.5 km. Briefing: Aberystwyth: Boulevard St Brieuc and Northgate Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, 

## 1. boulevard-right (Emerging, right turn) | Leaving the test centre: the end of the test centre's road, right on to Boulevard St Brieuc
said: "At the end of the road, turn right, please." 52 m before the stop
map: Driving Test Centre (20) -> Boulevard St Brieuc (30), goes right 93°; no road ahead; passes Park Avenue L 7 m, Boulevard St Brieuc R 7 m
approach (stop, right: wait) | who: white car, 32 m right, on Boulevard St Brieuc, going right to left, 3.2 s from the car's way
  state: At the end of the test centre's road, at the edge of Boulevard St Brieuc.
  marking: set 1
clear (stop, right: go) | who: white car, 25 m ahead left, on Park Avenue, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. parc-y-llyn-roundabout (Roundabout, ahead (second exit)) | Boulevard St Brieuc at the Parc-y-Llyn roundabout, ahead on to Parc-y-Llyn
said: "At the roundabout, take the second exit, please." 83 m before the stop
map: Parc-y-Llyn (30) -> Parc-y-Llyn (30), goes right 43°; roundabout at -9 m; no road ahead; passes Rhodfa Padarn L 44 m, (unnamed: tertiary) R 51 m, (unnamed: tertiary) R 8 m
approach (stop, right: wait) | who: grey car, 24 m right, on (unnamed: tertiary), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 22 m ahead left, on Rhodfa Padarn, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 3. heol-y-bont-pull-up (Pulling up on the left) | Heol-y-Bont, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Heol-y-Bont (30) -> Heol-y-Bont (30), goes ahead 2°
approach (moving, right: approach)
  state: On Heol-y-Bont.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. heol-y-bont-move-off (Moving off) | Heol-y-Bont, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Heol-y-Bont (30) -> Heol-y-Bont (20), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Heol-y-Bont, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Heol-y-Bont, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. ffordd-sulien-mini (Mini-roundabout, turn left) | Heol-y-Bont at the Ffordd Sulien mini-roundabout, left on to Ffordd Sulien
said: "At the mini-roundabout, turn left, please." 72 m before the stop
map: Heol-y-Bont (20) -> Ffordd Sulien (20), goes left -93°; mini at 12 m; no road ahead; passes Ffordd Sulien L 12 m, Padarn Lane L -57 m, Rhes-Y-Bont / Bridge Terrace R 12 m
approach (stop, right: wait) | who: blue car, 29 m ahead, on Rhes-Y-Bont / Bridge Terrace, coming towards it, 2.8 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: blue car, 26 m left, on Ffordd Sulien, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. quebec-zebra (Zebra crossing) | Quebec Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Quebec Road (20) -> Quebec Road (20), goes ahead -25°; passes Brynglas Road R -12 m, Cilgant Padarn - Padarn Crescent R 72 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Quebec Road, going left to right, 2.3 s from the car's way
  state: On Quebec Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Quebec Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 7. northgate-crossing (Pedestrian crossing) | Northgate Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Northgate Street then Skinner Street (20) -> A487 (20), goes left -65°; lights at 41 m; signal crossing at 38 m; ahead goes on: North Parade; passes Vaynor Street R 61 m, Skinner Street L -4 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Northgate Street, going left to right, 2.3 s from the car's way
  state: On Northgate Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Northgate Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes left (-65°)

## 8. centre-right (Right turn across oncoming traffic) | Park Avenue, right into the test centre's road
said: "Take the next road on the right, please." 57 m before the stop
map: Park Avenue (20) -> Driving Test Centre (20), goes right 82°; ahead goes on: Boulevard St Brieuc; passes Driving Test Centre R 32 m, Boulevard St Brieuc L 32 m
approach (stop, right: wait) | who: red car, 63 m ahead, on Boulevard St Brieuc, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the test centre's road.
  marking: set 13, names Park Avenue
clear (stop, right: go) | who: red car, 21 m behind, on Park Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 74
