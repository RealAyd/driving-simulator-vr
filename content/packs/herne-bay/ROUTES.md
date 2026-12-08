# Herne Bay decision routes

Two "Decisions only" practice routes from the Herne Bay test centre at Altira Business Park, Margate Road, CT6 6GZ
(DVSA's centre data as quoted on passrates.uk, updated May 2026; gov.uk's centre finder opened but its search could not
be run from this machine: *to recheck on the gov.uk centre finder*). Two routes per centre (the owner's decision, 8 December
2026; `../ROUTE2_BUILD_BRIEF.md`), each carrying as much of the mix as the area allows. Built from OpenStreetMap data and the published evidence
in `content/sources/pass2/herne-bay-evidence.json`, December 2026. Practice routes, not confirmed test routes. How it
was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre's building is in OpenStreetMap ("Herne Bay Test Centre", way 752286194) on the north
side of The Boulevard, the business park's road, 165 m west-north-west of the postcode's position, with its car park
reached by a service road (way 88199914) off The Boulevard. The route starts on that service road, facing out, and
turns right on to The Boulevard. It comes back along The Boulevard and finishes on it about 20 m short of the way in:
the route planner always runs a route on 80 m past its last junction (the roundabout at the west end of The
Boulevard), and a turn into the service road would pass the start point again. *To confirm: where tests start and
finish.*

