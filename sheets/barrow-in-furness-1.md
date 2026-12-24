# barrow-in-furness-1: Barrow In Furness: Abbey Road and Walney Road
8 scenarios, 5.0 km. Briefing: Barrow In Furness: Abbey Road and Walney Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order

## 1. ironworks-lights (Traffic lights, left turn) | Ironworks Road, left at the lights on to Walney Road
said: "At the lights, turn left, please." 34 m before the stop
map: Ironworks Road (30) -> Walney Road (30), goes left -94°; lights at 28 m; signal crossing at 37 m, signal crossing at 29 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Ironworks Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. wilkie-right (Right turn across oncoming traffic) | Walney Road, right into Wilkie Road
said: "Take the next road on the right, please." 74 m before the stop
map: Walney Road (30) -> Wilkie Road (30), goes right 82°; ahead goes on: Walney Road; passes Wilkie Road R 16 m
approach (stop, right: wait) | who: white car, 48 m ahead, on Walney Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Wilkie Road.
  marking: set 13, names Walney Road
clear (stop, right: go) | who: white car, 21 m behind, on Walney Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Wilkie Road, Check Wilkie Road

## 3. schneider-roundabout (Roundabout, ahead (second exit)) | Devonshire Road at the Schneider Road roundabout, ahead on to Devonshire Road
said: "At the roundabout, take the second exit, please." 68 m before the stop
map: Devonshire Road (30) -> Devonshire Road (30), goes ahead -24°; roundabout at -6 m; passes Schneider Road L 30 m, Devonshire Road L 35 m
approach (stop, right: wait) | who: grey car, 21 m right, on (unnamed: tertiary), going right to left, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 26 m ahead left, on Schneider Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. devonshire-pull-up (Pulling up on the left) | Devonshire Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Devonshire Road (30) -> Devonshire Road (30), goes ahead 10°
approach (moving, right: approach)
  state: On Devonshire Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. devonshire-move-off (Moving off) | Devonshire Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Devonshire Road (30) -> Devonshire Road (30), goes ahead 14°
check (stop, right: wait) | who: cyclist, 21 m behind, on Devonshire Road, going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Devonshire Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. cheltenham-lights (Traffic lights, right turn) | Cheltenham Street, right at the lights on to Abbey Road
said: "At the lights, turn right, please." 29 m before the stop
map: Cheltenham Street (?) -> Abbey Road (30), goes right 88°; lights at 28 m; signal crossing at 31 m; ahead goes on: Park Drive; passes Warwick Street R -24 m, Park Drive L 50 m, Abbey Road L 40 m
approach (moving, right: wait)
  state: Approaching the lights on Cheltenham Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 7. abbey-crossing (Pedestrian crossing) | Abbey Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Abbey Road (30) -> Abbey Road (30), goes ahead 2°; lights at 40 m; signal crossing at 37 m; passes West View Road R 17 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Abbey Road, going left to right, 2.3 s from the car's way
  state: On Abbey Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Abbey Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. ramsden-zebra (Zebra crossing) | Abbey Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Abbey Road (30) -> (unnamed: tertiary) (30), goes left -50°; roundabout at 45 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Ramsden Square, going left to right, 3.1 s from the car's way
  state: On Abbey Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Ramsden Square, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes left (-50°)
