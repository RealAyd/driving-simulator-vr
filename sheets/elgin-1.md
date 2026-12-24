# elgin-1: Elgin: Alexandra Road, Cumming Street and North Street
8 scenarios, 3.5 km. Briefing: Elgin, Alexandra Road, Cumming Street and North Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions,

## 1. haugh-mini-left (Mini-roundabout, left turn) | Boroughbriggs Road at the Haugh Road mini-roundabout, left into Haugh Road
said: "At the mini-roundabout, turn left, please." 66 m before the stop
map: Boroughbriggs Road (30) -> Haugh Road (30), goes left -101°; mini at 8 m; no road ahead; passes Haugh Road L 8 m, (unnamed: service) R 8 m
approach (stop, right: wait) | who: black car, 23 m ahead right, on Haugh Road, coming towards it, 2.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 47
clear (stop, right: go) | who: black car, 27 m left, on Haugh Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. alexandra-pull-up (Pulling up on the left) | Alexandra Road, on the straight
said: "Pull up on the left at a convenient place, please." 70 m before the stop
map: Alexandra Road (20) -> Alexandra Road (20), goes ahead -4°; near: end of Blackfriars Road 18 m, end of Blackfriars Road 18 m
approach (moving, right: approach)
  state: On Alexandra Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. alexandra-move-off (Moving off) | Alexandra Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Alexandra Road (20) -> Alexandra Road (20), goes ahead -4°; passes North Street R 27 m; near: end of Trinity Road 17 m, end of Blackfriars Road 17 m, end of North Street 28 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Alexandra Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Alexandra Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. north-street-crossing (Pedestrian crossing) | North Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: North Street (30) -> Blantyre Place (30), goes left -82°; lights at 42 m; ahead goes on: North Street; passes West Back Street L 26 m, Blantyre Place L 64 m, East Back Street R 26 m, Mitchell Crescent R 64 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on North Street, going left to right, 2.3 s from the car's way
  state: On North Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on North Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes left (-82°)

## 5. morriston-lights (Traffic lights, right turn) | Morriston Road, right at the lights on to North Street
said: "At the lights, turn right, please." 48 m before the stop
map: Morriston Road (30) -> North Street (30), goes right 102°; lights at 27 m; signal crossing at 36 m; no road ahead; passes North Street L 51 m
approach (moving, right: wait)
  state: Approaching the lights on Morriston Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 6. north-street-pedestrian (Pedestrian stepping out) | North Street, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: North Street (30) -> North Street (30), goes ahead 1°
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on North Street, going left to right, 3.8 s from the car's way
  state: On North Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on North Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. alexandra-roundabout (Roundabout, turn right) | Cumming Street at the Alexandra Road roundabout, right on to Alexandra Road
said: "At the roundabout, turn right, please." 66 m before the stop
map: Cumming Street (20) -> Alexandra Road (20), goes right 113°; roundabout at 4 m; no road ahead; passes (unnamed: a96) L 8 m
approach (stop, right: wait) | who: blue car, 23 m right, on Alexandra Road, going right to left, 2.8 s from the car's way
  state: At the give way line of the Alexandra Road roundabout.
  marking: set 85, names Alexandra Road
clear (stop, right: go) | who: blue car, 31 m ahead left, on (unnamed: a96), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 86, names Alexandra Road

## 8. haugh-mini-right (Mini-roundabout, right turn) | Haugh Road at the Boroughbriggs Road mini-roundabout, right into Boroughbriggs Road
said: "At the mini-roundabout, turn right, please." 66 m before the stop
map: Haugh Road (30) -> Boroughbriggs Road (30), goes right 88°; mini at 5 m; no road ahead; passes Boroughbriggs Road R 5 m, (unnamed: service) R 5 m
approach (stop, right: wait) | who: white car, 32 m right, on Boroughbriggs Road, going right to left, 4.1 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 73
clear (stop, right: go) | who: white car, 20 m ahead left, on Haugh Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
