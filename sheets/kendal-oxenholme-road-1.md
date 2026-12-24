# kendal-oxenholme-road-1: Kendal: Burton Road and Oxenholme Road
8 scenarios, 4.2 km. Briefing: Kendal: Burton Road and Oxenholme Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then 

## 1. burton-lights (Traffic lights, right turn) | Oxenholme Road, right at the lights on to Burton Road
said: "At the lights, turn right, please." 33 m before the stop
map: Oxenholme Road (30) -> Burton Road (30), goes right 35°; lights at 27 m; signal crossing at 36 m; no road ahead; passes Heron Hill R 60 m, Murley Moss Lane R -10 m, Burton Road L 60 m
approach (moving, right: wait)
  state: Approaching the lights on Oxenholme Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. burton-zebra (Zebra crossing) | Burton Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Burton Road (30) -> Burton Road (30), goes ahead -3°; passes Rinkfield L -8 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Burton Road, going left to right, 2.3 s from the car's way
  state: On Burton Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Burton Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. burton-pull-up (Pulling up on the left) | Burton Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Burton Road (30) -> Burton Road (30), goes ahead 2°; near: bus stop The Lound 18 m
approach (moving, right: approach)
  state: On Burton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. burton-move-off (Moving off) | Burton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Burton Road (30) -> Burton Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Burton Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Burton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. whinlatter-mini (Mini-roundabout, ahead) | Oxenholme Road at the Whinlatter Drive mini-roundabout, ahead on to Oxenholme Road
said: "At the mini-roundabout, follow the road ahead, please." 60 m before the stop
map: Oxenholme Road (30) -> Oxenholme Road (30), goes ahead -9°; mini at 16 m; passes Whinlatter Drive R 16 m
approach (stop, right: wait) | who: white car, 25 m ahead right, on Whinlatter Drive, going right to left, 2.5 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 29 m ahead, on Oxenholme Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 6. hayclose-right (Right turn across oncoming traffic) | Hayclose Road, right into Hayclose Crescent
said: "Take the next road on the right, please." 72 m before the stop
map: Hayclose Road (20) -> Hayclose Crescent (20), goes right 90°; ahead goes on: Hayclose Road; passes Hayclose Crescent R 31 m, (unnamed: residential) L -31 m, (unnamed: residential) L 4 m
approach (stop, right: wait) | who: grey car, 63 m ahead, on Hayclose Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Hayclose Crescent.
  marking: set 13, names Hayclose Road
clear (stop, right: go) | who: grey car, 21 m behind, on Hayclose Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Hayclose Crescent, Check Hayclose Crescent

## 7. crescent-emerge (Emerging, left turn) | The end of Hayclose Crescent, left on to Hayclose Road
said: "At the end of the road, turn left, please." 78 m before the stop
map: Hayclose Crescent (20) -> Hayclose Road (20), goes left -70°; no road ahead
approach (stop, right: wait) | who: blue car, 29 m right, on Hayclose Road, going right to left, 3.0 s from the car's way
  state: At the end of Hayclose Crescent, at the edge of Hayclose Road.
  marking: set 34, names Hayclose Road
clear (stop, right: go) | who: blue car, 30 m left, on Hayclose Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Hayclose Road

## 8. hayclose-emerge (Emerging, right turn) | The end of Hayclose Road, right on to Oxenholme Road
said: "At the end of the road, turn right, please." 79 m before the stop
map: Hayclose Road (20) -> Oxenholme Road (30), goes right 98°; no road ahead; passes Howe Bank Close L -50 m, Oxenholme Road L 8 m
approach (stop, right: wait) | who: red car, 32 m right, on Oxenholme Road, going right to left, 3.1 s from the car's way
  state: At the end of Hayclose Road, at the edge of Oxenholme Road.
  marking: set 1, names Oxenholme Road
clear (stop, right: go) | who: red car, 24 m left, on Oxenholme Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Oxenholme Road
