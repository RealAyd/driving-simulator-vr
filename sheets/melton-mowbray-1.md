# melton-mowbray-1: Melton Mowbray: Nottingham Road and Scalford Road
8 scenarios, 3.1 km. Briefing: Melton Mowbray, Nottingham Road and Scalford Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. norman-lights (Traffic lights, left turn) | Nottingham Road, left at the lights on to Norman Way
said: "At the lights, turn left, please." 48 m before the stop
map: Nottingham Road (30) -> Norman Way (30), goes left -69°; lights at 34 m; signal crossing at 35 m, signal crossing at 32 m, signal crossing at 23 m; ahead goes on: (unnamed: primary-link); passes (unnamed: primary-link) R 16 m
approach (moving, right: wait)
  state: Approaching the lights on Nottingham Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. scalford-pull-up (Pulling up on the left) | Scalford Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Scalford Road (30) -> Scalford Road (30), goes ahead 0°
approach (moving, right: approach)
  state: On Scalford Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. scalford-move-off (Moving off) | Scalford Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Scalford Road (30) -> Scalford Road (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Scalford Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Scalford Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. scalford-pedestrian (Pedestrian stepping out) | Scalford Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Scalford Road (30) -> Scalford Road (30), goes ahead -4°
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Scalford Road, going left to right, 3.8 s from the car's way
  state: On Scalford Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Scalford Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. tennyson-zebra (Zebra crossing) | Tennyson Way, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Tennyson Way (?) -> Byron Way (?), goes right 48°; zebra crossing at 37 m; no road ahead; passes Melbray Drive R 14 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Tennyson Way, going left to right, 2.3 s from the car's way
  state: On Tennyson Way, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Tennyson Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes right (48°)

## 6. nottingham-left (Emerging, left turn) | The end of Kipling Drive, left on to Nottingham Road
said: "At the end of the road, turn left, please." 72 m before the stop
map: Kipling Drive (30) -> Nottingham Road (30), goes left -86°; lights at 23 m; signal crossing at 23 m; no road ahead
approach (stop, right: wait) | who: red car, 26 m right, on Nottingham Road, going right to left, 2.8 s from the car's way
  state: At the end of Kipling Drive, at the edge of Nottingham Road.
  marking: set 34, names Nottingham Road
clear (stop, right: go) | who: red car, 37 m left, on Nottingham Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Nottingham Road

## 7. nottingham-pedestrian (Pedestrian stepping out) | Nottingham Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Nottingham Road (30) -> Nottingham Road (30), goes ahead -2°
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Nottingham Road, going left to right, 3.1 s from the car's way
  state: On Nottingham Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Nottingham Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. test-centre-right (Traffic lights, right turn across oncoming traffic) | Nottingham Road, right at the lights into the test centre
said: "Turn right into the test centre, please." 72 m before the stop
map: Nottingham Road (30) -> Driving Test Centre (?), goes right 90°; lights at -1 m; ahead goes on: Nottingham Road; passes Driving Test Centre R 9 m
approach (stop, right: wait) | who: grey car, 40 m ahead, on Nottingham Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the test centre.
  marking: set 13, names Nottingham Road
clear (stop, right: go) | who: grey car, 16 m behind, on Nottingham Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 95
