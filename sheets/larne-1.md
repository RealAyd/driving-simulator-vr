# larne-1: Larne: Antiville Road and Pound Street
8 scenarios, 3.5 km. Briefing: Larne: Antiville Road and Pound Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then 

## 1. ballyboley-pedestrian (Pedestrian stepping out) | Ballyboley Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Ballyboley Road (30) -> Ballyboley Road (30), goes right 60°; no road ahead
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Ballyboley Road, going left to right, 0.0 s from the car's way
  state: On Ballyboley Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead right, on Ballyboley Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (60°)

## 2. antiville-roundabout (Roundabout, turn left (first exit)) | Antiville Road at the Antiville roundabout, left on to Ballymena Road
said: "At the roundabout, take the first exit, please." 58 m before the stop
map: Antiville Road (60) -> Ballymena Road (70), goes left -105°; roundabout at -16 m; ahead goes on: Antiville Roundabout; passes Ballymena Road L 12 m
approach (stop, right: wait) | who: white car, 24 m right, on Antiville Roundabout, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 21 m ahead left, on Ballymena Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. pound-street-pedestrian (Pedestrian stepping out) | Pound Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Pound Street (40) -> Pound Street (40), goes ahead 6°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Pound Street, going left to right, 0.0 s from the car's way
  state: On Pound Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on (unnamed: a8), going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. cairncastle-pull-up (Pulling up on the left) | Lower Cairncastle Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Lower Cairncastle Road (30) -> Lower Cairncastle Road (30), goes ahead 2°
approach (moving, right: approach)
  state: On Lower Cairncastle Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. cairncastle-move-off (Moving off) | Lower Cairncastle Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Lower Cairncastle Road (30) -> Lower Cairncastle Road (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Lower Cairncastle Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Lower Cairncastle Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. cairncastle-left (Emerging, left turn) | The end of Lower Cairncastle Road, left on to The Roddens
said: "At the end of the road, turn left, please." 56 m before the stop
map: Lower Cairncastle Road (30) -> The Roddens (40), goes left -102°; no road ahead; passes Upper Cairncastle Road R 41 m
approach (stop, right: wait) | who: grey car, 28 m right, on The Roddens, going right to left, 3.1 s from the car's way
  state: At the end of Lower Cairncastle Road, at the edge of The Roddens.
  marking: set 34
clear (stop, right: go) | who: grey car, 30 m left, on The Roddens, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 7. antiville-pedestrian (Pedestrian stepping out) | Antiville Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Antiville Road (40) -> Antiville Road (40), goes ahead -23°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Antiville Road, going left to right, 1.5 s from the car's way
  state: On Antiville Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Antiville Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. donaghys-turn (Right turn across oncoming traffic) | Antiville Road, right into Donaghy's Lane
said: "Take the next road on the right, please." 51 m before the stop
map: Antiville Road (40) -> Donaghy's Lane (40), goes right 98°; no road ahead; passes Donaghy's Lane R 22 m
approach (stop, right: wait) | who: blue car, 52 m ahead, on Antiville Road, coming towards it, 3.1 s from the car's way
  state: Waiting to turn right into Donaghy's Lane.
  marking: set 13, names Antiville Road
clear (stop, right: go) | who: blue car, 21 m behind, on Antiville Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Donaghy's Lane, Check Donaghy's Lane
