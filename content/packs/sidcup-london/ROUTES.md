# Sidcup decision route

One "Decisions only" practice route from the Sidcup (London) test centre at 2 Crayside, Five Arches Business Estate,
Maidstone Road, Sidcup DA14 5AG (DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz's centre
page; gov.uk's centre finder refused this machine: *to recheck on the gov.uk centre finder*). One route per centre,
carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/sidcup-london-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The postcode's point is the position we were given, and OpenStreetMap has a building tagged DA14
5AG (way 535431725) about 50 m from it on the estate. The estate's roads are unnamed service ways: the estate road (way
7954471), a one-way way out to Maidstone Road (way 189950831) and a one-way way in beside it (way 37248795). All three
are named "Driving Test Centre" in `osm-patches.json` and added to the scene by their ids. The route starts on the
estate road, facing the way out, and turns left on to Maidstone Road. It comes back along Foots Cray High Street and
Maidstone Road, turns left into the way in and finishes on the estate road about 85 m short of the start: the route
planner always runs a route on 80 m past its last junction. *To confirm: which unit the centre is in, and where tests
start and finish.*

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz,
routes 1 to 13). Its lists start and end at an older centre by St Johns Road in the middle of Sidcup, about 1.4 km
north-west, so by the rules they count for roads further out only, never for how a route leaves and returns. The roads
round the new site were "further out" then and are on the lists. Nothing first-hand names a road (one learner's account
describes the kinds of road only; the searches returned nothing from this machine).

## Ruxley Corner and Rectory Lane (scene `sidcup-london-route-1`, 6.0 km)

Out of the test centre's way out left on to Maidstone Road, first exit at the Ruxley Corner roundabout on to North Cray
Road (a 40 mph dual carriageway, over its signal crossing), left into St James Way, right into Ellenborough Road and
round it, pulling up and moving off past Harvill Road, then Palm Avenue and right at its end on to Maidstone Road, along
Foots Cray High Street, right at the Foots Cray lights into Rectory Lane, left at the mini-roundabout by The Drive into
Knoll Road, left at its end on to Sidcup Hill, over the zebra crossing, ahead at the Foots Cray lights and along Foots
Cray High Street to the way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left out of the way out on to Maidstone Road | An orange car coming along Maidstone Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Ruxley Corner roundabout, first exit on to North Cray Road | A black car coming round from Edgington Way, from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Pull up on Ellenborough Road, past Harvill Road | Harvill Road's mouth; cars parked further down | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming down Ellenborough Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Palm Avenue, right on to Maidstone Road | A blue car coming along Maidstone Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Foots Cray High Street at the Foots Cray lights, right into Rectory Lane (traffic lights) | Green; a grey car coming down Sidcup Hill opposite, straight over | Mirrors, signal right, position; wait in the junction; look into Rectory Lane, go |
| 7 | Rectory Lane at the mini-roundabout by The Drive, left into Knoll Road | A green car coming down The Drive, from the right, turning right round it | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Sidcup Hill, the zebra crossing by Middleton Avenue | A pedestrian stepping on from the car's side | Interior mirror, slow down, wait; check both ways, go |

**The mix** (rule 4), all of it: traffic lights and a right turn across oncoming traffic (6), a large roundabout (2), a
mini-roundabout (7), emerging left (1) and right (5), a pedestrian crossing (8) and the pull-up and move-off pair (3,
4).

**Known junctions** (rule 3): the checker counts 4 of 8: Ruxley Corner (2), the end of Palm Avenue (5), the Foots Cray
lights (6) and the Rectory Lane / Knoll Road / The Drive mini-roundabout (7). Also on the route, driven: North Cray Road
and St James Way, the end of Knoll Road on Sidcup Hill, and the Foots Cray lights again on the way back. Not used:
Crittall's Corner, Edgington Way and Sevenoaks Way to the south, and Bexley Lane and Hurst Road to the north, which a
second route could take.

**Overlap** (rule 3): 94% of 6.0 km on likely roads (Rectory Lane 1.15 km, North Cray Road 0.96, Maidstone Road 0.79,
Ellenborough Road 0.64, Sidcup Hill 0.61, Knoll Road 0.42, Foots Cray High Street 0.36, St James Way 0.36). Not named:
the test centre's own roads and the roundabout's ring.

**Not copied.** One stretch runs in the order the lists run it: North Cray Road, St James Way, Ellenborough Road, Palm
Avenue and the right turn at its end, about 1.5 km. The map allows no other: the North Cray estate joins North Cray
Road only at St James Way and Maidstone Road only at Palm Avenue. Nothing else follows a list, and no list starts where
this route does.

## Checker

`node tools/centres/check_route.mjs sidcup-london-1`: passes (6.0 km, 94% on likely roads, 4 of 8 at known junctions,
spacing met, the whole mix).

## Choices

- **Why this route.** The way out is fixed by the map. Left leads to Ruxley Corner, the lists' roundabout, then the one
  way through the North Cray estate gives a quiet street for the pull-up and an emerging right turn on to a main road.
  West of the centre the Foots Cray lights give a right turn across oncoming traffic on green, Rectory Lane leads to the
  mini-roundabout the lists use, and Knoll Road and Sidcup Hill bring the car back over a zebra without repeating a
  road until the lights.
- **The pull-up.** Ellenborough Road has cars parked on the car's side above Harvill Road and again further down; the
  pull-up is on the clear stretch 30 m past Harvill Road, so the cyclist has room to pass (2.3 m from the car's middle).
- **Left out.** The Sidcup By-pass (A20) and Crittall's Corner, which most lists use and the publisher's centre page
  expects (a dual carriageway is on the route as North Cray Road instead, and a country lane as Rectory Lane); the
  zebra on Maidstone Road beside the centre (driven over on the way back, 20 m before the way in); the signal crossing
  on North Cray Road (driven).

## Found on the map

- **The centre's roads** are unnamed service ways, named "Driving Test Centre" in `osm-patches.json` and added to the
  scene by their ids; the way out and the way in are separate one-way arms meeting Maidstone Road side by side.
- **The road at the way out is Maidstone Road** (it becomes Foots Cray High Street about 150 m west).
- **The North Cray estate has one way through** (above); the Chambers Avenue link to North Cray Road is a service road
  and was not used.
- **Rectory Lane is a single track for 760 m** up to Bexley Lane (`lanes=1` on the map, 3.2 m wide in the scene): the
  car meets nothing on it, because background traffic is kept out while it is there.
- **The first scene was too small to the east** for the St James Way junction: it was rebuilt centred 85 m further
  east.

## Drives

`ROUTES=sidcup-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), 12 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its point,
nothing hit, nothing off the road, no red light run, the closest scripted road user over 2.2 m.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): with traffic, the car stood face to face with a background car on
Rectory Lane's single track (now kept quiet from the lights until the car is out of it), and its front swung within a
hand's width of a car waiting at the end of St James Way as it turned in off North Cray Road (that junction is now kept
quiet until the car is round the corner). While those two stretches are kept quiet, Skip ahead is not offered on them
(North Cray Road and Rectory Lane). Tested on the engine at commit 0ba9fb2; to be driven again on the latest traffic
engine after merging.

## Open items

- The address on gov.uk's centre finder; which unit the centre is in, and where tests start and finish.
- A source for the current site (the lists predate the move), and a first-hand one.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
