# peebles-1: Peebles: Rosetta Road and Edinburgh Road
8 scenarios, 3.1 km. Briefing: Peebles: Rosetta Road and Edinburgh Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. kingsland-square-right (Right turn across oncoming traffic) | Rosetta Road, right into Kingsland Square
said: "Take the next road on the right, please." 49 m before the stop
map: Rosetta Road (20) -> Kingsland Square (20), goes right 93°; no road ahead; passes Kingsland Square R 31 m, Eliot's Park L -5 m
approach (stop, right: wait) | who: white car, 62 m ahead, on Rosetta Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Kingsland Square.
  marking: set 13, names Rosetta Road
clear (stop, right: go) | who: white car, 21 m behind, on Rosetta Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Kingsland Square, Check Kingsland Square

## 2. rosetta-pull-up (Pulling up on the left) | Rosetta Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Rosetta Road (20) -> Rosetta Road (20), goes ahead 1°
approach (moving, right: approach)
  state: On Rosetta Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. rosetta-move-off (Moving off) | Rosetta Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Rosetta Road (20) -> Rosetta Road (20), goes ahead -11°; passes Rose Park R 31 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Rosetta Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Rosetta Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. edinburgh-right (Emerging, right turn) | The end of March Street, right on to Edinburgh Road
said: "At the end of the road, turn right, please." 81 m before the stop
map: March Street (20) -> Edinburgh Road (20), goes right 89°; no road ahead; passes Edinburgh Road L 9 m
approach (stop, right: wait) | who: grey car, 33 m right, on Edinburgh Road, going right to left, 3.3 s from the car's way
  state: At the end of March Street, at the edge of Edinburgh Road.
  marking: set 1, names Edinburgh Road
clear (stop, right: go) | who: grey car, 23 m left, on Edinburgh Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Edinburgh Road

## 5. innerleithen-roundabout (Roundabout, turn right (second exit)) | Edinburgh Road at the roundabout, right on to Innerleithen Road
said: "At the roundabout, take the second exit, please." 101 m before the stop
map: Edinburgh Road (20) -> Innerleithen Road (20), goes right 114°; roundabout at 2 m; no road ahead; passes Innerleithen Road L 46 m, (unnamed: a72) R 6 m, The Bridges L -87 m
approach (stop, right: wait) | who: blue car, 25 m ahead right, on Innerleithen Road, going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 72
clear (stop, right: go) | who: blue car, 22 m ahead left, on (unnamed: a72), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. high-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 34 m before the stop
map: Eastgate (20) -> High Street (20), goes ahead -13°; lights at 40 m; signal crossing at 37 m; passes Northgate R 25 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. young-right (Right turn across oncoming traffic) | Old Town, right into Young Street
said: "Take the next road on the right, please." 65 m before the stop
map: Old Town (20) -> Young Street (20), goes right 87°; ahead goes on: Old Town; passes Young Street R 30 m, Old Town Vennel L 22 m
approach (stop, right: wait) | who: red car, 61 m ahead, on Old Town, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Young Street.
  marking: set 13
clear (stop, right: go) | who: red car, 21 m behind, on Old Town, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Young Street, Check Young Street

## 8. rosetta-pedestrian (Pedestrian stepping out) | Rosetta Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Rosetta Road (20) -> Rosetta Road (20), goes ahead 4°; passes Kirkland Street L 65 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Rosetta Road, going left to right, 0.0 s from the car's way
  state: On Rosetta Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Rosetta Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
