# northwich-1: Northwich: Moss Road and Winnington Lane
8 scenarios, 3.1 km. Briefing: Northwich, Moss Road and Winnington Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. moss-left (Emerging, left turn) | The end of Penrhyn Road, left on to Moss Road
said: "At the end of the road, turn left, please." 67 m before the stop
map: Penrhyn Road (20) -> Moss Road (30), goes left -116°; no road ahead
approach (stop, right: wait) | who: white car, 27 m ahead right, on Moss Road, going right to left, 2.7 s from the car's way
  state: At the end of Penrhyn Road, at the edge of Moss Road.
  marking: set 34, names Moss Road
clear (stop, right: go) | who: white car, 24 m left, on Moss Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Moss Road

## 2. chester-road-lights (Traffic lights, left turn) | Moss Road, left at the lights on to Chester Road
said: "At the traffic lights, turn left, please." 25 m before the stop
map: Moss Road (30) -> Chester Road (30), goes left -129°; lights at 29 m; no road ahead; passes Chester Road R 49 m, Parliament Street R 83 m, Moss Lane R 28 m
approach (moving, right: wait)
  state: Approaching the lights on Moss Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 25 m before the stop

## 3. castle-street-crossing (Pedestrian crossing) | Castle Street, the signal crossing
said: "Follow the road ahead, please." 30 m before the stop
map: Chester Road (30) -> Castle Street (30), goes ahead -7°; lights at 40 m; signal crossing at 37 m; passes Beeston Street R -2 m, Ryders Street L 73 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Castle Street, going left to right, 2.3 s from the car's way
  state: On Castle Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Castle Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. castle-street-lights (Traffic lights, ahead) | Castle Street, the lights at Chester Way
said: "Follow the road ahead, please." 25 m before the stop
map: Castle Street (30) -> Castle Street (30), goes ahead -16°; lights at 29 m; signal crossing at 36 m; passes Freshwater View R 73 m, Chester Way R 50 m
approach (moving, right: wait)
  state: Approaching the lights on Castle Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. winnington-pull-up (Pulling up on the left) | Winnington Lane, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Winnington Lane (30) -> Winnington Lane (30), goes ahead 5°; passes The Woodlands L -44 m, Oakleigh Rise R -5 m; near: end of Oakleigh Rise 5 m
approach (moving, right: approach)
  state: On Winnington Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. winnington-move-off (Moving off) | Winnington Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Winnington Lane (30) -> Winnington Lane (30), goes ahead 0°; near: end of Oakleigh Rise 30 m
check (stop, right: wait) | who: cyclist, 18 m behind, on Winnington Lane, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Winnington Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. winnington-lane-lights (Traffic lights, left turn) | Winnington Lane, left at the lights into Moss Road
said: "At the traffic lights, turn left, please." 25 m before the stop
map: Winnington Lane (30) -> Moss Road (30), goes left -107°; lights at 29 m; signal crossing at 33 m, signal crossing at 36 m, signal crossing at 36 m; no road ahead; passes Moss Road L 43 m, Bond Street R 43 m, Northway R -14 m
approach (moving, right: wait)
  state: Approaching the lights on Winnington Lane. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 25 m before the stop

## 8. penrhyn-left (Left turn, someone crossing the side road) | Moss Road, left into Penrhyn Road
said: "Take the next road on the left, please." 68 m before the stop
map: Moss Road (30) -> Penrhyn Road (20), goes left -58°; ahead goes on: Moss Road; passes Penrhyn Road L 8 m
approach (stop, right: wait) | who: pedestrian, 12 m ahead left, on Penrhyn Road, going the car's way, 0.0 s from the car's way
  state: Waiting to turn left into Penrhyn Road.
  marking: set 44, names Penrhyn Road
clear (stop, right: go) | who: pedestrian, 15 m ahead, on Penrhyn Road, going the car's way, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 21, names Penrhyn Road
