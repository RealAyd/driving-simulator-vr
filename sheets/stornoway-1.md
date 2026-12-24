# stornoway-1: Stornoway: Matheson Road and Perceval Road
8 scenarios, 4.1 km. Briefing: Stornoway: Matheson Road and Perceval Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. beach-crossing (Pedestrian crossing) | Mol a Deas, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Mol a Deas (30) -> Mol a Deas (30), goes ahead 18°; lights at 41 m; signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Mol a Deas, going left to right, 2.3 s from the car's way
  state: On Mol a Deas, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Mol a Deas, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 2. sandwick-mini (Mini-roundabout, turn left) | Sràid Sheumais at Rathad Shanndabhaig, left on to Rathad MhicMhathain
said: "At the mini-roundabout, turn left, please." 86 m before the stop
map: Sràid Sheumais (30) -> Rathad MhicMhathain (30), goes left -73°; mini at 10 m; no road ahead; passes Rathad MhicMhathain L 10 m, Rathad a' Ghàraidh L 43 m, Rathad Shanndabhaig R 10 m
approach (stop, right: wait) | who: white car, 28 m ahead, on Rathad Shanndabhaig, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: white car, 22 m ahead left, on Rathad MhicMhathain, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. matheson-lights (Traffic lights, ahead) | Rathad MhicMhathain, the lights at Rathad Chnoc nan Gobhar
said: "Follow the road ahead, please." 20 m before the stop
map: Rathad MhicMhathain (30) -> Rathad MhicMhathain (30), goes ahead -1°; lights at 27 m; passes Rathad Chnoc nan Gobhar R 37 m, Sràid na h-Eaglaise L 37 m
approach (moving, right: wait)
  state: Approaching the lights on Rathad MhicMhathain. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. perceval-roundabout (Roundabout, turn right (third exit)) | Rathad MhicAmhlaidh at the Rathad Pheirseabhail roundabout, right on to Rathad Pheirseabhail
said: "At the roundabout, take the third exit, please." 90 m before the stop
map: Rathad MhicAmhlaidh (30) -> Rathad Pheirseabhail (30), goes right 113°; roundabout at 0 m; ahead goes on: Rathad MhicAmhlaidh; passes Cearcall Rathaid Manor R 6 m, Rathad MhicAmhlaidh L 36 m, Rathad Pheirseabhail L 55 m, Perceval Road South L 23 m
approach (stop, right: wait) | who: grey car, 26 m ahead right, on Rathad Pheirseabhail, going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 23 m ahead left, on Perceval Road South, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 5. macleod-right (Right turn across oncoming traffic) | Rathad Pheirseabhail, right into Rathad MhicLeoid
said: "Take the next road on the right, please." 111 m before the stop
map: Rathad Pheirseabhail (30) -> Rathad MhicLeoid (?), goes right 89°; ahead goes on: Rathad Pheirseabhail; passes Rathad MhicLeoid R 7 m
approach (stop, right: wait) | who: blue car, 38 m ahead, on Rathad Pheirseabhail, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Rathad MhicLeoid.
  marking: set 13
clear (stop, right: go) | who: blue car, 21 m behind, on Rathad Pheirseabhail, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 6. macaulay-left (Emerging, left turn) | The end of Slighe Phortrona, left on to Rathad MhicAmhlaidh
said: "At the end of the road, turn left, please." 91 m before the stop
map: Slighe Phortrona (?) -> Rathad MhicAmhlaidh (30), goes left -86°; lights at 40 m; signal crossing at 37 m; no road ahead; passes Rathad Queensland R -77 m
approach (stop, right: wait) | who: red car, 29 m right, on Rathad MhicAmhlaidh, going right to left, 3.1 s from the car's way
  state: At the end of Slighe Phortrona, at the edge of Rathad MhicAmhlaidh.
  marking: set 34
clear (stop, right: go) | who: red car, 29 m left, on Rathad MhicAmhlaidh, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 7. cromwell-pull-up (Pulling up on the left) | Sràid Chrombail, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Sràid Chrombail (30) -> Sràid Chrombail (30), goes ahead -4°
approach (moving, right: approach)
  state: On Sràid Chrombail.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. cromwell-move-off (Moving off) | Sràid Chrombail, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Sràid Chrombail (30) -> Sràid Chrombail (30), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Sràid Chrombail, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Sràid Chrombail, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
