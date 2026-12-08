# Worksop decision route

One "Decisions only" practice route from the Worksop test centre at Unit 4, The Point, Coach Road, Shireoaks, Worksop
S81 8BW (DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz's centre page, driveJohnson's and
Total Drive; gov.uk's centre finder could not be opened from this machine: *to recheck on the gov.uk centre finder*).
One route per centre, carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from OpenStreetMap data
and the published evidence in `content/sources/pass2/worksop-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre is one of the small units of The Point, on an unnamed service road off the south-east
side of Coach Road, about 290 m from Shireoaks Common. The service road (way 674709762) and its continuation past the
units (way 674709763) are named "Driving Test Centre" in `osm-patches.json` so the planner can use them. The route
starts outside the units facing the way out, drives to its end and turns right on to Coach Road; it comes back down
Shireoaks Common, turns right into Coach Road and left into the service road, and finishes past the units. *Map only:
no source describes how tests leave or return to Coach Road (to confirm).*

**Evidence.** One route-list publisher (drivingtesttips.biz: car routes 1 to 10, ADI routes 1 to 3 and its motorcycle
lists, with intensivelessons.co.uk carrying the car lists word for word, so counted once). Every list starts and ends at
Slack Walk in the town centre, an older site about 3.4 km south-east, so the lists are used only for the roads and
junctions further out. 0 confirmed and 67 likely roads, 0 confirmed and 12 likely junctions.

## Claylands Avenue and Sandy Lane (scene `worksop-route-1`, 9.0 km)

Right out of the service road on to Coach Road, along to Shireoaks Common, ahead at the A57 roundabout into Claylands
Avenue, pulling up and moving off on Claylands Avenue, right at its end on to Gateford Road, south through the Turner
Road lights and the Babbage Way lights, right at the Sandy Lane mini-roundabout, along Sandy Lane to Babbage Way's end,
left on to Sandy Lane west, ahead at the Shireoaks Road roundabout, Shireoaks Road through Rhodesia and under the A57 to
Shireoaks, Shireoaks Row and Shireoaks Common, right into Coach Road and left into the service road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Coach Road | A white car coming down Coach Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | A57 roundabout on Shireoaks Common, second exit, ahead into Claylands Avenue | A black car coming round from the A57 (from the south), on the right, off on the A57 north | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Pull up on Claylands Avenue, on the long straight before Stadium Close | None close | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming along Claylands Avenue from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Gateford Road, the signal crossing at the Babbage Way lights | Red; a pedestrian crossing from the car's left | Interior mirror, slow down, wait; check both ways, go on green |
| 6 | Gateford Road at the Sandy Lane mini-roundabout, right into Sandy Lane | A red car coming along Sandy Lane from the right, round on to Gateford Road south | Mirrors, signal right; look right, give way; look right again, go |
| 7 | The end of the Sandy Lane arm, left on to Sandy Lane by Babbage Way | A blue car coming down Babbage Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Shireoaks Common, right into Coach Road | A silver car coming along Shireoaks Common towards the car | Mirrors, signal right, position; wait; look into Coach Road, go |

**The mix** (rule 4), all of it: a large roundabout (2), a mini-roundabout (6), emerging right (1) and left (7),
traffic lights with a pedestrian crossing (5), a right turn across oncoming traffic (8) and the pull-up and move-off
pair (3, 4). The route also runs through the Turner Road lights, a signal crossing on Gateford Road and the Shireoaks
Road roundabout between the challenges.

**Known junctions** (rule 3): the checker counts 4 of 8: the A57 roundabout at Shireoaks Common and Claylands Avenue
(2), the Gateford Road lights at Babbage Way (5), the Gateford Road mini-roundabout at Sandy Lane (6) and the junction
where Sandy Lane's two arms meet at Babbage Way (7). The route also passes the lists' Turner Road lights and Shireoaks
Road roundabout. Not used: the A57 Gateford and Sandy Lane roundabouts on the bypass, the Raymoth Lane lights, Gateford
Road at Claylands Avenue as a challenge, and the town-centre mini-roundabouts, which a second route north by Gateford
Road and Raymoth Lane could take.

**Overlap** (rule 3): 87% of 9.0 km on likely roads (Shireoaks Road 2.48 km, Claylands Avenue 1.83, Gateford Road 1.21,
Sandy Lane 1.17, Shireoaks Common 1.13, Shireoaks Row 0.27). Not named by any source: Coach Road (0.60 km, the centre's
road) and the service road.

**Not copied.** No list starts at Coach Road; the lists' roads are joined here in an order of our own.

## Checker

`node tools/centres/check_route.mjs worksop-1`: passes (9.0 km, 87% on likely roads, 4 of 8 at known junctions,
spacing met, the whole mix).

## Choices

- **Why this route.** The A57 roundabout on Shireoaks Common is the nearest of the lists' junctions to the centre and
  leads straight into Claylands Avenue, a long straight with nothing parked for the pull-up. Gateford Road then gives
  two sets of lights, a crossing and the Sandy Lane mini-roundabout, all on the lists, and Sandy Lane and Shireoaks Road
  bring the car back west through Rhodesia and Shireoaks to Shireoaks Common, ending with a right turn across oncoming
  traffic into Coach Road.
- **The roundabout's second exit.** Going ahead (no signal on the approach) into Claylands Avenue; the A57 north is the
  first exit.
- **The crossing at the Babbage Way lights.** The crossing on the car's side of the junction (signal stop line 10-1),
  shown red with someone crossing; the whole set is held green otherwise, since the far side of the junction is mapped
  as the same set.
- **The pull-up.** Claylands Avenue has no junction on either side from Tranker Lane to Stadium Close (900 m) and no
  cars parked; the pull-up is about 500 m past Tranker Lane. The car is shifted 0.5 m to the kerb, so the cyclist passes
  wide of it.
- **Left out.** Tranker Lane (the planner cannot turn from it into Claylands Avenue: a near hairpin), the bypass
  roundabouts at Gateford and Sandy Lane, and the town centre.

## Found on the map

- **The centre's way out is unnamed** on the map (ways 674709762 and 674709763); both are named "Driving Test Centre" in
  `osm-patches.json`, the owner's decision of 21 November 2026 for unnamed centre roads.
- **The A57 roundabout's arms are dual carriageways** (the A57 north and south each mapped as a pair of one-way ways),
  so Claylands Avenue is the second exit from Shireoaks Common.
- **Gateford Road at the Babbage Way lights is three lanes wide** with the signal crossing on the car's side of the
  junction just past the stop line.
- **The Gateford Road mini-roundabout has three arms** (Gateford Road north and south, Sandy Lane west); a pelican
  crossing on Gateford Road is 40 m before it, too close to use as a separate challenge.

## Drives

`CENTRE=worksop ROUTES=worksop-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=900000`: 6 of 6
pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14,
and with Skip ahead), 31 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its
point, nothing hit, nothing off the road, no red light run, the closest scripted road user 2.5 m (the silver car
passing the car waiting to turn right into Coach Road).

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the line over the middle of Shireoaks Common waiting to turn right
into Coach Road, and the corner cut over the middle of both roads turning right from Shireoaks Road into Shireoaks Row.

## Open items

- The address on gov.uk's centre finder; where tests start and finish at The Point.
- A source naming roads from the current centre (every list found is from Slack Walk).
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
