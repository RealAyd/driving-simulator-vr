# malton-1: Malton: Town Street Old Malton and Highfield Road
8 scenarios, 6.2 km. Briefing: Malton: Town Street Old Malton and Highfield Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. peasey-hills-left (Emerging, left turn) | The end of Milton Road, left on to Peasey Hills Road
said: "At the end of the road, turn left, please." 83 m before the stop
map: Milton Road (?) -> Peasey Hills Road (?), goes left -78°; no road ahead; passes Gilling Way R 34 m
approach (stop, right: wait) | who: white car, 27 m right, on Peasey Hills Road, going right to left, 3.0 s from the car's way
  state: At the end of Milton Road, at the edge of Peasey Hills Road.
  marking: set 34, names Peasey Hills Road
clear (stop, right: go) | who: white car, 32 m left, on Peasey Hills Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Peasey Hills Road

## 2. old-maltongate-right (Emerging, right turn) | The end of East Mount, right on to Old Maltongate
said: "At the end of the road, turn right, please." 81 m before the stop
map: East Mount (?) -> Old Maltongate (30), goes right 91°; no road ahead
approach (stop, right: wait) | who: grey car, 34 m right, on Old Maltongate, going right to left, 3.3 s from the car's way
  state: At the end of East Mount, at the edge of Old Maltongate.
  marking: set 1
clear (stop, right: go) | who: grey car, 23 m left, on Old Maltongate, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 3. wheelgate-lights (Traffic lights, ahead) | Castlegate, the lights at Wheelgate
said: "Follow the road ahead, please." 25 m before the stop
map: Castlegate (30) -> Wheelgate (30), goes ahead 24°; lights at 27 m; passes Old Maltongate R 38 m, Wells Lane L 1 m, Yorkersgate L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Castlegate. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. wentworth-pull-up (Pulling up on the left) | Wentworth Street, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Wentworth Street (?) -> Wentworth Street (?), goes ahead 2°
approach (moving, right: approach)
  state: On Wentworth Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. wentworth-move-off (Moving off) | Wentworth Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Wentworth Street (?) -> Wentworth Street (?), goes ahead 4°
check (stop, right: wait) | who: cyclist, 21 m behind, on Wentworth Street, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Wentworth Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. town-street-old-malton-mini (Mini-roundabout, turn left) | Highfield Road at the mini-roundabout, left on to Town Street Old Malton
said: "At the mini-roundabout, turn left, please." 83 m before the stop
map: Highfield Road (?) -> Town Street Old Malton (30), goes left -58°; mini at 12 m; no road ahead; passes Town Street Old Malton L 12 m, Old Malton Road R 12 m
approach (stop, right: wait) | who: blue car, 29 m ahead right, on Old Malton Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: blue car, 24 m ahead left, on Town Street Old Malton, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32
?? names "Town Street": not a road in this scene

## 7. town-street-old-malton-pedestrian (Pedestrian stepping out) | Town Street Old Malton, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Town Street Old Malton (30) -> Town Street Old Malton (30), goes ahead -22°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Town Street Old Malton, going left to right, 0.0 s from the car's way
  state: On Town Street Old Malton.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Town Street Old Malton, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? names "Town Street": not a road in this scene

## 8. town-street-old-malton-roundabout (Roundabout, turn right (fourth exit)) | Town Street Old Malton at the roundabout, right on to Town Street Old Malton
said: "At the roundabout, take the fourth exit, please." 104 m before the stop
map: Town Street Old Malton (60) -> Town Street Old Malton (60), goes left -124°; roundabout at -14 m; no road ahead; passes A64 R 307 m, A64 L 72 m, Old Malton Roundabout R 10 m
approach (stop, right: wait) | who: red car, 22 m behind right, on Old Malton Roundabout, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: red car, 26 m ahead, on Old Malton Roundabout, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
?? names "Town Street": not a road in this scene
