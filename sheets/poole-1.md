# poole-1: Poole: Hatch Pond Road and Nuffield Road
7 scenarios, 2.4 km. Briefing: Poole: Hatch Pond Road and Nuffield Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. harwell-right (Emerging, right turn) | The end of Harwell Road, right on to Nuffield Road
said: "At the end of the road, turn right, please." 99 m before the stop
map: Harwell Road (?) -> Nuffield Road (30), goes right 97°; no road ahead
approach (stop, right: wait) | who: white car, 34 m right, on Nuffield Road, going right to left, 3.3 s from the car's way
  state: At the end of Harwell Road, at the edge of Nuffield Road.
  marking: set 1, names Nuffield Road
clear (stop, right: go) | who: white car, 23 m left, on Nuffield Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Nuffield Road

## 2. hatch-pond-pedestrian (Pedestrian stepping out) | Hatch Pond Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Hatch Pond Road (30) -> Hatch Pond Road (30), goes ahead 16°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Hatch Pond Road, going left to right, 0.0 s from the car's way
  state: On Hatch Pond Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Hatch Pond Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. waterloo-lights (Traffic lights, left turn) | Hatchpond Road, left at the lights on to Waterloo Road
said: "At the lights, turn left, please." 30 m before the stop
map: (unnamed: tertiary-link) then Hatchpond Road (40) -> Hatchpond Road (40), goes ahead -2°; lights at 41 m; signal crossing at 35 m, signal crossing at 28 m, signal crossing at 29 m, signal crossing at 30 m
approach (moving, right: wait)
  state: Approaching the lights on Hatchpond Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? says left, the car goes ahead (-2°)

## 4. fleetsbridge-lights (Traffic lights, ahead) | Waterloo Road, the lights at the crossing before Fleetsbridge
said: "Follow the road ahead, please." 25 m before the stop
map: Waterloo Road (40) -> Waterloo Road (40), goes ahead -5°; lights at 27 m
approach (moving, right: wait)
  state: Approaching the lights on Waterloo Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. nuffield-pull-up (Pulling up on the left) | Nuffield Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: (unnamed: trunk-link) then Nuffield Road (30) -> Nuffield Road (30), goes ahead 10°; near: end of (unnamed: trunk-link) 15 m
approach (moving, right: approach)
  state: On Nuffield Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. nuffield-move-off (Moving off) | Nuffield Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Nuffield Road (30) -> Nuffield Road (30), goes ahead -1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Nuffield Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Nuffield Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. harwell-turn (Right turn across oncoming traffic) | Nuffield Road, right into Harwell Road
said: "Take the next road on the right, please." 49 m before the stop
map: Nuffield Road then Didcot Road (?) -> Harwell Road (?), goes right 78°; no road ahead; passes Harwell Road R 32 m, Didcot Road L -2 m
approach (stop, right: wait) | who: grey car, 63 m ahead, on Nuffield Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Harwell Road.
  marking: set 13, names Nuffield Road
clear (stop, right: go) | who: grey car, 21 m behind, on Nuffield Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Harwell Road, Check Harwell Road
