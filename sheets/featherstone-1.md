# featherstone-1: Featherstone: Cat and Kittens Lane and Legs Lane
8 scenarios, 4.8 km. Briefing: Featherstone, Cat and Kittens Lane and Legs Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in or

## 1. kittens-pull-up (Pulling up on the left) | Cat and Kittens Lane, on the straight
said: "Pull up on the left at a convenient place, please." 95 m before the stop
map: Cat and Kittens Lane (60) -> Cat and Kittens Lane (60), goes ahead 0°
approach (moving, right: approach)
  state: On Cat and Kittens Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? names "Kittens Lane": not a road in this scene

## 2. kittens-move-off (Moving off) | Cat and Kittens Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Cat and Kittens Lane (60) -> Cat and Kittens Lane (60), goes ahead 0°
check (stop, right: wait) | who: cyclist, 23 m behind, on Cat and Kittens Lane, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 37 m ahead, on Cat and Kittens Lane, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Kittens Lane": not a road in this scene
?? names "Select Drive": not a road in this scene

## 3. legs-roundabout (Roundabout, turn right (second exit)) | Northycote Lane at the Legs Lane roundabout, right on to Legs Lane
said: "At the roundabout, take the second exit, please." 57 m before the stop
map: Northycote Lane (?) -> Legs Lane (30), goes right 102°; roundabout at 15 m; no road ahead; passes Legs Lane L 33 m, (unnamed: tertiary) R 19 m
approach (stop, right: wait) | who: white car, 25 m ahead right, on Legs Lane, going right to left, 1.9 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 72
clear (stop, right: go) | who: white car, 49 m ahead, on Legs Lane, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. legs-pedestrian (Pedestrian stepping out) | Legs Lane, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Legs Lane (30) -> Legs Lane (30), goes ahead 10°; passes Egerton Road L -7 m
approach (moving, right: wait) | who: pedestrian, 52 m ahead, on Legs Lane, going left to right, 4.6 s from the car's way
  state: On Legs Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 24 m ahead, on Legs Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. farmbrook-right (Right turn across oncoming traffic) | Cottage Lane, right into Farmbrook Avenue
said: "Take the next road on the right, please." 70 m before the stop
map: Cottage Lane (30) -> Farmbrook Avenue (20), goes right 83°; ahead goes on: Cottage Lane; passes Farmbrook Avenue R 8 m
approach (stop, right: wait) | who: red car, 35 m ahead, on Cottage Lane, coming towards it, 2.8 s from the car's way
  state: Waiting on Cottage Lane to turn right into Farmbrook Avenue.
  marking: set 13, names Cottage Lane
clear (stop, right: go) | who: red car, 31 m behind, on Cottage Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Farmbrook Avenue, Check Farmbrook Avenue

## 6. mill-green-right (Right turn across oncoming traffic) | Milldale Road, right into Mill Green
said: "Take the next road on the right, please." 68 m before the stop
map: Holme Mill then Milldale Road (20) -> Mill Green (20), goes right 89°; ahead goes on: Milldale Road; passes Mill Green R 8 m
approach (stop, right: wait) | who: black car, 35 m ahead, on Milldale Road, coming towards it, 3.1 s from the car's way
  state: Waiting on Milldale Road to turn right into Mill Green.
  marking: set 13, names Milldale Road
clear (stop, right: go) | who: black car, 24 m behind, on Milldale Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 7. springfield-right (Emerging, right turn) | The end of Fontwell Road, right on to Springfield Lane
said: "At the end of the road, turn right, please." 67 m before the stop
map: Redcar Road then Fontwell Road (20) -> Springfield Lane (30), goes right 68°; no road ahead; passes Aintree Road R 51 m, Lingfield Avenue L 60 m
approach (stop, right: wait) | who: blue car, 39 m right, on Springfield Lane, going right to left, 3.7 s from the car's way
  state: At the end of Fontwell Road, at the edge of Springfield Lane.
  marking: set 1, names Springfield Lane
clear (stop, right: go) | who: blue car, 36 m left, on Springfield Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Springfield Lane

## 8. kittens-left (Emerging, left turn) | The end of Greenfield Lane, left on to Cat and Kittens Lane
said: "At the end of the road, turn left, please." 61 m before the stop
map: Greenfield Lane (30) -> Cat and Kittens Lane (30), goes left -122°; no road ahead; passes Northycote Lane R 10 m, Cat and Kittens Lane L 10 m
approach (stop, right: wait) | who: silver car, 28 m ahead right, on Northycote Lane, going right to left, 2.4 s from the car's way
  state: At the end of Greenfield Lane, at the edge of Cat and Kittens Lane.
  marking: set 34, names Kittens Lane
clear (stop, right: go) | who: silver car, 40 m left, on Cat and Kittens Lane, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Kittens Lane
?? names "Kittens Lane": not a road in this scene
