# omagh-1: Omagh: Gortrush Industrial Estate and Derry Road Roundabout
8 scenarios, 2.4 km. Briefing: Omagh: Gortrush Industrial Estate and Derry Road Roundabout: scenarios The car drives itself. At each scenario the scene stops: choose your observations and act

## 1. mullaghmenagh-right (Emerging, right turn) | The end of Mullaghmenagh Park Road, right on to Gortrush Industrial Estate
said: "At the end of the road, turn right, please." 43 m before the stop
map: Mullaghmenagh Park Road (?) -> Gortrush Industrial Estate (?), goes right 77°; no road ahead
approach (stop, right: wait) | who: white car, 36 m ahead right, on Gortrush Industrial Estate, coming towards it, 0.0 s from the car's way
  state: At the end of Mullaghmenagh Park Road, at the edge of Gortrush Industrial Estate.
  marking: set 1
clear (stop, right: go) | who: white car, 23 m ahead left, on Gortrush Industrial Estate, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. gortrush-pedestrian (Pedestrian stepping out) | Gortrush Industrial Estate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Gortrush Industrial Estate (?) -> Gortrush Industrial Estate (?), goes left -87°; no road ahead
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on Gortrush Industrial Estate, going the car's way, 0.0 s from the car's way
  state: On Gortrush Industrial Estate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead left, on Gortrush Industrial Estate, going the car's way, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-87°)

## 3. gortrush-pull-up (Pulling up on the left) | Gortrush Industrial Estate, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Gortrush Industrial Estate (?) -> Gortrush Industrial Estate (?), goes left -92°; no road ahead
approach (moving, right: approach)
  state: On Gortrush Industrial Estate.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? stopped: needs signal-off, the car goes left

## 4. gortrush-move-off (Moving off) | Gortrush Industrial Estate, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Gortrush Industrial Estate (?) -> Gortrush Industrial Estate (?), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Gortrush Industrial Estate, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Gortrush Industrial Estate, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. gortrush-pedestrian-two (Pedestrian stepping out) | Gortrush Industrial Estate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Gortrush Industrial Estate (?) -> Gortrush Industrial Estate (?), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Gortrush Industrial Estate, going left to right, 0.0 s from the car's way
  state: On Gortrush Industrial Estate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Gortrush Industrial Estate, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. gortrush-pedestrian-three (Pedestrian stepping out) | Gortrush Industrial Estate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Gortrush Industrial Estate (?) -> Gortrush Industrial Estate (?), goes left -63°; no road ahead
approach (moving, right: wait) | who: pedestrian, 49 m ahead left, on Gortrush Industrial Estate, going left to right, 0.0 s from the car's way
  state: On Gortrush Industrial Estate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Gortrush Industrial Estate, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-63°)

## 7. derry-road-roundabout (Roundabout, turn right (fourth exit)) | the A5 at the Derry Road Roundabout, right on to the A5
said: "At the roundabout, take the fourth exit, please." 144 m before the stop
map: Gortrush Industrial Estate then (unnamed: a5) (40) -> (unnamed: a5) (40), goes left -148°; roundabout at 5 m; no road ahead; passes Derry Road L 95 m, (unnamed: a5) L 105 m, Gillygooley Road L 13 m, (unnamed: a5) L 62 m, Derry Road Roundabout R 11 m
approach (stop, right: wait) | who: grey car, 23 m right, on Derry Road Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: grey car, 22 m ahead, on Gillygooley Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. gortrush-turn (Right turn across oncoming traffic) | the A5, right into Gortrush Industrial Estate
said: "Take the next road on the right, please." 49 m before the stop
map: (unnamed: a5) (50) -> Gortrush Industrial Estate (?), goes right 88°; ahead goes on: (unnamed: a5); passes Gortrush Industrial Estate R 9 m, (unnamed: trunk-link) L 33 m
approach (stop, right: wait) | who: blue car, 41 m ahead, on (unnamed: a5), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Gortrush Industrial Estate.
  marking: set 102
clear (stop, right: go) | who: blue car, 21 m behind, on (unnamed: a5), coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
