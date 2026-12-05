# Derby (Alvaston) decision route

One "Decisions only" practice route from the Derby (Alvaston) test centre, Off Belmore Way, Alvaston, Derby DE21 7AY
(gov.uk's centre finder, searched for DE21 7AY on 5 December 2026: open, for car, ADI part 2 and ADI part 3 tests). One
route per centre, carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from OpenStreetMap data and
the published evidence in `content/sources/pass2/derby-alvaston-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** OpenStreetMap has a DVSA office area named "Driving Test Centre" (way 1305593902) beside the
building with the DE21 7AY address (way 425418156), in a yard west of Belmore Way, 20 m from the position we were
given. The map joins that yard to public roads only by private service roads from Quintin Road, on its west side.
gov.uk says "Off Belmore Way", so the way in is taken to be the gated, unrestricted service road off Belmore Way (way
609498722, with way 609498725 behind it), which passes 50 m east of the yard; both were added to the scene by their
ids and keep no name. The route starts on that service road, facing Belmore Way, and turns right on to it (Belmore Way
is a dead end to the left). *To confirm on the ground: which gate tests leave and return by.* The route comes back
along Belmore Way and finishes on it about 280 m short of the way in: the route planner always runs a route on 80 m
past its last junction, the last junction is the Raynesway Park roundabout, and Belmore Way has no other junction
before the way in (going on past the way in would pass the start again).

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz,
routes 1 to 14; intensivelessons.co.uk has the same text under the Alvaston name, counted once) and one weaker lessons
page. The lists start and end at an older Derby centre on Sinfin Lane, about 4 km south-west. By the rules they are not
used for how the route leaves and returns, only for roads further out; the way out (the service road, Belmore Way and
the Raynesway Park roundabout) is the only one the map allows anyway. Near the Belmore Way site the lists name
Raynesway and its roundabouts, Shardlow Road, Harvey Road, Boulton Lane, Brackens Lane, Crayford Road and Holbrook
Road. Nothing first-hand was found (searches returned nothing usable from this machine).

## Shardlow Road and Boulton Lane (scene `derby-alvaston-route-1`, 4.5 km)

Out of the test centre right on to Belmore Way, the second exit at the Raynesway Park roundabout on to Raynesway,
ahead through the lights at Raynesway Island, along Shardlow Road and round Blue Peter Island, right from Shardlow
Road into Nunsfield Drive, left out of it on to Boulton Lane, left at the Brackens Lane mini-roundabout into Crayford
Road, left into Holbrook Road, pulling up and moving off past Tonbridge Drive, then left into Field Lane, left at its
end on to Shardlow Road, over the signal crossing at Blue Peter Island, and back by Raynesway Island, Raynesway and the
Raynesway Park roundabout to Belmore Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Belmore Way | An orange car coming along Belmore Way from the right | Look right, signal right, give way; look right and left, go |
| 2 | Raynesway Park roundabout from Belmore Way, second exit on to Raynesway (ahead) | A black car coming round from Raynesway, from the right, on its way north | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Shardlow Road, right into Nunsfield Drive | A grey car coming along Shardlow Road towards the car | Mirrors, signal right, position; wait in the road; look into Nunsfield Drive, go |
| 4 | Nunsfield Drive, left on to Boulton Lane | A blue car coming down Boulton Lane from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Brackens Lane mini-roundabout from Boulton Lane, left into Crayford Road | A green car coming along Brackens Lane from the right, ahead into Crayford Road | Mirrors, signal left; look right, give way; look right again, go |
| 6 | Pull up on Holbrook Road, past Tonbridge Drive | The side road behind; the narrow stretch ahead | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | A cyclist coming along Holbrook Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 8 | Shardlow Road, the signal crossing at Blue Peter Island | Red; a pedestrian crossing from the island between the carriageways into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |

**The mix** (rule 4): traffic lights and a pedestrian crossing (8, one challenge: the crossing is signal controlled), a
large roundabout (2), a mini-roundabout (5), emerging left (4) and right (1), a right turn across oncoming traffic (3)
and the pull-up and move-off pair (6, 7). All nine kinds are on the route. Also driven, not challenges: the lights on
the Raynesway Park roundabout (27 m after the give way line from Belmore Way) and at Raynesway Island, both ways, and
Blue Peter Island on the way out.

**Known junctions** (rule 3): the checker counts **2 of 8** (the rule asks for 3): the Raynesway Park roundabout (2)
and Blue Peter Island (8; the crossing is 53 m from the middle of the roundabout, on its Shardlow Road arm). The reason,
as the rule allows: the evidence is about the old Sinfin Lane site and names only five junctions, one of them out of
reach (the Harvey Road / Coleman Street lights, 1.2 km west of the route). The route goes through the other four. The
two without a challenge:

- **Raynesway Island** (Raynesway / London Road) is a signal controlled roundabout 440 m after challenge 2; the car is
  taken through its lights by the engine, both ways. A lights challenge there would be a ninth, or would push out the
  crossing, which carries both lights and crossing in one.
- **The Crayford Road / Holbrook Road junction** is where the car turns left into Holbrook Road, 230 m after the
  mini-roundabout's instruction (under the 300 m spacing rule), and a left turn into a side road is not one of the
  kinds the mix needs. The pull-up could be counted there by nearness if it were moved 85 m back (its instruction
  within 60 m of the junction), but that would put it between the mouths of two side roads; it stays on the clear
  stretch past Tonbridge Drive.

**Overlap** (rule 3): 65% of 4.5 km on likely roads (Shardlow Road 0.77 km, Boulton Lane 0.73, Raynesway 0.68,
Holbrook Road 0.50, Crayford Road 0.23). Not named: Belmore Way (0.54 km, the centre's own road), Field Lane (0.46),
Nunsfield Drive (0.31) and the roundabouts' rings.

## Checker

`node tools/centres/check_route.mjs derby-alvaston-1`: 4.5 km, 65% on likely roads, spacing met, all nine kinds on
the route; one rule not met, 2 of 8 at known junctions (at least 3), explained above.

## Choices

- **Why this route.** The way out is fixed by the map: Belmore Way is a dead end one way and reaches only the Raynesway
  Park roundabout the other. From there Raynesway south and Shardlow Road are the lists' nearest roads; Boulton Lane,
  the Brackens Lane mini-roundabout, Crayford Road and Holbrook Road are all named, and make a loop through Boulton
  and Alvaston that comes back to Shardlow Road without repeating a road except Raynesway and Belmore Way.
- **The loop goes round by Shardlow Road first.** Boulton Lane's north end lets traffic out only to the left, on to
  Harvey Road westbound, so the loop cannot come back that way.
- **The right turn is into Nunsfield Drive.** A first plan turned right into Field Lane and came back by Courtland
  Drive; a signal crossing's stop line sits right at the mouth of Field Lane, where the car would wait to turn. Nunsfield
  Drive is a plain crossroads (Elvaston Lane opposite) 120 m after Blue Peter Island.
- **The pull-up.** Holbrook Road has no cars parked at its kerbs in the scene; the pull-up is on the straight just past
  Tonbridge Drive, 70 m before the road narrows to a single lane. The cyclist passes 2.7 m from the car's middle.
- **Left out.** London Road (A6) into the city and the Alvaston Bypass (A6, dual carriageway, 70 mph), Harvey Road west
  to the Coleman Street lights, and the Bembridge Drive and Bracknell Drive estate, which a second route could take.

## Found on the map

- **The centre's way in**: see Start and finish. The gate on the service road is in the map as a node; nothing is
  drawn across the road in the scene.
- **Shardlow Road's last 15 m into Blue Peter Island** (north-west bound, way 457945707) is mapped with 4 lanes; drawn
  12 m wide about its centreline, the outer lanes lay on the central island between the two carriageways, and the car's
  line into the roundabout ran over it. Fixed in `osm-patches.json`: 2 lanes, as the stretch before it.
- **The Raynesway Park roundabout has traffic lights on the ring** but none on Belmore Way's entry: the car gives way
  at the line (challenge 2), then meets a ring signal 27 m on.
- **Holbrook Road is a single 3.2 m lane** for 70 m east of the pull-up (way 466201615). Background traffic is kept
  out of it until the car is through (`quietUntil` on the move-off).
- **Belmore Way's way out of the Raynesway Park roundabout** is a separate, single 3.5 m lane, with a street name sign
  on the nose beside it.

## Drives

`ROUTES=derby-alvaston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the
way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead), 11
minutes on a shared machine, 5 December 2026, on the engine as merged at commit 0ba9fb2. Without traffic: a pass with
no faults, every pause as depicted, each road user within 2 m of its point, nothing hit, nothing off the road, no red
light run; the closest scripted road user is the grey car at the right turn, 2.64 m from the car's middle (the cyclist
2.7 m). With traffic: nothing in a quiet area when a scene stops, no road user touched; the closest background
traffic 1.04 m (pattern 4, a bus going the other way on Crayford Road), 0.58 m (pattern 14, a car waiting at the end of
Nunsfield Drive as the car passes on the way back) and 1.02 m (Skip ahead, 4 skips); the longest stand 12.8 s, waiting
to turn right into Nunsfield Drive.

The first test run passed 5 of 6: pattern 14 failed at the mini-roundabout (a background car in it when the scene
stopped). Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the side roads along Boulton Lane and the mouth of Holbrook
Road are kept quiet; the wait for the right turn moved back; and the line moved a little at four places to keep clear
of signs and a parked car.

The driven line's side clearance to fixed things (no traffic): 0.75 m or more to every sign and lamp post (the
closest: the chevron sign on the Raynesway Park roundabout's island by the Raynesway entry, and the street name sign at
Belmore Way's way out), 0.6 m or more to the cars parked on Belmore Way.

## Open items

- Which gate tests leave and return by (the service road off Belmore Way is the map's best fit for "Off Belmore Way").
- The route ends on Belmore Way about 280 m short of the way in (see Start and finish).
- A first-hand source (instructor video, learner account) for the Alvaston site: the lists are about the old one.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked (camera angles are first choices); then staging and the owner's
  drive.
