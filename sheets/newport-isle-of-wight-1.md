# newport-isle-of-wight-1: Newport (Isle of Wight) route 1
8 scenarios, 3.2 km. Briefing: Newport (Isle of Wight) route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm

## 1. dodnor-left (Emerging, left turn) | The end of Monks Brook, left on to Dodnor Lane
said: "At the end of the road, turn left, please." 65 m before the stop
map: Monks Brook (?) -> Dodnor Lane (30), goes left -75°; no road ahead; passes Dodnor Lane R 7 m
approach (stop, right: wait) | who: white car, 28 m right, on Dodnor Lane, going right to left, 3.0 s from the car's way
  state: At the end of Monks Brook, at the edge of Dodnor Lane.
  marking: set 34, names Dodnor Lane
clear (stop, right: go) | who: white car, 33 m ahead left, on Dodnor Lane, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Dodnor Lane

## 2. medina-lights (Traffic lights, left turn) | Parkhurst Road, left at the lights on to Medina Way
said: "At the lights, turn left, please." 30 m before the stop
map: (unnamed: unclassified) then Parkhurst Road (30) -> Medina Way (70), goes left -108°; lights at 27 m; ahead goes on: Parkhurst Road; passes Medina Way L 45 m, (unnamed: unclassified) R -14 m, (unnamed: primary-link) R 45 m, (unnamed: a3020) R 45 m, (unnamed: unclassified) L 21 m
approach (moving, right: wait)
  state: Approaching the lights on Parkhurst Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 3. river-mini (Mini-roundabout, turn right) | the slip road at the River Way mini-roundabout, right on to River Way
said: "At the mini-roundabout, turn right, please." 59 m before the stop
map: Medina Way then (unnamed: primary-link) (30) -> River Way (30), goes right 83°; mini at 8 m; no road ahead
approach (stop, right: wait) | who: grey car, 23 m right, on River Way, going right to left, 0.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: grey car, 25 m ahead left, on River Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. river-pull-up (Pulling up on the left) | River Way, on the straight
said: "Pull up on the left at a convenient place, please." 20 m before the stop
map: River Way (30) -> River Way (30), goes ahead 12°
approach (moving, right: approach)
  state: On River Way.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 20 m before the stop

## 5. river-move-off (Moving off) | River Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: River Way (30) -> River Way (30), goes ahead 14°
check (stop, right: wait) | who: cyclist, 21 m behind, on River Way, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on River Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. manners-pedestrian (Pedestrian stepping out) | Manners View, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Manners View (30) -> Daish Way (30), goes ahead -1°; passes Daish Way L 189 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Manners View, going left to right, 0.0 s from the car's way
  state: On Manners View.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Manners View, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. daish-mini (Mini-roundabout, turn right) | Daish Way at the Dodnor Lane mini-roundabout, right on to Dodnor Lane
said: "At the mini-roundabout, turn right, please." 54 m before the stop
map: Daish Way (30) -> Dodnor Lane (30), goes right 120°; mini at 8 m; no road ahead
approach (stop, right: wait) | who: blue car, 22 m right, on Dodnor Lane, going right to left, 2.5 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 25 m left, on Dodnor Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. monks-turn (Right turn across oncoming traffic) | Dodnor Lane, right into Monks Brook
said: "Take the next road on the right, please." 43 m before the stop
map: Dodnor Lane (30) -> Monks Brook (?), goes right 81°; no road ahead; passes Monks Brook R 10 m
approach (stop, right: wait) | who: red car, 41 m ahead, on Dodnor Lane, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Monks Brook.
  marking: set 13, names Dodnor Lane
clear (stop, right: go) | who: red car, 22 m behind, on Dodnor Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
