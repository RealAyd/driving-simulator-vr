# rothesay-1: Rothesay: Battery Place and Mountstuart Road
8 scenarios, 4.0 km. Briefing: Rothesay: Battery Place and Mountstuart Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. castle-left (Left turn, someone crossing the side road) | High Street, left into Castle Street
said: "Take the next road on the left, please." 63 m before the stop
map: High Street (30) -> Castle Street (30), goes left -70°; no road ahead; passes Watergate L 43 m, Castle Street L 9 m
approach (stop, right: wait) | who: pedestrian, 17 m ahead left, on Castle Street, coming towards it, 0.0 s from the car's way
  state: Waiting to turn left into Castle Street.
  marking: set 44, names Castle Street
clear (stop, right: go) | who: pedestrian, 15 m left, on Castle Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 103, names Castle Street

## 2. princes-pedestrian (Pedestrian stepping out) | East Princes Street, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: East Princes Street (30) -> East Princes Street (30), goes ahead -14°; passes Bishop Terrace Brae R 26 m
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on East Princes Street, going left to right, 0.0 s from the car's way
  state: On East Princes Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on East Princes Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. battery-pull-up (Pulling up on the left) | Battery Place, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Battery Place (30) -> Battery Place (30), goes ahead 2°
approach (moving, right: approach)
  state: On Battery Place.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. battery-move-off (Moving off) | Battery Place, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Battery Place (30) -> Battery Place (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Battery Place, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Battery Place, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. leopold-right (Right turn across oncoming traffic) | Mountstuart Road, right into Leopold Road
said: "Take the next road on the right, please." 68 m before the stop
map: Mountstuart Road (30) -> Leopold Road (?), goes right 92°; ahead goes on: Mountstuart Road; passes Leopold Road R 21 m
approach (stop, right: wait) | who: white car, 51 m ahead, on Mountstuart Road, coming towards it, 3.0 s from the car's way
  state: Waiting to turn right into Leopold Road.
  marking: set 13, names Mountstuart Road
clear (stop, right: go) | who: white car, 21 m behind, on Mountstuart Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Leopold Road, Check Leopold Road

## 6. mountstuart-left (Emerging, left turn) | The end of Fauldtrees Road, left on to Mountstuart Road
said: "At the end of the road, turn left, please." 83 m before the stop
map: Fauldtrees Road (?) -> Mountstuart Road (30), goes left -86°; no road ahead
approach (stop, right: wait) | who: grey car, 28 m right, on Mountstuart Road, going right to left, 3.0 s from the car's way
  state: At the end of Fauldtrees Road, at the edge of Mountstuart Road.
  marking: set 34, names Mountstuart Road
clear (stop, right: go) | who: grey car, 30 m left, on Mountstuart Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Mountstuart Road

## 7. battery-pedestrian (Pedestrian stepping out) | Battery Place, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: Battery Place (30) -> Battery Place (30), goes ahead -1°
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on Battery Place, going left to right, 0.0 s from the car's way
  state: On Battery Place.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Battery Place, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. castle-right (Emerging, right turn) | The end of Bishop Street, right on to Castle Street
said: "At the end of the road, turn right, please." 81 m before the stop
map: Bishop Street (30) -> Castle Street (30), goes right 103°; no road ahead; passes Mount Pleasant Road L 9 m
approach (stop, right: wait) | who: blue car, 36 m right, on Castle Street, going right to left, 3.1 s from the car's way
  state: At the end of Bishop Street, at the edge of Castle Street.
  marking: set 1, names Castle Street
clear (stop, right: go) | who: blue car, 16 m behind, on Bishop Street, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Castle Street
