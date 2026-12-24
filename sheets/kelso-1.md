# kelso-1: Kelso: Kelso Bridge and Hunter's Bridge
8 scenarios, 3.8 km. Briefing: Kelso: Kelso Bridge and Hunter's Bridge: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. yetholm-right (Emerging, right turn) | Leaving the test centre: the end of the industrial estate road, right on to Yetholm Road
said: "At the end of the road, turn right, please." 98 m before the stop
map: (unnamed: tertiary) (20) -> Yetholm Road (40), goes right 89°; no road ahead; passes (unnamed: unclassified) L -73 m
approach (stop, right: wait) | who: white car, 34 m right, on Yetholm Road, going right to left, 3.3 s from the car's way
  state: At the end of the industrial estate road, at the edge of Yetholm Road.
  marking: set 1, names Yetholm Road
clear (stop, right: go) | who: white car, 23 m left, on Yetholm Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Yetholm Road

## 2. jedburgh-mini (Mini-roundabout, ahead) | Station Road at Jedburgh Road, ahead on to Kelso Bridge Approach
said: "At the mini-roundabout, follow the road ahead, please." 73 m before the stop
map: Station Road (20) -> (unnamed: b6352) (20), goes left -33°; mini at 19 m; no road ahead; passes (unnamed: b6352) L 19 m, Station Road R 19 m, Sprouston Road R -32 m, (unnamed: unclassified) R 45 m, (unnamed: service) R 41 m
approach (stop, right: wait) | who: grey car, 45 m ahead, on (unnamed: b6352), coming towards it, 5.1 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 9 m ahead, on Station Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 3. river-pull-up (Pulling up on the left) | the road by the river, on the straight
said: "Pull up on the left at a convenient place, please." 43 m before the stop
map: (unnamed: b6352) (20) -> (unnamed: b6352) (20), goes ahead 26°
approach (moving, right: approach)
  state: On the road by the river.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. river-move-off (Moving off) | the road by the river, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: (unnamed: b6352) (20) -> (unnamed: b6352) (20), goes right 31°; no road ahead
check (stop, right: wait) | who: cyclist, 21 m behind, on (unnamed: b6352), going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on (unnamed: b6352), going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. square-right (Right turn across oncoming traffic) | Bridge Street, right into The Square
said: "Take the next road on the right, please." 93 m before the stop
map: Bridge Street (20) -> The Square (20), goes right 86°; ahead goes on: The Square; passes The Square R 27 m, Oven Wynd L 11 m, Havannah Court L -8 m
approach (stop, right: wait) | who: blue car, 57 m ahead, on The Square, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into The Square.
  marking: set 13, names Bridge Street
clear (stop, right: go) | who: blue car, 22 m behind, on Bridge Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names The Square, Check The Square
?? names "Square": not a road in this scene

## 6. rose-lane-mini (Mini-roundabout, ahead) | Coalmarket at Rose Lane, ahead on to Shedden Park Road
said: "At the mini-roundabout, follow the road ahead, please." 95 m before the stop
map: Woodmarket then Coalmarket (20) -> Shedden Park Road (20), goes left -32°; mini at 8 m; no road ahead; passes Abbotsford Grove R 38 m, Simon Square R -57 m
approach (stop, right: wait) | who: red car, 30 m ahead, on Shedden Park Road, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: red car, 22 m left, on Rose Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 7. coldstream-roundabout (Roundabout, turn right (third exit)) | Shedden Park Road at the Coldstream Road roundabout, right on to Bullet Loan
said: "At the roundabout, take the third exit, please." 101 m before the stop
map: Shedden Park Road (20) -> Bullet Loan (20), goes right 75°; roundabout at 2 m; no road ahead; passes A6089 L 10 m, Bullet Loan L 46 m, Coldstream Road L 29 m, (unnamed: primary) L 5 m
approach (stop, right: wait) | who: black car, 26 m right, on Bullet Loan, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: black car, 25 m ahead left, on A6089, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. rotary-crossing (Pedestrian crossing) | Rotary Way, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Rotary Way (40) -> Rotary Way (40), goes ahead -11°; lights at 43 m; signal crossing at 37 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Rotary Way, going left to right, 2.3 s from the car's way
  state: On Rotary Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Rotary Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
