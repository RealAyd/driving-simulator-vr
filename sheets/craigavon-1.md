# craigavon-1: Craigavon: Carn Road and Charlestown Road
8 scenarios, 2.8 km. Briefing: Craigavon: Carn Road and Charlestown Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. divinity-right (Emerging, right turn) | The end of Divinity Drive, right on to Carn Road
said: "At the end of the road, turn right, please." 97 m before the stop
map: Divinity Drive (30) -> Carn Road (40), goes right 81°; no road ahead
approach (stop, right: wait) | who: white car, 35 m right, on Carn Road, going right to left, 3.3 s from the car's way
  state: At the end of Divinity Drive, at the edge of Carn Road.
  marking: set 1, names Carn Road
clear (stop, right: go) | who: white car, 21 m left, on Carn Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Carn Road

## 2. charlestown-pedestrian (Pedestrian stepping out) | Charlestown Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Charlestown Road (60) -> Charlestown Road (60), goes left -82°; no road ahead
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Charlestown Road, going left to right, 0.0 s from the car's way
  state: On Charlestown Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Charlestown Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-82°)

## 3. charlestown-pedestrian-two (Pedestrian stepping out) | Charlestown Road, someone stepping out
said: "Follow the road ahead, please." 16 m before the stop
map: Charlestown Road (40) -> Charlestown Road (40), goes ahead 28°; passes Elizabeth Terrace R 15 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Charlestown Road, going left to right, 0.0 s from the car's way
  state: On Charlestown Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Charlestown Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. charlestown-pedestrian-three (Pedestrian stepping out) | Charlestown Road, someone stepping out
said: "Follow the road ahead, please." 13 m before the stop
map: Charlestown Road (40) -> Charlestown Road (40), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Charlestown Road, going left to right, 0.0 s from the car's way
  state: On Charlestown Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Charlestown Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. carn-roundabout (Roundabout, turn right (fourth exit)) | Carn Road at the Carn Roundabout, right on to Carn Road
said: "At the roundabout, take the fourth exit, please." 69 m before the stop
map: Carn Road (60) -> Carn Road (60), goes left -141°; roundabout at 9 m; no road ahead; passes (unnamed: b2) L 176 m, Craigavon Spur L 85 m
approach (stop, right: wait) | who: grey car, 24 m right, on Carn Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: grey car, 23 m ahead, on Carn Roundabout, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. carn-pull-up (Pulling up on the left) | Carn Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Carn Road (40) -> Carn Road (40), goes ahead 8°; passes Carn Court Road L 5 m; near: end of Carn Court Road 6 m
approach (moving, right: approach)
  state: On Carn Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. carn-move-off (Moving off) | Carn Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Carn Road (40) -> Carn Road (40), goes ahead 3°; passes Annagh Drive R 30 m; near: end of Carn Court Road 20 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Carn Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Carn Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. divinity-turn (Right turn across oncoming traffic) | Carn Road, right into Divinity Drive
said: "Take the next road on the right, please." 61 m before the stop
map: Carn Road (40) -> Divinity Drive (30), goes right 95°; ahead goes on: Carn Road; passes Divinity Drive R 18 m
approach (stop, right: wait) | who: blue car, 48 m ahead, on Carn Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Divinity Drive.
  marking: set 13, names Carn Road
clear (stop, right: go) | who: blue car, 21 m behind, on Carn Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Divinity Drive, Check Divinity Drive
