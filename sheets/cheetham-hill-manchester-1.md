# cheetham-hill-manchester-1: Cheetham Hill (Manchester): Elizabeth Street and Cheetham Hill Road
8 scenarios, 2.7 km. Briefing: Cheetham Hill (Manchester): Elizabeth Street and Cheetham Hill Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations

## 1. elizabeth-zebra (Zebra crossing) | Elizabeth Street, the zebra crossing
said: "Follow the road ahead, please." 32 m before the stop
map: Elizabeth Street (30) -> Elizabeth Street (30), goes ahead 4°; zebra crossing at 36 m; passes Sherborne Street R 58 m, Thorngate Road L 28 m, Herbert Street L -18 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Elizabeth Street, going left to right, 0.0 s from the car's way
  state: On Elizabeth Street, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Elizabeth Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 2. cheetham-hill-lights (Traffic lights, left turn) | Queens Road, left at the lights on to Cheetham Hill Road
said: "At the lights, turn left, please." 21 m before the stop
map: Queens Road (30) -> Cheetham Hill Road (30), goes left -61°; lights at 24 m; signal crossing at 31 m, signal crossing at 31 m; ahead goes on: Queens Road; passes (unnamed: trunk-link) R 16 m, Cheetham Hill Road R 40 m
approach (moving, right: wait)
  state: Approaching the lights on Queens Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 21 m before the stop

## 3. cheetham-hill-crossing (Pedestrian crossing) | Cheetham Hill Road, the signal crossing
said: "Follow the road ahead, please." 2 m before the stop
map: Cheetham Hill Road (30) -> Cheetham Hill Road (30), goes ahead 0°; lights at 38 m; signal crossing at 38 m; passes Smedley Street R 7 m, Huxley Avenue L 27 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Cheetham Hill Road, going left to right, 0.0 s from the car's way
  state: On Cheetham Hill Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Cheetham Hill Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. cheetham-hill-pull-up (Pulling up on the left) | Cheetham Hill Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Cheetham Hill Road (30) -> Cheetham Hill Road (30), goes ahead 0°; passes Brideoak Street L -19 m; near: end of Brideoak Street 20 m
approach (moving, right: approach)
  state: On Cheetham Hill Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. cheetham-hill-move-off (Moving off) | Cheetham Hill Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Cheetham Hill Road (30) -> Cheetham Hill Road (30), goes ahead -1°
check (stop, right: wait) | who: cyclist, 22 m behind, on Cheetham Hill Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Cheetham Hill Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. waterloo-left (Emerging, left turn) | The end of Beckenham Road, left on to Waterloo Road
said: "At the end of the road, turn left, please." 70 m before the stop
map: Beckenham Road (?) -> Waterloo Road (30), goes left -95°; no road ahead; passes Albyns Avenue R -43 m
approach (stop, right: wait) | who: white car, 31 m right, on Waterloo Road, going right to left, 3.4 s from the car's way
  state: At the end of Beckenham Road, at the edge of Waterloo Road.
  marking: set 34, names Waterloo Road
clear (stop, right: go) | who: white car, 32 m left, on Waterloo Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Waterloo Road

## 7. waterloo-pedestrian (Pedestrian stepping out) | Waterloo Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Waterloo Road (30) -> Waterloo Road (30), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Waterloo Road, going left to right, 0.0 s from the car's way
  state: On Waterloo Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Waterloo Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. alderglen-pedestrian (Pedestrian stepping out) | Alderglen Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Alderglen Road (?) -> Thorngate Road (?), goes right 90°; ahead goes on: Alderglen Road; passes Heatherdale Drive L 24 m, Thorngate Road R 47 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Thorngate Road, coming towards it, 0.0 s from the car's way
  state: On Alderglen Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 13 m right, on Thorngate Road, coming towards it, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (90°)
