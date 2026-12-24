# bangor-1: Bangor: Ffordd Llandegai and Lôn Glan Môr
8 scenarios, 5.1 km. Briefing: Bangor: Ffordd Llandegai and Lôn Glan Môr: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. estate-roundabout (Roundabout, turn left (first exit)) | the estate road at the estate roundabout, left on to Ffordd Llandegai
said: "At the roundabout, take the first exit, please." 59 m before the stop
map: (unnamed: unclassified) (?) -> Ffordd Llandegai (40), goes left -56°; roundabout at -3 m; no road ahead; passes Ffordd Llandegai R 4 m
approach (stop, right: wait) | who: white car, 15 m ahead right, on Ffordd Llandegai, coming towards it, 1.8 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 34 m ahead left, on Ffordd Llandegai, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. glan-pull-up (Pulling up on the left) | Lon Glan Mor, on the straight
said: "Pull up on the left at a convenient place, please." 41 m before the stop
map: Lon Glan Mor / Beach Road (20) -> Lon Glan Mor / Beach Road (20), goes ahead 14°; passes High Street L -27 m; near: end of High Street 27 m
approach (moving, right: approach)
  state: On Lon Glan Mor.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. glan-move-off (Moving off) | Lon Glan Mor, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Lon Glan Mor / Beach Road (20) -> Lon Glan Mor / Beach Road (20), goes ahead 7°; passes Maes Isalaw L 22 m; near: end of Maes Isalaw 22 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Lon Glan Mor / Beach Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Lon Glan Mor / Beach Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. fairview-right (Right turn across oncoming traffic) | Stryd Ambrose, right into Fairview Road
said: "Take the third road on the right, please." 57 m before the stop
map: Stryd Ambrose (?) -> Fairview Road (?), goes right 97°; ahead goes on: Stryd Ambrose; passes Ffordd Seion R -51 m, Bro Seiri R -28 m, Fairview Road R 15 m
approach (stop, right: wait) | who: grey car, 46 m ahead, on Stryd Ambrose, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Fairview Road.
  marking: set 13
clear (stop, right: go) | who: grey car, 22 m behind, on Stryd Ambrose, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Fairview Road, Check Fairview Road

## 5. orme-emerge (Emerging, right turn) | The end of Orme Road, right on to Lôn Glan Môr
said: "At the end of the road, turn right, please." 61 m before the stop
map: Orme Road (20) -> Lôn Glan Môr (20), goes right 97°; no road ahead; passes Lôn y Dŵr R 56 m
approach (stop, right: wait) | who: blue car, 32 m right, on Lôn Glan Môr, going right to left, 3.1 s from the car's way
  state: At the end of Orme Road, at the edge of Lôn Glan Môr.
  marking: set 1
clear (stop, right: go) | who: blue car, 25 m left, on Lôn Glan Môr, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 6. strand-emerge (Emerging, left turn) | The end of Strand Street, left on to High Street
said: "At the end of the road, turn left, please." 66 m before the stop
map: Strand Street (?) -> High Street (?), goes left -117°; no road ahead; passes Maes Isalaw L 0 m, Strand Street L 6 m
approach (stop, right: wait) | who: red car, 30 m right, on High Street, going right to left, 3.0 s from the car's way
  state: At the end of Strand Street, at the edge of High Street.
  marking: set 34, names High Street
clear (stop, right: go) | who: red car, 29 m left, on High Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names High Street

## 7. glan-pedestrian (Pedestrian stepping out) | Lon Glan Mor, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Lon Glan Mor / Beach Road (30) -> Lon Glan Mor / Beach Road (30), goes right 38°; no road ahead
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Lon Glan Mor / Beach Road, going left to right, 0.0 s from the car's way
  state: On Lon Glan Mor.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Lon Glan Mor / Beach Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (38°)

## 8. llandegai-roundabout (Roundabout, turn right (second exit)) | Ffordd Llandegai at the estate roundabout, right on to the estate road
said: "At the roundabout, take the second exit, please." 63 m before the stop
map: Ffordd Llandegai (40) -> (unnamed: unclassified) (?), goes right 40°; roundabout at 4 m; no road ahead; passes (unnamed: unclassified) L 47 m
approach (stop, right: wait) | who: black car, 24 m ahead right, on (unnamed: unclassified), going right to left, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 72
clear (stop, right: go) | who: black car, 26 m ahead, on Ffordd Llandegai, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
