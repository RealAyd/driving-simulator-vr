# llanelli-1: Llanelli: Corporation Avenue and Pembrey Road
8 scenarios, 5.1 km. Briefing: Llanelli: Corporation Avenue and Pembrey Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order

## 1. toft-emerge (Emerging, left turn) | The end of Toft Place, left on to Corporation Avenue
said: "At the end of the road, turn left, please." 41 m before the stop
map: Toft Place (?) -> Corporation Avenue (20), goes left -70°; no road ahead; passes Lliedi Crescent L 26 m
approach (stop, right: wait) | who: white car, 28 m right, on Corporation Avenue, going right to left, 3.1 s from the car's way
  state: At the end of Toft Place, at the edge of Corporation Avenue.
  marking: set 34, names Corporation Avenue
clear (stop, right: go) | who: white car, 31 m left, on Corporation Avenue, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Corporation Avenue

## 2. goffa-mini (Mini-roundabout, turn left) | Heol Nant y Felin at the Heol Goffa mini-roundabout, left on to Heol Goffa
said: "At the mini-roundabout, turn left, please." 65 m before the stop
map: Heol Nant Y Felin (20) -> Heol Goffa (20), goes left -126°; mini at 8 m; no road ahead; passes Heol Goffa R 8 m
approach (stop, right: wait) | who: grey car, 20 m ahead right, on Heol Goffa, going right to left, 2.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: grey car, 25 m left, on Heol Goffa, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. corporation-pull-up (Pulling up on the left) | Corporation Avenue, on the straight
said: "Pull up on the left at a convenient place, please." 42 m before the stop
map: Corporation Avenue (20) -> Corporation Avenue (20), goes ahead 4°
approach (moving, right: approach)
  state: On Corporation Avenue.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. corporation-move-off (Moving off) | Corporation Avenue, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Corporation Avenue (20) -> Corporation Avenue (20), goes ahead 3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Corporation Avenue, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Corporation Avenue, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. toft-right (Right turn across oncoming traffic) | Corporation Avenue, right into Toft Place
said: "Take the second road on the right, please." 69 m before the stop
map: Corporation Avenue (20) -> Toft Place (?), goes right 70°; ahead goes on: Corporation Avenue; passes Lliedi Crescent R 8 m, Toft Place R 30 m
approach (stop, right: wait) | who: blue car, 62 m ahead, on Corporation Avenue, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Toft Place.
  marking: set 13, names Corporation Avenue
clear (stop, right: go) | who: blue car, 21 m behind, on Corporation Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Toft Place, Check Toft Place

## 6. hall-lights (Traffic lights, right turn) | Gelli Onn, right at the lights on to Hall Street
said: "At the lights, turn right, please." 26 m before the stop
map: Gelli Onn (20) -> Hall Street (20), goes right 58°; lights at 28 m; no road ahead; passes Hall Street L 56 m, A484 R 30 m
approach (moving, right: wait)
  state: Approaching the lights on Gelli Onn. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 26 m before the stop

## 7. pembrey-crossing (Pedestrian crossing) | Pembrey Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Pembrey Road (20) -> Pembrey Road (20), goes ahead -1°; lights at 40 m; signal crossing at 37 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Pembrey Road, going left to right, 2.3 s from the car's way
  state: On Pembrey Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Pembrey Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. thomas-lights (Traffic lights, left turn) | Gelli Onn, left at the lights on to Thomas Street
said: "At the lights, turn left, please." 28 m before the stop
map: Gelli Onn (20) -> Thomas Street (20), goes left -75°; lights at 27 m; signal crossing at 34 m; no road ahead; passes Thomas Street R 54 m, (unnamed: a484) R 16 m
approach (moving, right: wait)
  state: Approaching the lights on Gelli Onn. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 28 m before the stop
