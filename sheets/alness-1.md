# alness-1: Alness: Novar Road and High Street
8 scenarios, 4.3 km. Briefing: Alness: Novar Road and High Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then conf

## 1. b817-roundabout (Roundabout, turn right (third exit)) | Teaninich Avenue at the roundabout, right on to B817
said: "At the roundabout, take the third exit, please." 178 m before the stop
map: Teaninich Avenue (30) -> B817 (30), goes right 99°; roundabout at 16 m; no road ahead; passes River Drive R -170 m, B817 L 23 m, Westford L 44 m
approach (stop, right: wait) | who: white car, 28 m ahead right, on B817, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 23 m ahead left, on B817, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. high-zebra (Zebra crossing) | High Street, the zebra crossing
said: "Follow the road ahead, please." 28 m before the stop
map: B817 (20) -> High Street (20), goes ahead 18°; zebra crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. high-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 33 m before the stop
map: High Street (20) -> High Street (20), goes ahead 1°; lights at 41 m; signal crossing at 38 m; passes Academy Lane R -15 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. perrins-pull-up (Pulling up on the left) | Perrins Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Perrins Road (20) -> Perrins Road (20), goes ahead 1°; near: end of Fulton Court 26 m
approach (moving, right: approach)
  state: On Perrins Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. perrins-move-off (Moving off) | Perrins Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Perrins Road (20) -> Perrins Road (20), goes ahead -5°
check (stop, right: wait) | who: cyclist, 21 m behind, on Perrins Road, going the car's way, 3.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Perrins Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. high-right (Emerging, right turn) | The end of Bank Lane, right on to High Street
said: "At the end of the road, turn right, please." 39 m before the stop
map: Bank Lane (20) -> High Street (20), goes right 86°; no road ahead
approach (stop, right: wait) | who: grey car, 34 m right, on High Street, going right to left, 3.3 s from the car's way
  state: At the end of Bank Lane, at the edge of High Street.
  marking: set 1, names High Street
clear (stop, right: go) | who: grey car, 23 m left, on High Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names High Street

## 7. novar-pedestrian (Pedestrian stepping out) | Novar Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Novar Road (20) -> Novar Road (20), goes ahead 1°; passes Garden Square L 81 m, Alness Distributor Road R 30 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Novar Road, going left to right, 0.0 s from the car's way
  state: On Novar Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Novar Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. fyrish-right (Right turn across oncoming traffic) | Teaninich Avenue, right into Fyrish Way
said: "Take the next road on the right, please." 64 m before the stop
map: Teaninich Avenue (30) -> Fyrish Way (30), goes right 89°; ahead goes on: Teaninich Avenue; passes River Drive L -45 m, Fyrish Way R 31 m
approach (stop, right: wait) | who: blue car, 63 m ahead, on Teaninich Avenue, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Fyrish Way.
  marking: set 13, names Teaninich Avenue
clear (stop, right: go) | who: blue car, 21 m behind, on Teaninich Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Fyrish Way, Check Fyrish Way
