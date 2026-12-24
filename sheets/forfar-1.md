# forfar-1: Forfar: Glamis Road and Castle Street
8 scenarios, 4.2 km. Briefing: Forfar: Glamis Road and Castle Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then c

## 1. new-road-lights (Traffic lights, right turn) | New Road, right at the lights on to St. James Road
said: "At the lights, turn right, please." 28 m before the stop
map: New Road (?) -> St. James Road (?), goes right 73°; lights at 28 m; signal crossing at 36 m; no road ahead; passes St. James Road R 54 m
approach (moving, right: wait)
  state: Approaching the lights on New Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. lentlands-right (Right turn across oncoming traffic) | Dundee Road, right into Lentlands Road
said: "Take the next road on the right, please." 105 m before the stop
map: Dundee Road (?) -> Lentlands Road (?), goes right 128°; no road ahead; passes Lentlands Road R 7 m, (unnamed: residential) L 22 m
approach (stop, right: wait) | who: white car, 40 m ahead, on Dundee Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Lentlands Road.
  marking: set 13, names Dundee Road
clear (stop, right: go) | who: white car, 21 m behind, on Dundee Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Lentlands Road, Check Lentlands Road

## 3. glamis-right (Emerging, right turn) | The end of Lowson Avenue, right on to Glamis Road
said: "At the end of the road, turn right, please." 95 m before the stop
map: Lowson Avenue (?) -> Glamis Road (30), goes right 92°; no road ahead; passes Lowson Terrace R -85 m
approach (stop, right: wait) | who: grey car, 37 m right, on Glamis Road, going right to left, 3.7 s from the car's way
  state: At the end of Lowson Avenue, at the edge of Glamis Road.
  marking: set 1, names Glamis Road
clear (stop, right: go) | who: grey car, 20 m left, on Glamis Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Glamis Road

## 4. loch-pull-up (Pulling up on the left) | Craig O'Loch Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Craig O'Loch Road (30) -> Craig O'Loch Road (30), goes ahead 0°; passes Manor Street R -41 m
approach (moving, right: approach)
  state: On Craig O'Loch Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. loch-move-off (Moving off) | Craig O'Loch Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Craig O'Loch Road (30) -> Craig O'Loch Road (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Craig O'Loch Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Craig O'Loch Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. castle-mini (Mini-roundabout, turn right) | Queenswell Road at Castle Street, right on to Castle Street
said: "At the mini-roundabout, turn right, please." 98 m before the stop
map: Queenswell Road (30) -> Castle Street (?), goes right 99°; mini at 8 m; no road ahead; passes Castle Street R 8 m
approach (stop, right: wait) | who: blue car, 26 m right, on Castle Street, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 24 m ahead left, on Castle Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 7. high-crossing (Pedestrian crossing) | East High Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Castle Street (?) -> East High Street (?), goes left -79°; lights at 43 m; signal crossing at 37 m; no road ahead; passes East High Street L 23 m, The Cross R 23 m
approach (moving, right: wait) | who: pedestrian, 32 m ahead left, on East High Street, going the car's way, 2.3 s from the car's way
  state: On East High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on East High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes left (-79°)

## 8. east-port-lights (Traffic lights, right turn) | East High Street, right at the lights on to South Street
said: "At the lights, turn right, please." 20 m before the stop
map: East High Street (?) -> South Street (?), goes right 88°; lights at 28 m; ahead goes on: East High Street; passes South Street R 38 m, North Street L 38 m
approach (moving, right: wait)
  state: Approaching the lights on East High Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 20 m before the stop
