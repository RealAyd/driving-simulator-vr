# northallerton-1: Northallerton: East Road, Brompton Road and High Street
8 scenarios, 3.0 km. Briefing: Northallerton, East Road, Brompton Road and High Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions

## 1. bullamoor-mini (Mini-roundabout, right turn) | East Road at the Bullamoor Road mini-roundabout, right into Bullamoor Road
said: "At the mini-roundabout, turn right, please." 66 m before the stop
map: East Road (30) -> Bullamoor Road (30), goes right 107°; mini at 5 m; no road ahead; passes (unnamed: a167) R 15 m
approach (stop, right: wait) | who: black car, 19 m right, on Bullamoor Road, going right to left, 2.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 73
clear (stop, right: go) | who: black car, 28 m ahead left, on (unnamed: a167), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. valley-mini (Mini-roundabout, ahead) | Bullamoor Road at the Valley Road mini-roundabout, ahead to stay on Bullamoor Road
said: "At the mini-roundabout, follow the road ahead, please." 66 m before the stop
map: Bullamoor Road (30) -> Bullamoor Road (30), goes ahead -10°; mini at 5 m; passes Valley Road R 5 m
approach (stop, right: wait) | who: blue car, 22 m ahead right, on Valley Road, going right to left, 2.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 30 m ahead, on Bullamoor Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 3. turker-left (Emerging, left turn) | The end of Oak Grove, left on to Turker Lane
said: "At the end of the road, turn left, please." 72 m before the stop
map: Oak Grove (30) -> Turker Lane (30), goes left -76°; no road ahead; passes Turker Lane L 4 m
approach (stop, right: wait) | who: red car, 26 m right, on Turker Lane, going right to left, 2.8 s from the car's way
  state: At the end of Oak Grove, at the edge of Turker Lane.
  marking: set 34, names Turker Lane
clear (stop, right: go) | who: red car, 37 m left, on Turker Lane, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Turker Lane

## 4. brompton-pull-up (Pulling up on the left) | Brompton Road, on the straight
said: "Pull up on the left at a convenient place, please." 65 m before the stop
map: Brompton Road (30) -> Brompton Road (30), goes ahead 6°; passes Cottage Close L -57 m
approach (moving, right: approach)
  state: On Brompton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. brompton-move-off (Moving off) | Brompton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Brompton Road (30) -> Brompton Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Brompton Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Brompton Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. high-street-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: High Street (30) -> High Street (30), goes ahead -6°; lights at 41 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. east-road-roundabout (Roundabout, left turn) | High Street at the East Road roundabout, first exit, on to East Road
said: "At the roundabout, take the first exit, please." 76 m before the stop
map: High Street (30) -> East Road (30), goes left -108°; roundabout at -7 m; ahead goes on: Thirsk Road; passes East Road L 4 m
approach (stop, right: wait) | who: grey car, 22 m right, on South Parade, going right to left, 2.8 s from the car's way
  state: At the give way line of the East Road roundabout.
  marking: set 100, names East Road, South Parade
clear (stop, right: go) | who: grey car, 27 m ahead left, on East Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 101, names East Road

## 8. link-lights (Traffic lights, ahead) | East Road, the lights at The Link
said: "Follow the road ahead, please." 15 m before the stop
map: East Road (30) -> East Road (30), goes left -31°; lights at 27 m; signal crossing at 12 m; no road ahead; passes The Link R 37 m
approach (moving, right: wait)
  state: Approaching the lights on East Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? says ahead, the car goes left (-31°)
