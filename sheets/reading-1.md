# reading-1: Reading: Hartland Road and Northumberland Avenue
8 scenarios, 3.4 km. Briefing: Reading, Hartland Road and Northumberland Avenue: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in or

## 1. basingstoke-crossing (Pedestrian crossing) | Basingstoke Road, the signal crossing north of Imperial Way
said: "Follow the road ahead, please." 50 m before the stop
map: Basingstoke Road (30) -> Basingstoke Road (30), goes ahead -25°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 48 m ahead, on Basingstoke Road, going left to right, 1.5 s from the car's way
  state: Approaching the crossing on Basingstoke Road. The lights are red.
  marking: set 48
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Basingstoke Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 49

## 2. hartland-right (Right turn across oncoming traffic) | Basingstoke Road, right into Hartland Road
said: "Take the next road on the right, please." 37 m before the stop
map: Basingstoke Road (30) -> Hartland Road (30), goes right 87°; ahead goes on: Basingstoke Road; passes Hartland Road R 7 m
approach (stop, right: wait) | who: grey car, 40 m ahead, on Basingstoke Road, coming towards it, 3.2 s from the car's way
  state: Waiting on Basingstoke Road to turn right into Hartland Road.
  marking: set 50, names Basingstoke Road
clear (stop, right: go) | who: grey car, 25 m behind, on Basingstoke Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Hartland Road, Check Hartland Road

## 3. hartland-zebra (Zebra crossing) | Hartland Road, the zebra crossing
said: "Follow the road ahead, please." 22 m before the stop
map: Hartland Road (30) -> Hartland Road (30), goes ahead -3°; zebra crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 36 m ahead, on Hartland Road, going left to right, 1.5 s from the car's way
  state: On Hartland Road, the zebra crossing just ahead.
  marking: set 51
clear (stop, right: go) | who: pedestrian, 14 m ahead right, on Hartland Road, going left to right, no longer meets the car's way
  state: Still at the zebra crossing.
  marking: set 43

## 4. northumberland-zebra (Zebra crossing) | Northumberland Avenue, the zebra crossing
said: "Follow the road ahead, please." 22 m before the stop
map: Northumberland Avenue (20) -> Northumberland Avenue (20), goes ahead -4°; zebra crossing at 35 m; passes Gratton Road L 52 m
approach (moving, right: wait) | who: pedestrian, 36 m ahead, on Northumberland Avenue, going left to right, 2.3 s from the car's way
  state: On Northumberland Avenue, the zebra crossing just ahead.
  marking: set 51
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Northumberland Avenue, going left to right, no longer meets the car's way
  state: Still at the zebra crossing.
  marking: set 43

## 5. whitley-crossing (Pedestrian crossing) | Whitley Wood Road, the signal crossing
said: "Follow the road ahead, please." 8 m before the stop
map: Whitley Wood Road (30) -> Whitley Wood Road (30), goes right 32°; lights at 25 m; signal crossing at 29 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 29 m ahead, on Whitley Wood Road, going left to right, 1.5 s from the car's way
  state: Approaching the crossing on Whitley Wood Road. The lights are red.
  marking: set 48
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Whitley Wood Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 49
?? says ahead, the car goes right (32°)

## 6. whitley-roundabout (Roundabout, turn right (third exit)) | Whitley Wood Road at the Whitley Wood Lane roundabout, the third exit, on to Whitley Wood Lane north-west
said: "At the roundabout, take the third exit, please." 46 m before the stop
map: Whitley Wood Road (30) -> Whitley Wood Lane (30), goes right 115°; roundabout at 29 m; no road ahead; passes Whitley Wood Road L 71 m, Whitley Wood Lane L 81 m
approach (stop, right: wait) | who: white car, 17 m right, on (unnamed: tertiary), going right to left, 1.9 s from the car's way
  state: At the give way line of the Whitley Wood Lane roundabout.
  marking: set 52, names Whitley Wood Lane
clear (stop, right: go) | who: white car, 46 m ahead, on Whitley Wood Lane, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 53, names Whitley Wood Lane

## 7. whitley-pull-up (Pulling up on the left) | Whitley Wood Lane, on the straight before Poldark Place
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Whitley Wood Lane (30) -> Whitley Wood Lane (30), goes ahead 7°; near: bus stop Spencer Road 4 m
approach (moving, right: approach)
  state: On Whitley Wood Lane at 30 mph.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. whitley-move-off (Moving off) | Whitley Wood Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Whitley Wood Lane (30) -> Whitley Wood Lane (30), goes ahead 2°; near: bus stop Spencer Road 6 m, bus stop Spencer Road 27 m
check (stop, right: wait) | who: cyclist, 25 m behind, on Whitley Wood Lane, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Whitley Wood Lane, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 54, names Whitley Wood Lane, Select Drive
?? names "Select Drive": not a road in this scene