**Evidence.** Every road and junction in the evidence file is *likely*. All of it is one route-list publisher
(drivingtesttips.biz; intensivelessons.co.uk copies it word for word), whose lists start and end at the old centre on
Sea Street, in the town centre about 2.6 km west: the centre moved to Altira Business Park in January 2009. By the
rules those lists are not used for how a route leaves and returns, only for roads further out; here the way out (the
service road, The Boulevard and the link to the Margate Road flyover's north roundabout) is the only one the map
allows anyway. Near the current site the lists name the Margate Road flyover and its two roundabouts, the Hunters
Forstal Road mini-roundabout, Hunters Forstal Road, Kingsfield Road and Mill Lane.

## Route 1: Hunters Forstal Road and Kingsfield Road (scene `herne-bay-route-1`, 3.1 km)

Out of the test centre right on to The Boulevard, left at its roundabout down the link to The Boulevard roundabout
north of the Margate Road flyover, first exit over the flyover (across the A299 Thanet Way), ahead at the Willow Farm
Way roundabout south of it on to Margate Road, right at the mini-roundabout into Hunters Forstal Road, right into Kingsfield Road, left out of it on
to Mill Lane, left into Hunters Forstal Road, pulling up and moving off short of Hawe Farm Way, left at the
mini-roundabout into Margate Road, second exit at the Willow Farm Way roundabout, back over the flyover, right at The
Boulevard roundabout up the link, and right at The Boulevard's roundabout on to The Boulevard towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to The Boulevard | An orange car coming along The Boulevard from the right | Look right, signal right, give way; look right and left, go |
| 2 | The Willow Farm Way roundabout, south of the flyover, second exit, ahead on Margate Road | A black car coming round from Margate Road, from the right, on its way into Willow Farm Way | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Hunters Forstal Road, right into Kingsfield Road | A grey car coming along Hunters Forstal Road towards the car | Mirrors, signal right, position; wait in the road; look into Kingsfield Road, go |
| 4 | Kingsfield Road, left on to Mill Lane | A blue car coming down Mill Lane from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pull up on Hunters Forstal Road, east of Mill Lane | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Hunters Forstal Road | Mirror and blind spot, wait; again, go |
| 7 | Hunters Forstal Road at the Margate Road mini-roundabout, left into Margate Road | A green car coming along Margate Road from the right, going ahead across the car's way | Mirrors, signal left; look right, give way; look right again, go |
| 8 | The Boulevard roundabout, north of the flyover, right (third exit) towards The Boulevard | A white car coming round from The Boulevard's link, from the right, on its way to Margate Road | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4): a large roundabout (2, ahead, and 8, turning right), a mini-roundabout (7), emerging left (4)
and right (1), a right turn across oncoming traffic (3) and the pull-up and move-off pair (5, 6). **No traffic lights
and no pedestrian crossing**: the area lacks both in reach. The nearest lights are at the Eddington junction (Canterbury
Road, 1.4 km west) and at High Street and Canterbury Road (1.5 km north-west), both across the town from a centre
whose only way out is the flyover's north roundabout, and no signal crossing is nearer. The only zebra
crossing near is on Reculver Road, 1.9 km by road, with no short way back. The map has other crossing points on
Margate Road and Hunters Forstal Road, but they are unmarked (dropped kerbs and refuges), which the scene does not draw
and which give nobody priority.

**Known junctions** (rule 3): 5 of 8, all by design: the flyover's south roundabout (2), Kingsfield Road and Hunters
Forstal Road (3), Kingsfield Road and Mill Lane (4), the Margate Road and Hunters Forstal Road mini-roundabout (7) and
the flyover's north roundabout (8). All are from lists made for the old centre, as roads further out. Not used: Mickleburgh
Hill, Reculver Road and King Edward Avenue (north of the A299: kept for a possible second route), the Queen's
Roundabout, the High Street lights and the Eddington junction (1.4 km or more).

**Overlap** (rule 3): 81% of 3.1 km on likely roads (Margate Road 1.05 km, which includes the flyover as the lists name
it, Hunters Forstal Road 0.98, Kingsfield Road 0.37, Mill Lane 0.14). Not named by the lists: The Boulevard (0.40 km,
the business park's road, built after them), the centre's service road and the roundabouts' rings.

## Route 1: checker

`node tools/centres/check_route.mjs herne-bay-1`: passes (3.1 km, 81% on likely roads, 5 of 8 at known junctions,
spacing met; lights and crossing not on the route, as above).

## Route 1: choices

- **Why this route.** The way out is fixed by the map (the service road, The Boulevard, the link, the flyover's north
  roundabout). From there the lists' nearest roads south of the A299: the flyover, Margate Road, the mini-roundabout,
  and the loop Hunters Forstal Road, Kingsfield Road, Mill Lane and back, which gives a right turn across oncoming
  traffic, an emerging left turn and a straight for the pull-up with no cars parked along it. Each roundabout is taken
  as a challenge once, where the spacing rule allows: the south one going out (ahead), the mini-roundabout and the
  north one coming back (left, then right). The north roundabout is only 230 m from the start, so it is driven through
  on the way out.
- **Left out.** The A299 Thanet Way (trunk road, dual carriageway, joined only by slip roads); the town centre roads the
  lists use most (2 km or more west, round the old centre); the roads north of the A299 (a possible second route).

## Route 2: Mickleburgh Hill and Reculver Road (scene `herne-bay-route-2`, 2.9 km)

Out of the test centre right on to The Boulevard, left at its roundabout down the link, the roundabout north of the
Margate Road flyover on to Margate Road west (driven), pulling up and moving off past Talmead Road, ahead up Mickleburgh
Hill past Reculver Road, right into King Edward Avenue, meeting traffic among the cars parked along it, Grange Road,
right on to Reculver Road, left out of Reculver Road on to Margate Road, the first exit at the roundabout north of the
flyover up the link, and The Boulevard back towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to The Boulevard | A cyclist coming along The Boulevard from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Margate Road, past Talmead Road | | Choose past Talmead Road, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | A cyclist coming along Margate Road behind, past the car | Mirror and blind spot, wait; again, go |
| 4 | Mickleburgh Hill, right into King Edward Avenue | A red car coming down Mickleburgh Hill | Mirrors, signal right; wait; look into King Edward Avenue, go |
| 5 | King Edward Avenue, cars parked on the car's side (meeting traffic) | A white car coming the other way | Interior mirror, hold back; right mirror, then pass when it has gone by |
| 6 | Grange Road, right on to Reculver Road | A blue car coming up Reculver Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Reculver Road, left on to Mickleburgh Hill and Margate Road | A green car coming down Mickleburgh Hill from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | The roundabout north of the flyover, from Margate Road, first exit up the link to The Boulevard | A black car coming round off the A299 slip road, from the right | Mirrors, signal left; look right, give way; look right again, go |

**The mix**: a roundabout (8), emerging right (1, 6) and left (7), a right turn across oncoming traffic (4), the
pull-up and move-off pair (2, 3), and meeting traffic past parked cars (5), which neither route had. **Not on this
route**: traffic lights and a pedestrian crossing (the area has neither in reach, as for route 1) and a
mini-roundabout (route 1 has the Hunters Forstal Road one; none north of the A299 within reach).

**The way out** is the same as route 1's: the service road and The Boulevard are the only way out, and the roundabout
north of the flyover the only way from it. So the first challenge is at the same place (with a cyclist, where route 1
has a car), and the route shares The Boulevard, its roundabout and the link with route 1. Past the flyover's north
roundabout the two routes share no road: route 1 goes south over the flyover, route 2 north of the A299.

**Known junctions** (rule 3): 3 of 8: King Edward Avenue / Mickleburgh Hill (4), Mickleburgh Hill / Reculver Road /
Margate Road (7) and the flyover's north roundabout (8), all from lists made for the old centre, as roads further out.

**Overlap** (rule 3): 77% of 2.9 km on likely roads (Margate Road 0.57 km, Reculver Road 0.53, Mickleburgh Hill 0.52,
King Edward Avenue 0.35, Grange Road 0.26). Not named: The Boulevard (0.40 km, the business park's road), the
unnamed piece of Margate Road at the Reculver Road junction (0.13 km) and the roundabouts' rings.

**Not copied.** The lists use these roads from the town centre, in other orders; nothing follows a list.

## Route 2: checker

`node tools/centres/check_route.mjs herne-bay-2`: passes.

```
herne-bay-2 (Herne Bay: Mickleburgh Hill and Reculver Road): 2.9 km
  On confirmed or likely roads: 77%
  1. leave-test-centre            emerging-right             0 m
  2. margate-pull-up              pull-up                  370 m (+370)
  3. margate-move-off             move-off                 438 m (+68)
  4. kea-turn                     right-turn              1061 m (+623)  at King Edward Avenue / Mickleburgh Hill junction
  5. kea-meeting                  other                   1365 m (+304)
  6. grange-emerge                emerging-right          1721 m (+356)
  7. reculver-emerge              emerging-left           2251 m (+530)  at Mickleburgh Hill / Reculver Road / Margate Road junction
  8. flyover-roundabout           roundabout              2561 m (+311)  at Margate Road flyover, north roundabout
  At known junctions: 3 of 8
  Mix: not on this route: lights, mini-roundabout, crossing
```

## Route 2: choices

- **Why this route.** Route 1 kept Mickleburgh Hill, Reculver Road and King Edward Avenue for a second route. The loop
  up Mickleburgh Hill, along King Edward Avenue and Grange Road and back down Reculver Road gives a right turn off a
  hill, a residential road with cars parked along one side, and two T-junctions out on to main roads.
- **Grange Road meets Reculver Road at a sharp angle**: the car turns right almost back on itself, and the blue car
  comes up Reculver Road from behind the car's right shoulder.
- **Left out.** The Queen's Roundabout and the High Street lights (1.2 km and more west, across the town), and Reculver
  Road's own roundabout (1.4 km east).

## Found on the map

- **The centre's way in** is a service road (way 88199914), added to the scene by its id, with the two service ways that join it
  (88199921, 176870880).
- **The flyover and the link to The Boulevard** are short unnamed pieces in OpenStreetMap, and the route planner will
  not turn on to an unnamed road shorter than 40 m. The flyover's pieces are named "Margate Road" (the lists call it
  the Margate Road fly-over; Kent County Council's road closure notice of 15 November 2022 calls it the Margate Road
  Interchange) and the link's "The Boulevard" in `osm-patches.json`. The scene puts street name plates on named roads,
  so plates with these names stand by the two roundabouts. *To confirm on the ground: what the signs call them.* With
  the link named, the engine also finds the ring of the roundabout at the west end of The Boulevard, which it had
  missed (it followed the splitter-island pieces instead).
- **The roundabouts' names** are from the same council notice, which closes the interchange "between the junctions of
  Willow Farm Way roundabout and The Boulevard roundabout": the one south of the flyover and the one north of it. The
  roundabout at the west end of The Boulevard, 100 m further on, has no name on the map.
- **The Boulevard has two cars parked** on its north side near the roundabout in the scene: the car's way back, and the
  orange car's path, pass them on the other half of the road.
- **Kingsfield Road has cars parked** on the side opposite the car's: background traffic is kept off it while the car
  is on it, and from 390 m before the car turns in. For that the direction for the turn is given early, at Gorse Lane
  (on the left), 240 m before Kingsfield Road, the first road on the right after the mini-roundabout.
- **Hunters Forstal Road has street furniture** every 30 m along the left kerb in the scene: the car pulls in between
  two pieces of it.
- **The flyover crosses the A299** on a bridge. The scene has it as a bridge (level 1: no junction with the A299), but
  draws both roads on the ground, so the A299's traffic drives across the flyover's line. Its traffic is held short of
  the flyover, each carriageway on its way in, while the car goes over (the quiet circles of challenges 2 and 8). *For
  the app: bridges drawn at a height, and traffic on another level not counted as in the car's way.*

- **Route 2: King Edward Avenue** has cars parked along its north side most of the way: the car's line runs near the
  middle of the road past them, so the meeting challenge waits in the one gap where the line is kept in its own lane (1 m
  in) and the white car can pass.
- **Route 2: The Boulevard east of the way out** has cars parked on its north side: the cyclist rides out round them.

## Drives

`ROUTES=herne-bay-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead). Without
traffic: a pass with no faults, every pause as depicted (16 pauses, each road user within 0.15 m of its point), nothing
hit, nothing off the road, the closest scripted road user the cyclist passing the car pulled up (2.69 m). With traffic:
nothing of it in a junction in hand at any pause, nothing touching (the closest 0.77 m in pattern 4, a car queued the
other way on Margate Road as the car passed; 1.07 m in pattern 14 and 0.98 m with Skip ahead, each a bus passing the
other way), the longest stand 20 s (pattern 4, giving way at The Boulevard's roundabout on the way back), and 4 skips
with Skip ahead.

The first runs and what they changed are in `HOW_WE_BUILT_IT.md` section 5. One of them matters beyond this route: the
scene draws the flyover on the same level as the A299 it crosses (a bridge is a road with no junction, not a road at a
height), so A299 traffic and the car on the flyover gave way to each other where the two cross. The route keeps the A299
quiet either side of the flyover while the car goes over (challenges 2 and 8), so its traffic waits short of it.

Route 2: `ROUTES=herne-bay-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring
rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip
ahead). Fixed on the way: the cyclist's path went through cars parked on The Boulevard; the white car was set going too
late, so the car stood waiting for it at the first pause (now set going 80 m before); and with traffic (pattern 14) a
car coming the other way met the car on Grange Road (narrow, cars parked) and crept past within 0.12 m: Grange Road is
kept quiet from the meeting until near its end, and Skip ahead is not offered there.

## Open items

- The address on gov.uk's centre finder; where tests start and finish.
- A first-hand source (instructor video, learner account) for the current site.
- The names given to the flyover's and the link's unnamed pieces, to confirm on the ground.
- Give way markings and the roundabouts' lane markings are taken from the map, not surveyed.
- The flyover drawn on the ground where it crosses the A299 (a matter for the app, above).
- Played in the app and every paused picture checked; then staging and the owner's drive.
- Route 2: whether tests from Altira Park go north of the A299 (the lists, from the old centre, do).
