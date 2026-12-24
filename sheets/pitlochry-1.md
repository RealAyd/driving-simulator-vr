# pitlochry-1: Pitlochry: Atholl Road and West Moulin Road
8 scenarios, 3.3 km. Briefing: Pitlochry: Atholl Road and West Moulin Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. moulin-lights (Traffic lights, right turn) | Atholl Road, right at the lights on to West Moulin Road
said: "At the traffic lights, turn right, please." 61 m before the stop
map: Atholl Road (20) -> West Moulin Road (20), goes right 78°; lights at 28 m; signal crossing at 32 m; no road ahead; passes West Moulin Road R 41 m, Mill Lane R -35 m, Mill Lane R 22 m, Greenside Road L 109 m
approach (moving, right: wait)
  state: Approaching the lights on Atholl Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. moulin-pull-up (Pulling up on the left) | West Moulin Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: West Moulin Road (30) -> West Moulin Road (30), goes ahead -4°
approach (moving, right: approach)
  state: On West Moulin Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. moulin-move-off (Moving off) | West Moulin Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: West Moulin Road (30) -> West Moulin Road (30), goes ahead -12°
check (stop, right: wait) | who: cyclist, 21 m behind, on West Moulin Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on West Moulin Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. st-colm-mini (Mini-roundabout, ahead) | West Moulin Road at the St Colm Place mini-roundabout, ahead on to West Moulin Road
said: "At the mini-roundabout, follow the road ahead, please." 75 m before the stop
map: West Moulin Road (30) -> West Moulin Road (30), goes ahead 8°; mini at 13 m
approach (stop, right: wait) | who: white car, 32 m ahead, on West Moulin Road, coming towards it, no longer meets the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 11 m behind, on West Moulin Road, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
?? approach: waiting is right, but the white car never comes to the car's way

## 5. east-moulin-pedestrian (Pedestrian stepping out) | East Moulin Road, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: East Moulin Road (30) -> East Moulin Road (30), goes ahead 18°
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on East Moulin Road, going left to right, 0.0 s from the car's way
  state: On East Moulin Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on East Moulin Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. delta-pedestrian (Pedestrian stepping out) | East Moulin Road, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: East Moulin Road (30) -> East Moulin Road (30), goes ahead -12°; passes Parkcroy Crescent L 64 m
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on East Moulin Road, going left to right, 0.0 s from the car's way
  state: On East Moulin Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on East Moulin Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. atholl-right (Emerging, right turn) | The end of East Moulin Road, right on to Atholl Road
said: "At the end of the road, turn right, please." 86 m before the stop
map: East Moulin Road (30) -> Atholl Road (30), goes right 73°; no road ahead
approach (stop, right: wait) | who: grey car, 49 m right, on Atholl Road, going right to left, 2.3 s from the car's way
  state: At the end of East Moulin Road, at the edge of Atholl Road.
  marking: set 1, names Atholl Road
clear (stop, right: go) | who: grey car, 9 m ahead left, on Atholl Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Atholl Road

## 8. atholl-crossing (Pedestrian crossing) | Atholl Road, the signal crossing
said: "Follow the road ahead, please." 35 m before the stop
map: Atholl Road (20) -> Atholl Road (20), goes ahead 0°; lights at 43 m; signal crossing at 37 m; passes Elm Court R 30 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Atholl Road, going left to right, 2.3 s from the car's way
  state: On Atholl Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Atholl Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
