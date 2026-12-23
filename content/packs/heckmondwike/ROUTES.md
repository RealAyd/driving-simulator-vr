# Heckmondwike decision route

**Evidence weak: 52% of the length is on traced roads (under 60%), from one source with 9 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 121) from the Heckmondwike test centre,
Tower Buildings, High Street, Heckmondwike WF16 0AS (gov.uk's Find a driving test centre, read 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/heckmondwike-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (High Street 9, Huddersfield Road 6, Market
Place, Wakefield Road and Westgate 5, Bradford Road, Halifax Road and Heckmondwike Road 4). So every road is *likely*,
none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were
not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On High Street outside Tower Buildings (53.707527, -1.671610), heading east; the drive ends on
High Street about 45 m east of there (53.707808, -1.670961), where the planner's last leg stops. The map has a service
way behind Tower Buildings off Church Lane: whether test cars use it is not confirmed, so the route keeps to the kerb
on High Street.

## High Street and Westgate (scene `heckmondwike-route-1`, 3.2 km)

East along High Street, right into Cawley Lane, right along Birkhead Street, Powell Street and North Street to Church
Street and Church Lane, left on to High Street, west past the test centre and through the Market Place lights, along
Westgate and Wakefield Road, left into Wormald Street, left along Union Street, through the mini-roundabout and up the
one-way end of Union Street to the Westgate lights, right along Westgate and Market Place, and back along High Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: High Street into Cawley Lane | A white car coming along High Street | Mirrors, signal right; wait; check in, go |
| 2 | Pedestrian stepping out: Birkhead Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Emerging left: Church Lane on to High Street | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Pedestrian crossing (signals): Westgate | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 5 | Pull up on Wormald Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Mini-roundabout, ahead: Union Street at the mini-roundabout by the health centre, ahead | A black car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Traffic lights, ahead: Market Place, the lights at High Street | The lights at red, then green | Interior mirror, slow down and stop; look right and left, go on green |

**The mix**: a right turn across oncoming traffic (1), a pedestrian stepping out (2), emerging left (3), a signal
crossing (4), the pull-up and move-off pair (5, 6), a mini-roundabout (7) and traffic lights (8). **Not here: a large
roundabout and emerging right**: the scene has no roundabout bigger than a mini, and every give-way end on the loop is
a left turn (the right turns out are at lights or one-way).

**Known junctions** (3 of 8): Cawley Lane at High Street (1) and Church Lane at High Street (3), both on High Street,
which every trace uses, and the Market Place lights (8), where High Street, Market Place and Westgate meet (*our
reading*: the source names roads, not junctions).

**Roads driven twice.** High Street between the test centre and Cawley Lane, and High Street, Market Place and
Westgate between the test centre and Union Street, are driven out and back (opposite ways): the traced roads are one
corridor, so a loop keeps half its length on them only by coming back along it.

**Challenge positions** (lat, lon): 1 53.708897, -1.665691; 2 53.707261, -1.666916; 3 53.707746, -1.670829;
4 53.708441, -1.679264; 5 and 6 53.706925, -1.683011; 7 53.706924, -1.678461; 8 53.707201, -1.674563.

### Checker

`node tools/centres/check_route.mjs heckmondwike-1`: 3.2 km; **52%** on likely roads (High Street 894 m, Westgate
498 m, Market Place 230 m); 3 of 8 at known junctions; spacing met (closest 301 m, the pull-up and move-off pair
aside); the review checks pass (gaps of 2.6 to 2.8 s where going is marked dangerous). All rules met.

### Drive

`ROUTES=heckmondwike-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**
(the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead),
run after the last change. **Listed.**

Fixed on the way (in the route): the pull-up moved 100 m down Wormald Street, clear of cars parked on the far kerb
(the cyclist's way round the stopped car passed too close to one, and traffic pattern 4 stood behind it); a quiet
circle where Regent Street joins Union Street, kept until the car is past it (pattern 14 had the car and a car coming
out of Regent Street stand facing each other just past the mini-roundabout).

No new examiner sentences: every instruction is one already recorded.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: background traffic is kept off the Wormald Street and Union Street junction after the move-off (the car stood 56 s behind it).
