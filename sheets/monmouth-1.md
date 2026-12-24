# monmouth-1: Monmouth: Dixton Road and Monnow Street
8 scenarios, 5.9 km. Briefing: Monmouth: Dixton Road and Monnow Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. dixton-right (Right turn across oncoming traffic) | Monk Street, right into Dixton Road
said: "Take the next road on the right, please." 88 m before the stop
map: Monk Street (20) -> Dixton Road (20), goes right 81°; ahead goes on: Monk Street; passes Priory Street L 6 m, Dixton Road R 6 m
approach (stop, right: wait) | who: white car, 38 m ahead, on Monk Street, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Dixton Road.
  marking: set 13, names Monk Street
clear (stop, right: go) | who: white car, 21 m behind, on Monk Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Dixton Road, Check Dixton Road

## 2. dixton-pull-up (Pulling up on the left) | Dixton Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Dixton Road (20) -> Dixton Road (20), goes ahead -11°
approach (moving, right: approach)
  state: On Dixton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. dixton-move-off (Moving off) | Dixton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Dixton Road (20) -> Dixton Road (20), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Dixton Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Dixton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. dixton-roundabout (Roundabout, turn right (fourth exit)) | Dixton Road at the roundabout, right on to Dixton Road
said: "At the roundabout, take the fourth exit, please." 101 m before the stop
map: Dixton Road (50) -> Dixton Road (50), goes left -165°; roundabout at -1 m; no road ahead; passes Old DIxton Road L 70 m, A40 L 151 m, Dixton Road L 170 m, (unnamed: a40) R 9 m, (unnamed: residential) L -18 m
approach (stop, right: wait) | who: grey car, 24 m right, on (unnamed: a40), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: grey car, 22 m ahead, on (unnamed: a40), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 5. dixton-mini (Mini-roundabout, ahead) | Dixton Road at the mini-roundabout, ahead on to Dixton Road
said: "At the mini-roundabout, follow the road ahead, please." 83 m before the stop
map: Dixton Road (20) -> Dixton Road (20), goes ahead 1°; mini at 13 m
approach (stop, right: wait) | who: blue car, 32 m ahead, on Dixton Road, coming towards it, no longer meets the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 12 m behind, on Dixton Road, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
?? approach: waiting is right, but the blue car never comes to the car's way

## 6. monnow-crossing (Pedestrian crossing) | Monnow Street, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: Monnow Street (20) -> Monnow Street (20), goes ahead -1°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Monnow Street, going left to right, 2.3 s from the car's way
  state: On Monnow Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Monnow Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. rockfield-zebra (Zebra crossing) | Rockfield Road, the zebra crossing
said: "Follow the road ahead, please." 28 m before the stop
map: Rockfield Road (20) -> Rockfield Road (20), goes ahead -4°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Rockfield Road, going left to right, 2.3 s from the car's way
  state: On Rockfield Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Rockfield Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 8. osbaston-right (Emerging, right turn) | The end of Inglis Bridge, right on to Osbaston Road
said: "At the end of the road, turn right, please." 80 m before the stop
map: (unnamed: unclassified) then Inglis Bridge (?) -> Osbaston Road (20), goes right 85°; no road ahead
approach (stop, right: wait) | who: red car, 35 m right, on Osbaston Road, going right to left, 3.3 s from the car's way
  state: At the end of Inglis Bridge, at the edge of Osbaston Road.
  marking: set 1, names Osbaston Road
clear (stop, right: go) | who: red car, 21 m left, on Osbaston Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Osbaston Road
