# winchester-1: Winchester route 1
8 scenarios, 4.2 km. Briefing: Winchester route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are 

## 1. centre-right (Emerging, right turn) | Leaving the test centre: the end of the test centre, right on to Christchurch Road
said: "At the end of the road, turn right, please." 47 m before the stop
map: Driving Test Centre (?) -> Christchurch Road (30), goes right 97°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on Christchurch Road, going right to left, 0.0 s from the car's way
  state: At the end of the test centre, at the edge of Christchurch Road.
  marking: set 1, names Christchurch Road
clear (stop, right: go) | who: white car, 24 m left, on Christchurch Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Christchurch Road

## 2. christchurch-pedestrian (Pedestrian stepping out) | Christchurch Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Christchurch Road (30) -> Christchurch Road (30), goes ahead 2°; passes Lansdowne Avenue L -7 m, Christchurch Gardens L 73 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Christchurch Road, going left to right, 0.0 s from the car's way
  state: On Christchurch Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Christchurch Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. st-cross-lights (Traffic lights, left turn) | Lower Stanmore Lane, left at the lights on to St Cross Road
said: "At the lights, turn left, please." 20 m before the stop
map: Lower Stanmore Lane (30) -> St Cross Road (30), goes left -77°; lights at 27 m; no road ahead; passes St Cross Road L 39 m
approach (moving, right: wait)
  state: Approaching the lights on Lower Stanmore Lane. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 20 m before the stop

## 4. st-cross-zebra (Zebra crossing) | St Cross Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: St Cross Road (30) -> St Cross Road (30), goes ahead 18°; passes Canon Street R 35 m, Friary Gardens R -22 m, Dummer Mews R -17 m, Saint James' Lane L 30 m, Saint James Mews L 63 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on St Cross Road, going left to right, 2.3 s from the car's way
  state: On St Cross Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on St Cross Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 5. romsey-mini (Mini-roundabout, turn left) | High Street at the Romsey Road mini-roundabout, left on to Romsey Road
said: "At the mini-roundabout, turn left, please." 55 m before the stop
map: High Street (20) -> Romsey Road (20), goes left -36°; mini at 8 m; no road ahead; passes Upper High Street R 8 m, Tower Street R -39 m, Romsey Road R 8 m, Sussex Street R 8 m
approach (stop, right: wait) | who: grey car, 24 m ahead right, on Sussex Street, going right to left, 2.4 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: grey car, 30 m ahead, on Romsey Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. romsey-pull-up (Pulling up on the left) | Romsey Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Romsey Road (30) -> Romsey Road (30), goes ahead 2°; passes West End Terrace R -32 m
approach (moving, right: approach)
  state: On Romsey Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. romsey-move-off (Moving off) | Romsey Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Romsey Road (30) -> Romsey Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Romsey Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Romsey Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. college-pedestrian (Pedestrian stepping out) | Christchurch Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Christchurch Road (30) -> Christchurch Road (30), goes ahead 18°
approach (moving, right: wait) | who: pedestrian, 37 m ahead right, on Christchurch Road, coming towards it, 0.0 s from the car's way
  state: On Christchurch Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Christchurch Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
