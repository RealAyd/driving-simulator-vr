# peterhead-1: Peterhead: Peterhead Bypass and South Road
8 scenarios, 6.7 km. Briefing: Peterhead: Peterhead Bypass and South Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. south-right (Emerging, right turn) | Leaving the test centre: the end of Driving Test Centre, right on to South Road
said: "At the end of the road, turn right, please." 81 m before the stop
map: Driving Test Centre (?) -> South Road (?), goes right 77°; no road ahead
approach (stop, right: wait) | who: white car, 36 m right, on South Road, going right to left, 3.2 s from the car's way
  state: At the end of Driving Test Centre, at the edge of South Road.
  marking: set 1, names South Road
clear (stop, right: go) | who: white car, 21 m left, on South Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names South Road

## 2. kinmundy-roundabout (Roundabout, ahead (second exit)) | Kinmundy Road at the roundabout, ahead on to Kinmundy Road
said: "At the roundabout, take the second exit, please." 388 m before the stop
map: Peterhead Bypass then Kinmundy Road (?) -> Kinmundy Road (?), goes ahead 1°; roundabout at 0 m; passes Kinmundy Road L -93 m, Primrose Avenue L 21 m, Greenacres Drive L -313 m, Greenacres Brae R -313 m, Kinmundy Road L 39 m
approach (stop, right: wait) | who: grey car, 26 m ahead right, on Wellington Drive, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 23 m ahead left, on Primrose Avenue, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 3. meethill-roundabout (Roundabout, turn right (third exit)) | Kinmundy Road at the roundabout, right on to Meethill Road
said: "At the roundabout, take the third exit, please." 101 m before the stop
map: Kinmundy Road (?) -> Meethill Road (?), goes right 96°; roundabout at -1 m; no road ahead; passes Cairntrodlie L 45 m, (unnamed: tertiary) L 5 m, Meethill Road L 61 m, Meethill Road L 26 m
approach (stop, right: wait) | who: blue car, 26 m ahead right, on Meethill Road, going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: blue car, 22 m ahead left, on (unnamed: tertiary), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. meethill-pull-up (Pulling up on the left) | Meethill Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Meethill Road (?) -> Meethill Road (?), goes ahead 6°; passes Meethill Place L 3 m; near: end of Meethill Place 4 m
approach (moving, right: approach)
  state: On Meethill Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. meethill-move-off (Moving off) | Meethill Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Meethill Road (?) -> Meethill Road (?), goes ahead 2°; near: end of Meethill Place 22 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Meethill Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Meethill Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. meethill-pedestrian (Pedestrian stepping out) | Meethill Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Meethill Road (?) -> Meethill Road (?), goes ahead 0°; passes Berryden Road R 5 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Meethill Road, going left to right, 0.0 s from the car's way
  state: On Meethill Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Meethill Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. south-right-2 (Emerging, right turn) | The end of Skerry Drive, right on to South Road
said: "At the end of the road, turn right, please." 81 m before the stop
map: Skerry Drive (?) -> South Road (?), goes right 90°; no road ahead; passes South Road L -8 m
approach (stop, right: wait) | who: red car, 34 m right, on South Road, going right to left, 3.3 s from the car's way
  state: At the end of Skerry Drive, at the edge of South Road.
  marking: set 1, names South Road
clear (stop, right: go) | who: red car, 22 m left, on South Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names South Road
?? says "end of the road": the car turns off before it, at South Road

## 8. driving-test-centre-right (Right turn across oncoming traffic) | South Road, right into Driving Test Centre
said: "Take the next road on the right, please." 66 m before the stop
map: South Road (?) -> Driving Test Centre (?), goes right 89°; ahead goes on: South Road; passes Driving Test Centre R 28 m
approach (stop, right: wait) | who: black car, 59 m ahead, on South Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Driving Test Centre.
  marking: set 13, names South Road
clear (stop, right: go) | who: black car, 21 m behind, on South Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
