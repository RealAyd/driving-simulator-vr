# boston-1: Boston: Spalding Road, West Street and London Road
8 scenarios, 4.1 km. Briefing: Boston, Spalding Road, West Street and London Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in 

## 1. spalding-left (Emerging, left turn) | The end of Redstone Road, left on to Spalding Road
said: "At the end of the road, turn left, please." 65 m before the stop
map: Redstone Road (?) -> Spalding Road (40), goes left -77°; no road ahead
approach (stop, right: wait) | who: white car, 36 m behind right, on Spalding Road, going right to left, 3.4 s from the car's way
  state: At the end of Redstone Road, at the edge of Spalding Road.
  marking: set 34, names Spalding Road
clear (stop, right: go) | who: white car, 30 m ahead left, on Spalding Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Spalding Road

## 2. liquorpond-roundabout (Roundabout, turn left (first exit)) | Spalding Road at the Liquorpond Street roundabout, left on to Liquorpond Street
said: "At the roundabout, take the first exit, please." 204 m before the stop
map: Spalding Road (40) -> (unnamed: a52) (30), goes left -52°; roundabout at -6 m; no road ahead; passes Liquorpond Street Roundabout R 5 m
approach (stop, right: wait) | who: blue car, 26 m ahead right, on Liquorpond Street Roundabout, coming towards it, 3.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 42 m ahead left, on (unnamed: a52), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 32

## 3. queen-street-lights (Traffic lights, ahead) | Liquorpond Street, the George Street and Queen Street lights, ahead
said: "At the traffic lights, follow the road ahead, please." 25 m before the stop
map: Liquorpond Street (30) -> Queen Street (30), goes ahead 22°; lights at 30 m; signal crossing at 37 m; passes Broadfield Street L 46 m, George Street R 46 m, (unnamed: trunk-link) L 69 m
approach (moving, right: wait)
  state: Approaching the lights on Liquorpond Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. market-zebra (Zebra crossing) | Market Place, the zebra crossing
said: "Follow the road ahead, please." 30 m before the stop
map: Town Bridge then Market Place (?) -> South Street (20), goes right 69°; zebra crossing at 31 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 29 m ahead right, on Market Place, coming towards it, 0.0 s from the car's way
  state: On Market Place, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 9 m ahead, on Market Place, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes right (69°)

## 5. high-street-pull-up (Pulling up on the left) | High Street, on the straight
said: "Pull up on the left at a convenient place, please." 65 m before the stop
map: High Street (?) -> High Street (?), goes ahead 4°; passes St Ann's Lane L -54 m; near: end of London Road 28 m
approach (moving, right: approach)
  state: On High Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. high-street-move-off (Moving off) | High Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: High Street (?) -> London Road (30), goes ahead 0°; near: end of London Road 3 m
check (stop, right: wait) | who: cyclist, 16 m behind, on High Street, going the car's way, 2.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on London Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. london-road-roundabout (Roundabout, turn right (third exit)) | London Road at the A16 roundabout, right on to Spalding Road
said: "At the roundabout, take the third exit, please." 184 m before the stop
map: High Street then London Road (40) -> Spalding Road (40), goes right 139°; roundabout at -5 m; ahead goes on: London Road; passes Middlecott Close L -64 m, (unnamed: trunk) R 75 m, (unnamed: a16) L 38 m, Wyberton Low Road L -88 m, London Road R -87 m
approach (stop, right: wait) | who: black car, 28 m right, on Spalding Road, going right to left, 3.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: black car, 15 m ahead, on (unnamed: trunk), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. spalding-crossing (Pedestrian crossing) | Spalding Road, the signal crossing
said: "Follow the road ahead, please." 30 m before the stop
map: Spalding Road (40) -> Spalding Road (40), goes ahead 2°; lights at 41 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Spalding Road, going left to right, 1.5 s from the car's way
  state: On Spalding Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Spalding Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
