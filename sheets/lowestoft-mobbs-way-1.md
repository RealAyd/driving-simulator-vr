# lowestoft-mobbs-way-1: Lowestoft: Gorleston Road and Millennium Way
8 scenarios, 3.5 km. Briefing: Lowestoft: Gorleston Road and Millennium Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. mobbs-right (Emerging, right turn) | The end of the way out of the test centre, right on to Mobbs Way
said: "At the end of the road, turn right, please." 59 m before the stop
map: Driving Test Centre (?) -> Mobbs Way (?), goes right 87°; no road ahead
approach (stop, right: wait) | who: white car, 35 m right, on Mobbs Way, going right to left, 0.0 s from the car's way
  state: At the end of the way out of the test centre, at the edge of Mobbs Way.
  marking: set 1, names Mobbs Way
clear (stop, right: go) | who: white car, 22 m left, on Mobbs Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Mobbs Way

## 2. gorleston-crossing (Pedestrian crossing) | Gorleston Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Gorleston Road (30) -> Gorleston Road (30), goes ahead 7°; lights at 41 m; signal crossing at 38 m; passes Gloucester Avenue R 3 m, Dunston Drive L 63 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Gorleston Road, going left to right, 2.3 s from the car's way
  state: On Gorleston Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Gorleston Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. hall-lane-roundabout (Roundabout, turn right (third exit)) | Gorleston Road at the Hall Lane roundabout, right on to Somerleyton Road
said: "At the roundabout, take the third exit, please." 68 m before the stop
map: Gorleston Road (?) -> Somerleyton Road (30), goes right 80°; roundabout at 8 m; no road ahead; passes (unnamed: secondary) R 36 m, Somerleyton Road L 36 m, Oulton Street L 30 m, Hall Lane L 15 m
approach (stop, right: wait) | who: grey car, 26 m right, on Somerleyton Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 21 m ahead left, on Hall Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. millennium-lights (Traffic lights, right turn) | Somerleyton Road, right at the lights on to Millennium Way
said: "At the traffic lights, turn right, please." 32 m before the stop
map: Somerleyton Road (30) -> Millennium Way (40), goes right 85°; lights at 28 m; signal crossing at 20 m; ahead goes on: Grasmere Drive; passes Oulton Road North L -24 m, Grasmere Drive L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Somerleyton Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 5. peto-roundabout (Roundabout, turn right (third exit)) | Millennium Way at the Peto Way roundabout, right on to Oulton Road
said: "At the roundabout, take the third exit, please." 65 m before the stop
map: Millennium Way (30) -> Oulton Road (?), goes right 147°; roundabout at 6 m; no road ahead; passes Oulton Road L 53 m
approach (stop, right: wait) | who: blue car, 25 m right, on (unnamed: trunk), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: blue car, 22 m ahead left, on (unnamed: trunk), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. oulton-pull-up (Pulling up on the left) | Oulton Road, on the straight
said: "Pull up on the left at a convenient place, please." 19 m before the stop
map: Oulton Road (?) -> Oulton Road (?), goes ahead 19°; near: end of Worlingham Way 23 m
approach (moving, right: approach)
  state: On Oulton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 19 m before the stop

## 7. oulton-move-off (Moving off) | Oulton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Oulton Road (?) -> Oulton Road (?), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Oulton Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Oulton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. mobbs-into-right (Right turn across oncoming traffic) | Gorleston Road, right into Mobbs Way
said: "Take the next road on the right, please." 71 m before the stop
map: Gorleston Road (30) -> Mobbs Way (?), goes right 92°; ahead goes on: Gorleston Road; passes Mobbs Way R 6 m
approach (stop, right: wait) | who: red car, 38 m ahead, on Gorleston Road, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Mobbs Way.
  marking: set 13, names Gorleston Road
clear (stop, right: go) | who: red car, 21 m behind, on Gorleston Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Mobbs Way, Check Mobbs Way
