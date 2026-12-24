# merthyr-tydfil-1: Merthyr Tydfil route 1
8 scenarios, 4.6 km. Briefing: Merthyr Tydfil route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults 

## 1. merthyr-left (Emerging, left turn) | Leaving the test centre: the end of the test centre, left on to Merthyr Road
said: "At the end of the road, turn left, please." 77 m before the stop
map: Driving Test Centre (30) -> Merthyr Road (40), goes left -86°; no road ahead
approach (stop, right: wait) | who: white car, 28 m right, on Merthyr Road, going right to left, 3.0 s from the car's way
  state: At the end of the test centre, at the edge of Merthyr Road.
  marking: set 34, names Merthyr Road
clear (stop, right: go) | who: white car, 30 m left, on Merthyr Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Merthyr Road

## 2. merthyr-pull-up (Pulling up on the left) | Merthyr Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Merthyr Road (40) -> Merthyr Road (40), goes ahead -2°
approach (moving, right: approach)
  state: On Merthyr Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. merthyr-move-off (Moving off) | Merthyr Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Merthyr Road (40) -> Merthyr Road (30), goes ahead -6°
check (stop, right: wait) | who: cyclist, 21 m behind, on Merthyr Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Merthyr Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. merthyr-crossing (Pedestrian crossing) | Merthyr Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Merthyr Road (30) -> Merthyr Road (30), goes right 30°; lights at 42 m; signal crossing at 36 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 47 m ahead, on Merthyr Road, going left to right, 2.3 s from the car's way
  state: On Merthyr Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Merthyr Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes right (30°)

## 5. pentrebach-roundabout (Roundabout, turn right) | Merthyr Road at the Pentrebach Road roundabout, right on to the retail park road
said: "At the roundabout, turn right, please." 73 m before the stop
map: Merthyr Road (40) -> (unnamed: unclassified) (30), goes right 144°; roundabout at 4 m; no road ahead; passes (unnamed: unclassified) L 52 m
approach (stop, right: wait) | who: grey car, 25 m right, on (unnamed: primary), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 96
clear (stop, right: go) | who: grey car, 27 m ahead, on (unnamed: primary), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 6

## 6. retail-pedestrian (Pedestrian stepping out) | the retail park road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: (unnamed: unclassified) (30) -> (unnamed: unclassified) (30), goes ahead 14°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on (unnamed: unclassified), going left to right, 0.0 s from the car's way
  state: On the retail park road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on (unnamed: unclassified), going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. leos-roundabout (Roundabout, turn right) | the retail park road at Leo's Roundabout, right on to the A4060
said: "At the roundabout, turn right, please." 45 m before the stop
map: (unnamed: unclassified) then Leo's Roundabout (30) -> (unnamed: a4060) (40), goes right 112°; roundabout at -4 m; no road ahead; passes (unnamed: a4060) L 34 m
approach (stop, right: wait) | who: blue car, 25 m right, on Leo's Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 96
clear (stop, right: go) | who: blue car, 22 m ahead left, on (unnamed: a4060), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. centre-turn (Right turn across oncoming traffic) | Merthyr Road, right into the test centre
said: "Turn right into the test centre, please." 69 m before the stop
map: Merthyr Road (40) -> Driving Test Centre (30), goes right 89°; ahead goes on: Merthyr Road; passes Driving Test Centre R 7 m
approach (stop, right: wait) | who: red car, 39 m ahead, on Merthyr Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the test centre.
  marking: set 13, names Merthyr Road
clear (stop, right: go) | who: red car, 21 m behind, on Merthyr Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 95
