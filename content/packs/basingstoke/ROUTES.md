# Basingstoke decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 125) from the Basingstoke test centre,
Brighton Hill Centre, Basingstoke RG22 4LR (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/basingstoke-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Brighton Way 25, Winchester Road 22, Sullivan
Road 20, Brighton Hill Roundabout and New Road 17, Grove Road 16, Hackwood Road 15, Hatch Warren Way 14). So every road
is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to
robots and were not read. fskdriving.co.uk has no page for this centre; no YouTube route video was read.

**Start and finish.** On Brighton Hill, the road beside the test centre (51.245146, -1.113039), heading north-east; the
drive ends on the same road about 35 m from there (51.244911, -1.113352).

## Sullivan Road, Hatch Warren Way and Brighton Way (scene `basingstoke-route-1`, 3.8 km)

Right out of Brighton Hill, round the length of Sullivan Road, right on to Hatch Warren Way, the third exit at the
Woods Lane Roundabout, along Brighton Way through a mini-roundabout, over the signal crossing, right at the next
mini-roundabout into Sullivan Road, and right into Brighton Hill.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Brighton Hill on to Sullivan Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Sullivan Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Emerging right: Sullivan Road on to Hatch Warren Way | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Roundabout, turn right (third exit): Hatch Warren Way at the Woods Lane Roundabout, right, the third exit, on to Brighton Way | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Pull up on Brighton Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian crossing (signals): Brighton Way | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Sullivan Road into Brighton Hill | An orange car coming along Sullivan Road | Mirrors, signal right; wait; check in, go |

**The mix**: emerging right (1, 3), a pedestrian stepping out (2), a large roundabout (4), the pull-up and move-off pair
(5, 6), a signal crossing (7) and a right turn across oncoming traffic (8). **Not here: traffic lights at a
junction, a mini-roundabout challenge and emerging left**: the area's junction lights are all on the Brighton Hill
Roundabout and Winchester Road, a signalled gyratory off this loop; the two mini-roundabouts on Brighton Way are driven
through without a challenge (each is within 300 m of one); the loop is clockwise, so its give-way ends are right turns.

**Known junctions** (4 of 8 challenges, at 3 places): Brighton Hill at Sullivan Road, by the test centre (1, 8);
Sullivan Road at Hatch Warren Way (3) and the Woods Lane Roundabout (4), where traced roads meet (*our reading*: the
source names roads, not junctions).

**Real layout.** At the Woods Lane Roundabout the car comes from Hatch Warren Way: Woods Lane is the first exit,
Cliddesden Lane the second, Brighton Way the third.

**Challenge positions** (lat, lon): 1 51.245360, -1.112710; 2 51.249173, -1.107075; 3 51.244245, -1.103317;
4 51.238570, -1.109707; 5 and 6 51.239997, -1.113405; 7 51.245583, -1.114946; 8 51.245461, -1.112701.

### Checker

`node tools/centres/check_route.mjs basingstoke-1`: 3.8 km; **96%** on likely roads as the checker counts it (Sullivan
Road 1572 m, Brighton Way 1172 m, Hatch Warren Way 781 m, and Brighton Hill 117 m, matched to the source's "Brighton
Hill Roundabout": without it, 93%); 4 of 8 at known junctions; spacing met (closest 304 m, the pull-up and move-off
pair aside); the review checks pass (gaps of 2.6 to 3.0 s where going is marked dangerous). All rules met.

### Drive

`ROUTES=basingstoke-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change, with the app's own parked cars. Each challenge practised alone comes as depicted
(`ALONE=basingstoke-1`, `decisionDrive.alone.test.ts`). **Listed.**

Fixed on the way: the Sullivan Road pedestrian, who crossed through a parked car, moved 32 m on; background traffic is
kept off Sullivan Road between its parked cars, from there to the bend, while the car goes through (in patterns 4 and
14 the car and an oncoming one met there).

**The pull-up** is on a straight of Brighton Way: no junction mouth on either side, bus stop or parked car within 70 m,
and about 0.2 m from the kerb. (First placed on Sullivan Road, 6.8 m from the mouth of Ravel Close; moved after review.)
**The waiting pauses** were each looked at in the built app on an 844 x 390 phone screen: every road user waited for is
in the picture, clear of the panel (the give way and roundabout cameras were lowered to 16 to 20 degrees, which had cut
the approaching car off the top).

No new examiner sentences: every instruction is one already recorded.
