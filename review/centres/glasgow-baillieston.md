# Glasgow (Baillieston): review of the new route (glasgow-baillieston-2)

## glasgow-baillieston-2: Glasgow (Baillieston): Easterhouse and Westerhouse Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Parkway Court (30 mph) meets Springhill Parkway (185.4,476.7) from the north; the left turn goes east to (223.2,477.3). Mirrors, signal left. |
| 2 | leave-test-centre / line | OK | parkway-car at (205.3,479.1) is westbound, 1.4 m on its own left (the south, far lane): not in the car's way for a left turn. Look right (near lane's traffic), go; waiting is hesitation. Fair. |
| 3 | springhill-lights / approach | OK | signals-2 has a stop on springhill-parkway-193910670 at (496,407.6); Easterhouse Road is a left turn (north) there. No road on the left between instructAt (406.3,372.1) and the lights. Mirrors, signal left, slow. |
| 4 | springhill-lights / line | OK | Car stopped at (491.5,406.9) behind the cyclist waiting at (498.6,408.8). Wait at red. |
| 5 | springhill-lights / clear | OK | Green; cyclist at (500.7,384.8), 23 m up Easterhouse Road. Left mirror and look left, go, keeping back. |
| 6 | westerhouse-pull-up / approach | Minor | Westerhouse Road is 30 mph, matching `state`. But the stop (341.7,-356.1) is 13 m past the "Westerhouse Road/ Errogie Street" bus stop on the car's own side (6.7 m left of centre, on the near pavement): near a bus stop (HC 243). And the stop-at-junction message names Errogie Street, which joins on the right 78 m ahead; the junction behind is Cairnbrook Road, 71 m back. |
| 7 | westerhouse-pull-up / stopped | OK | Handbrake, neutral, cancel signal. (The car stops in its lane, as the file notes; `state` "Stopped at the side of the road" fits.) |
| 8 | westerhouse-move-off / check | OK | pass-car at (359.7,-354.5) is 18 m behind, pulling out to pass. Mirror and blind spot, wait. |
| 9 | westerhouse-move-off / clear | OK | pass-car at (318.4,-361.3) is 23 m ahead. Mirror, blind spot, go. |
| 10 | bogbain-left / approach | OK | Bogbain Road joins at (-210.8,-482.1) going south: the left turn for the car heading west. No other road on the left after instructAt (-153.7,-467.5). The red car comes east on Westerhouse Road (the one-way eastbound half) and waits to turn right into Bogbain Road, so it gives way to the car turning left. Go without stopping; flashing lights minor. |
| 11 | baldinnie-right / approach | OK | Baldinnie Road (30 mph) ends on Aberdalgie Road at (226.7,-33.5); the right turn goes south-east to (248.7,-13.1). Mirrors, signal right. |
| 12 | baldinnie-right / line | OK | aberdalgie-car at (216.1,-45) is north-west of the junction, 1.5 m on its own left (the lane the car joins), from the left. Look both ways, give way. |
| 13 | baldinnie-right / clear | OK | aberdalgie-car at (250.9,-11.1) has gone by. Look both ways, go. |
| 14 | easterhouse-right / approach | OK | Car southbound on Easterhouse Road; Springhill Parkway (one way, westbound from (506.2,411)) is the right turn. signals-2 stop on easterhouse-road-26304099 at along 8 is lights p(504.6,401.2). Mirrors, signal right. |
| 15 | easterhouse-right / centre | OK | Car waits in the junction at (505.6,406.9); oncoming-car northbound at (507.5,446.4), 40 m away. Wait (green gives no priority over oncoming traffic going ahead). |
| 16 | easterhouse-right / clear | OK | oncoming-car at (498.8,379.1) has gone north. Look into Springhill Parkway, go. |
| 17 | parkway-court-right / approach | OK | Parkway Court (185.4,476.7) is the next road on the right after instructAt (240.3,481.5) (no other road ends between). Mirrors, signal right. |
| 18 | parkway-court-right / centre | OK | Car waits in its lane at (197.7,478.8); court-pedestrian walks east to west across Parkway Court's mouth and at (185.3,468.6) is mid-mouth. Give way (HC H2). |
| 19 | parkway-court-right / clear | OK | Pedestrian at (178.8,467.6), past the west side of the mouth. Look into Parkway Court, go. |

Route vs evidence: OK. Roads and order match ROUTES.md route 2 (Parkway Court, Springhill Parkway, the Easterhouse Road lights, the Jimmy Young Bridge, Easterhouse Road, Westerhouse Road, Bogbain Road, Wardie Road, Baldinnie Road, Aberdalgie Road, back to the lights and Parkway Court); the eight challenges are its table's eight.
Counts: OK 18, Minor 1, Wrong 0
