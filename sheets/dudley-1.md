# dudley-1: Dudley: First Avenue and Stallings Lane
8 scenarios, 2.9 km. Briefing: Dudley, First Avenue and Stallings Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. leave-test-centre (Leaving the test centre: emerging, left turn) | The end of Second Avenue, left on to Dudley Road
said: "At the end of the road, turn left, please." 55 m before the stop
map: Second Avenue (5) -> Dudley Road (30), goes left -80°; no road ahead
approach (stop, right: wait) | who: white car, 14 m right, on Dudley Road, going right to left, 1.7 s from the car's way
  state: At the end of Second Avenue, at the edge of Dudley Road.
  marking: set 18, names Dudley Road
clear (stop, right: go) | who: white car, 47 m ahead left, on Dudley Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 19, names Dudley Road

## 2. first-avenue-left (Left turn, someone crossing the side road) | Dudley Road, left into First Avenue
said: "Take the next road on the left, please." 82 m before the stop
map: Dudley Road (30) -> First Avenue (20), goes left -64°; ahead goes on: High Street; passes First Avenue L 8 m, High Street R 8 m, (unnamed: primary-link) R 8 m, (unnamed: primary-link) L -58 m, Gibbons Industrial Estate R -58 m
approach (stop, right: wait) | who: pedestrian, 17 m ahead left, on First Avenue, coming towards it, 0.0 s from the car's way
  state: Waiting to turn left into First Avenue.
  marking: set 20, names First Avenue
clear (stop, right: go) | who: pedestrian, 18 m left, on First Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 21, names First Avenue

## 3. first-avenue-pull-up (Pulling up on the left) | First Avenue, on the straight past Dandy Bank Road
said: "Pull up on the left at a convenient place, please." 115 m before the stop
map: First Avenue (20) -> First Avenue (20), goes ahead 2°; passes Dandy Bank Road R -39 m
approach (moving, right: approach)
  state: On First Avenue at 30 mph.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? says 30 mph; the map has 20

## 4. first-avenue-move-off (Moving off) | First Avenue, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: First Avenue (20) -> First Avenue (20), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on First Avenue, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on First Avenue, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 22, names First Avenue, Select Drive
?? names "Select Drive": not a road in this scene

## 5. stallings-left (Emerging, left turn) | The end of First Avenue, left on to Stallings Lane
said: "At the end of the road, turn left, please." 48 m before the stop
map: First Avenue (20) -> Stallings Lane (30), goes left -109°; ahead goes on: (unnamed: residential); passes Stallings Lane R 10 m, (unnamed: secondary-link) L 41 m, (unnamed: secondary-link) R 10 m
approach (stop, right: wait) | who: red car, 20 m ahead right, on Stallings Lane, going right to left, 1.6 s from the car's way
  state: At the end of First Avenue, at the edge of Stallings Lane.
  marking: set 23, names Stallings Lane
clear (stop, right: go) | who: red car, 40 m left, on Stallings Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 24, names Stallings Lane, First Avenue
?? says "end of the road": a road goes on ahead ((unnamed: residential))

## 6. second-avenue-left (Left turn, someone crossing the side road) | Stallings Lane, left into Second Avenue
said: "Take the next road on the left, please." 52 m before the stop
map: Stallings Lane (30) -> Second Avenue (20), goes left -86°; ahead goes on: Stallings Lane; passes Second Avenue L 8 m, (unnamed: secondary-link) R 8 m
approach (stop, right: wait) | who: pedestrian, 12 m ahead left, on Second Avenue, going the car's way, 0.0 s from the car's way
  state: Waiting to turn left into Second Avenue.
  marking: set 25, names Second Avenue, Stallings Lane
clear (stop, right: go) | who: pedestrian, 20 m ahead left, on Second Avenue, going the car's way, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 26, names Second Avenue

## 7. second-avenue-pedestrian (Pedestrian stepping out) | Second Avenue, someone stepping out between the parked cars
said: "Follow the road ahead, please." 20 m before the stop
map: Second Avenue (20) -> Second Avenue (20), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 22 m ahead, on Second Avenue, going right to left, 2.3 s from the car's way
  state: On Second Avenue at 20 mph, cars parked along the other side.
  marking: set 27
held (stop, right: go) | who: pedestrian, 13 m ahead, on Second Avenue, going right to left, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 28

## 8. test-centre-turn (Right turn across oncoming traffic) | Second Avenue, right into its arm to the test centre
said: "Take the next road on the right, please." 62 m before the stop
map: Second Avenue (20) -> Second Avenue (?), goes right 92°; ahead goes on: Second Avenue
approach (stop, right: wait) | who: grey car, 36 m ahead, on Second Avenue, coming towards it, 2.7 s from the car's way
  state: Waiting on Second Avenue to turn right into its arm to the test centre.
  marking: set 29, names Second Avenue
clear (stop, right: go) | who: grey car, 25 m behind, on Second Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 30
