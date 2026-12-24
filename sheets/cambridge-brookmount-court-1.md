# cambridge-brookmount-court-1: Cambridge (Brookmount Court): Kings Hedges Road and Milton Road
8 scenarios, 3.1 km. Briefing: Cambridge (Brookmount Court), Kings Hedges Road and Milton Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and

## 1. leave-test-centre (Leaving the test centre: emerging, right turn) | The end of Kirkwood Road, right on to Kings Hedges Road
said: "At the end of the road, turn right, please." 55 m before the stop
map: Kirkwood Road (20) -> Kings Hedges Road (30), goes right 95°; no road ahead; passes Kings Hedges Road L 11 m
approach (stop, right: wait) | who: white car, 34 m right, on Kings Hedges Road, going right to left, 3.6 s from the car's way
  state: At the end of Kirkwood Road, at the edge of Kings Hedges Road.
  marking: set 1, names Kings Hedges Road
clear (stop, right: go) | who: white car, 32 m left, on Kings Hedges Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Kings Hedges Road

## 2. hedges-crossing (Pedestrian crossing) | Kings Hedges Road, the signal crossing
said: "Follow the road ahead, please." 30 m before the stop
map: Kings Hedges Road then Garry Drive (30) -> Kings Hedges Road (30), goes ahead -1°; lights at 38 m; signal crossing at 38 m; passes St Kilda Avenue R 18 m, Garry Drive L -4 m
approach (moving, right: wait) | who: pedestrian, 41 m ahead, on Kings Hedges Road, going left to right, 3.1 s from the car's way
  state: On Kings Hedges Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 9 m ahead right, on Kings Hedges Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. hedges-pull-up (Pulling up on the left) | Kings Hedges Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Kings Hedges Road (30) -> Kings Hedges Road (30), goes ahead 2°; near: bus stop Campkin Road 14 m
approach (moving, right: approach)
  state: On Kings Hedges Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. hedges-move-off (Moving off) | Kings Hedges Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Kings Hedges Road (30) -> Kings Hedges Road (30), goes ahead 0°; near: bus stop Campkin Road 20 m
check (stop, right: wait) | who: cyclist, 18 m behind, on Kings Hedges Road, going the car's way, 3.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 37 m ahead, on Kings Hedges Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. science-park-lights (Traffic lights, left turn) | Milton Road, left at the lights into Cambridge Science Park
said: "At the lights, turn left, please." 40 m before the stop
map: Milton Road (30) -> Cambridge Science Park (30), goes left -81°; lights at 40 m; ahead goes on: Milton Road; passes Cambridge Park R -31 m
approach (moving, right: wait)
  state: Approaching the lights on Milton Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 6. park-pedestrian (Pedestrian stepping out) | Cambridge Science Park, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Cambridge Science Park (30) -> Cambridge Science Park (30), goes ahead 24°
approach (moving, right: wait) | who: pedestrian, 61 m ahead, on Cambridge Science Park, going left to right, 3.8 s from the car's way
  state: On the Science Park road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Cambridge Science Park, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. park-left (Left turn, someone crossing the side road) | Cambridge Science Park, left into the road to the west
said: "Take the next road on the left, please." 60 m before the stop
map: Cambridge Science Park (30) -> Cambridge Science Park (30), goes left -61°; no road ahead
approach (stop, right: wait) | who: pedestrian, 14 m ahead left, on Cambridge Science Park, going the car's way, 0.0 s from the car's way
  state: Waiting to turn left into the road to the west.
  marking: set 70
clear (stop, right: go) | who: pedestrian, 19 m ahead left, on Cambridge Science Park, going the car's way, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 71

## 8. hedges-drive-lights (Traffic lights, left turn) | Kings Hedges Drive, left at the lights on to Kings Hedges Road
said: "At the lights, turn left, please." 50 m before the stop
map: Kings Hedges Drive (15) -> Kings Hedges Road (30), goes left -93°; lights at 35 m; signal crossing at 36 m; no road ahead; passes Kings Hedges Road L 65 m
approach (moving, right: wait)
  state: Approaching the lights on Kings Hedges Drive. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
