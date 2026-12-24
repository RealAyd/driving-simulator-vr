# trowbridge-1: Trowbridge: County Way, Union Street and Stallard Street
8 scenarios, 2.9 km. Briefing: Trowbridge, County Way, Union Street and Stallard Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and action

## 1. orchard-left (Emerging, left turn) | The end of Haden Road, left on to Orchard Road
said: "At the end of the road, turn left, please." 50 m before the stop
map: Haden Road (30) -> (unnamed: residential) (30), goes ahead 0°
approach (stop, right: wait) | who: red car, 28 m ahead right, on Orchard Road, coming towards it, 2.9 s from the car's way
  state: At the end of Haden Road, at the edge of Orchard Road.
  marking: set 34, names Orchard Road
clear (stop, right: go) | who: red car, 37 m left, on Orchard Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 35, names Orchard Road
?? says left, the car goes ahead (0°)

## 2. longfield-lights (Traffic lights, ahead) | Longfield Road, the lights on the one-way system at Bythesea Road
said: "Follow the road ahead, please." 48 m before the stop
map: Longfield Road then (unnamed: tertiary-link) (30) -> Longfield Road (30), goes right 143°; lights at 31 m; signal crossing at 33 m, signal crossing at 36 m; no road ahead; passes (unnamed: tertiary-link) L 15 m, Bythesea Road L 50 m
approach (moving, right: wait)
  state: Approaching the lights on Longfield Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? says ahead, the car goes right (143°)

## 3. county-way-crossing (Pedestrian crossing) | County Way, the signal crossing
said: "Follow the road ahead, please." 5 m before the stop
map: County Way (40) -> County Way (40), goes ahead -18°; lights at 37 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on County Way, going left to right, 2.3 s from the car's way
  state: On County Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 19 m ahead right, on County Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. hilperton-roundabout (Roundabout, second exit) | County Way at the Hilperton Road Roundabout, the second exit, into The Halve
said: "At the roundabout, take the second exit, please." 66 m before the stop
map: County Way (30) -> The Halve (30), goes ahead 0°; roundabout at -15 m; passes The Halve L 36 m, Roundstone Street L 32 m
approach (stop, right: wait) | who: black car, 22 m right, on Hilperton Road Roundabout, going right to left, 2.8 s from the car's way
  state: At the give way line of the Hilperton Road Roundabout.
  marking: set 87, names Roundstone Street, Hilperton Road
clear (stop, right: go) | who: black car, 31 m ahead, on Hilperton Road Roundabout, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 88, names Roundstone Street

## 5. church-street-lights (Traffic lights, right turn) | Union Street, right at the lights on to Church Street
said: "At the lights, turn right, please." 48 m before the stop
map: Union Street (30) -> Church Street (30), goes right 76°; lights at 27 m; no road ahead; passes Church Street R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Union Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 6. wicker-hill-pull-up (Pulling up on the left) | Wicker Hill, on the straight
said: "Pull up on the left at a convenient place, please." 55 m before the stop
map: Wicker Hill (?) -> Wicker Hill (?), goes ahead -4°
approach (moving, right: approach)
  state: On Wicker Hill.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. wicker-hill-move-off (Moving off) | Wicker Hill, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Wicker Hill (?) -> Wicker Hill (?), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Wicker Hill, going the car's way, 3.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Wicker Hill, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. bythesea-crossing (Pedestrian crossing) | Bythesea Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Bythesea Road (30) -> Bythesea Road (30), goes ahead -4°; lights at 41 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bythesea Road, going left to right, 2.3 s from the car's way
  state: On Bythesea Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Bythesea Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
