# newtownards-1: Newtownards: Jubilee Road and Circular Road
8 scenarios, 3.5 km. Briefing: Newtownards: Jubilee Road and Circular Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. jubilee-pull-up (Pulling up on the left) | Jubilee Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Jubilee Road (30) -> Jubilee Road (30), goes ahead 1°
approach (moving, right: approach)
  state: On Jubilee Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. jubilee-move-off (Moving off) | Jubilee Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Jubilee Road (30) -> Jubilee Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Jubilee Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Jubilee Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. jubilee-lights (Traffic lights, left turn) | Jubilee Road, left at the lights on to Comber Road
said: "At the lights, turn left, please." 17 m before the stop
map: Jubilee Road (30) -> Comber Road (30), goes left -84°; lights at 28 m; signal crossing at 32 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Jubilee Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 17 m before the stop

## 4. circular-pedestrian (Pedestrian stepping out) | Circular Road, someone stepping out
said: "Follow the road ahead, please." 15 m before the stop
map: Circular Road (30) -> Circular Road (30), goes ahead -5°; passes Rugby Gardens R 28 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Circular Road, going left to right, 0.8 s from the car's way
  state: On Circular Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Circular Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. circular-crossing-lights (Traffic lights, ahead) | Circular Road, the lights at the crossing
said: "Follow the road ahead, please." 16 m before the stop
map: Circular Road (30) -> Circular Road (30), goes ahead 3°; lights at 28 m
approach (moving, right: wait)
  state: Approaching the lights on Circular Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 6. nursery-lights (Traffic lights, left turn) | Nursery Road, left at the lights on to Circular Road
said: "At the lights, turn left, please." 16 m before the stop
map: Nursery Road (30) -> Circular Road (30), goes left -108°; lights at 28 m; ahead goes on: Nursery Road; passes Circular Road L 47 m
approach (moving, right: wait)
  state: Approaching the lights on Nursery Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 16 m before the stop

## 7. circular-pedestrian-back (Pedestrian stepping out) | Circular Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Circular Road (30) -> Circular Road (30), goes ahead 5°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Circular Road, going left to right, 0.0 s from the car's way
  state: On Circular Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Circular Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. comber-lights (Traffic lights, right turn) | Circular Road, right at the lights on to Comber Road
said: "At the lights, turn right, please." 16 m before the stop
map: Circular Road (30) -> Comber Road (30), goes right 83°; lights at 27 m; signal crossing at 32 m; no road ahead; passes Comber Road R 50 m, Weavers Grange R -8 m, South Street L 50 m
approach (moving, right: wait)
  state: Approaching the lights on Circular Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 16 m before the stop
