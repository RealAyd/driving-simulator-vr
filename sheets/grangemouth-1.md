# grangemouth-1: Grangemouth: Beancross Road and Earl's Road
8 scenarios, 5.4 km. Briefing: Grangemouth: Beancross Road and Earl's Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. caledon-right (Emerging, right turn) | Leaving the test centre: the end of Roseland Hall, right on to Caledon Green
said: "At the end of the road, turn right, please." 122 m before the stop
map: Roseland Hall (30) -> Caledon Green (30), goes right 109°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on Caledon Green, going right to left, 3.3 s from the car's way
  state: At the end of Roseland Hall, at the edge of Caledon Green.
  marking: set 1
clear (stop, right: go) | who: white car, 23 m left, on Caledon Green, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. beancross-roundabout (Roundabout, turn left (first exit)) | Beancross Road at Beancross Roundabout, left on to Newlands Road
said: "At the roundabout, take the first exit, please." 80 m before the stop
map: Beancross Road (30) -> Newlands Road (30), goes left -87°; roundabout at 0 m; no road ahead; passes Beancross Roundabout L 3 m
approach (stop, right: wait) | who: grey car, 25 m ahead right, on Beancross Road, coming towards it, 3.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 28 m ahead left, on Newlands Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. newlands-lights (Traffic lights, ahead) | Newlands Road, the lights at Central Avenue
said: "Follow the road ahead, please." 15 m before the stop
map: Newlands Road (30) -> Newlands Road (30), goes ahead 1°; lights at 27 m; signal crossing at 23 m; passes Central Avenue R 38 m
approach (moving, right: wait)
  state: Approaching the lights on Newlands Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. wood-roundabout (Roundabout, ahead (second exit)) | South Marshall Street at the Wood Street roundabout, ahead on to South Lumley Street
said: "At the roundabout, take the second exit, please." 79 m before the stop
map: South Marshall Street (?) -> South Lumley Street (30), goes right 68°; roundabout at 0 m; no road ahead; passes Wood Street L 16 m, South Lumley Street L 35 m
approach (stop, right: wait) | who: blue car, 26 m ahead right, on South Lumley Street, coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 18 m left, on Wood Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 5. dundas-left (Emerging, left turn) | The end of Dundas Street, left on to Union Road
said: "At the end of the road, turn left, please." 70 m before the stop
map: Dundas Street (30) -> Union Road (30), goes left -43°; no road ahead; passes Union Road L 6 m, Kerse Road R 6 m
approach (stop, right: wait) | who: red car, 29 m right, on Kerse Road, going right to left, 3.0 s from the car's way
  state: At the end of Dundas Street, at the edge of Union Road.
  marking: set 34, names Union Road
clear (stop, right: go) | who: red car, 31 m left, on Union Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Union Road

## 6. station-crossing (Pedestrian crossing) | Station Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Station Road (30) -> Station Road (30), goes left -36°; lights at 40 m; signal crossing at 37 m; no road ahead; passes Dock Road R 55 m
approach (moving, right: wait) | who: pedestrian, 42 m ahead, on Station Road, going left to right, 2.3 s from the car's way
  state: On Station Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Dock Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes left (-36°)

## 7. earls-pull-up (Pulling up on the left) | Earl's Road, on the straight
said: "Pull up on the left at a convenient place, please." 20 m before the stop
map: Earl's Road (30) -> Earl's Road (30), goes ahead 2°
approach (moving, right: approach)
  state: On Earl's Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 20 m before the stop

## 8. earls-move-off (Moving off) | Earl's Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Earl's Road (30) -> Earl's Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Earl's Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Earl's Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
