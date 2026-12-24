# redhill-aerodrome-1: Redhill Aerodrome: Kings Mill Lane and Mason's Bridge Road
8 scenarios, 4.9 km. Briefing: Redhill Aerodrome: Kings Mill Lane and Mason's Bridge Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and acti

## 1. kings-mill-right (Emerging, right turn) | The end of Kings Mill Lane, right on to Mason's Bridge Road
said: "At the end of the road, turn right, please." 89 m before the stop
map: Kings Mill Lane (?) -> Mason's Bridge Road (?), goes right 103°; no road ahead; passes Mason's Bridge Road R 7 m
approach (stop, right: wait) | who: white car, 31 m right, on Mason's Bridge Road, going right to left, 2.9 s from the car's way
  state: At the end of Kings Mill Lane, at the edge of Mason's Bridge Road.
  marking: set 1, names Mason's Bridge Road
clear (stop, right: go) | who: white car, 26 m ahead left, on Mason's Bridge Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Mason's Bridge Road

## 2. masons-bridge-pull-up (Pulling up on the left) | Mason's Bridge Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Mason's Bridge Road (?) -> Mason's Bridge Road (?), goes ahead 0°
approach (moving, right: approach)
  state: On Mason's Bridge Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. masons-bridge-move-off (Moving off) | Mason's Bridge Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Mason's Bridge Road (?) -> Mason's Bridge Road (?), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Mason's Bridge Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Mason's Bridge Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. three-arch-roundabout (Roundabout, turn right (fourth exit)) | Three Arch Road at the hospital roundabout, right on to Three Arch Road
said: "At the roundabout, take the fourth exit, please." 96 m before the stop
map: Three Arch Road (?) -> Three Arch Road (?), goes left -168°; roundabout at 28 m; no road ahead; passes Three Arch Road L 94 m, Royal Earlswood Park L 50 m, Three Arch Road L 37 m, (unnamed: unclassified) R 7 m
approach (stop, right: wait) | who: grey car, 25 m right, on Canada Avenue, going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: grey car, 22 m ahead, on (unnamed: unclassified), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 5. bushfield-turn (Right turn across oncoming traffic) | Three Arch Road, right into Bushfield Drive
said: "Take the next road on the right, please." 75 m before the stop
map: Three Arch Road (?) -> Bushfield Drive (?), goes right 65°; ahead goes on: Three Arch Road; passes Bushfield Drive R 15 m
approach (stop, right: wait) | who: blue car, 47 m ahead, on Three Arch Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Bushfield Drive.
  marking: set 13, names Three Arch Road
clear (stop, right: go) | who: blue car, 21 m behind, on Three Arch Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Bushfield Drive, Check Bushfield Drive

## 6. bushfield-pedestrian (Pedestrian stepping out) | Bushfield Drive, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bushfield Drive (?) -> Bushfield Drive (?), goes left -78°; no road ahead; passes Rathgar Close R 24 m, Foxley Close L 32 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bushfield Drive, going left to right, 0.0 s from the car's way
  state: On Bushfield Drive.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bushfield Drive, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-78°)

## 7. spencer-right (Emerging, right turn) | The end of Spencer Way, right on to Mason's Bridge Road
said: "At the end of the road, turn right, please." 90 m before the stop
map: Spencer Way (?) -> Mason's Bridge Road (?), goes right 93°; no road ahead; passes Ivydene Close R -86 m, Mason's Bridge Road R 8 m
approach (stop, right: wait) | who: red car, 51 m right, on Mason's Bridge Road, going right to left, 5.2 s from the car's way
  state: At the end of Spencer Way, at the edge of Mason's Bridge Road.
  marking: set 1, names Mason's Bridge Road
clear (stop, right: go) | who: red car, 8 m ahead left, on Mason's Bridge Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Mason's Bridge Road

## 8. test-centre-turn (Right turn across oncoming traffic) | Kings Mill Lane, right into the test centre
said: "Take the next road on the right, please." 90 m before the stop
map: Kings Mill Lane (?) -> Driving Test Centre (?), goes right 92°; no road ahead; passes Driving Test Centre R 27 m
approach (stop, right: wait) | who: black car, 52 m ahead, on Kings Mill Lane, going left to right, 3.2 s from the car's way
  state: Waiting to turn right into the test centre.
  marking: set 13, names Kings Mill Lane
clear (stop, right: go) | who: black car, 21 m behind, on Kings Mill Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 95
