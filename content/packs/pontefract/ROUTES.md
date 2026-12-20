# Pontefract decision routes

Two "Decisions only" practice routes from the Pontefract test centre at 7 Flemming Court, Whistler Drive, Castleford,
WF10 5HW (DVSA's centre data as quoted on passrates.uk, captured May 2026; gov.uk could not be opened from this
machine: *to recheck on the gov.uk centre finder*). The centre keeps the name Pontefract though it is in Glasshoughton,
Castleford; learners also call it "Castleford Pontefract". Route 2 added on 16 December 2026 (every centre now has two). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/pontefract-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** OpenStreetMap has the Flemming Court site (way 320499710) at the position we were given, on
the north side of Whistler Drive (A6196), reached by one service road (way 701233460). The route starts on that
service road, facing Whistler Drive, and turns left. It comes back along Whistler Drive, turns right into the same
service road and finishes on it, about 55 m in. *To confirm: where tests start and finish within Flemming Court.*

**Evidence.** Thin, and about the wrong place. The centre moved here from Baghill Station, Station Lane, Pontefract
(WF8 1RB), about 3 km south-east (date not found). The one free route-list publisher (drivingtesttips.biz;
intensivelessons.co.uk copies it) still starts every list at the old site, and nearly all its 105 roads are in
Pontefract town, Carleton, Knottingley and Featherstone, out of reach from Flemming Court. By the rules those lists
are not used for how a route leaves and returns. Within reach of the current centre the evidence gives only the A639:
Park Road (confirmed: the old lists and one driving school's lessons page), Colorado Way (likely: the lessons page
names the A639 by number, and on the map the A639 here is Colorado Way), and "the roundabouts on the A639 and near
Junction 32", named as a group. Nothing first-hand, and nothing written about the Flemming Court site.

## Colorado Way and Keystone Avenue (scene `pontefract-route-1`, 3.1 km)

Out of the test centre left on to Whistler Drive, first exit at the Colorado Way roundabout on to Colorado Way (A639,
westbound), over the signal crossing by Xscape, third exit at the Thunderhead Ridge roundabout into Keystone Avenue,
right at the end of the road, left into Lee Way, left into Champion Avenue, left down Merefield Way and right back on
to Keystone Avenue, second exit at the Thunderhead Ridge roundabout on to Colorado Way (eastbound), pulling up and
moving off past the roundabout, back over the crossing, fourth exit at the Colorado Way roundabout on to Whistler
Drive, and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Whistler Drive | An orange car coming along Whistler Drive from the right | Look right, signal left, give way; look right and left, go |
| 2 | Colorado Way roundabout (A639), first exit on to Colorado Way | A black car coming round from the Park Road side, from the right, on its way to Tomahawk Trail | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Colorado Way, the signal crossing by Xscape (traffic lights) | Red; a pedestrian crossing from the far side into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 4 | Keystone Avenue, right at the end of the road towards Lee Way | A green car coming along from Lee Way, from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Pull up on Colorado Way, past the Thunderhead Ridge roundabout | A cyclist behind | Choose the straight well past the roundabout, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Colorado Way | Mirror and blind spot, wait; again, go |
| 7 | Colorado Way roundabout, fourth exit (to the right) on to Whistler Drive | A black car coming round from Whistler Drive, from the right, on its way to Tomahawk Trail | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Whistler Drive, right into the test centre | A grey car coming along Whistler Drive towards the car | Mirrors, signal right, position; wait in the road; look into the way in, go |

**The mix** (rule 4): traffic lights (3), a large roundabout (2, 7), emerging left (1) and right (4), a right turn
across oncoming traffic (8), a pedestrian crossing (3) and the pull-up and move-off pair (5, 6). The lights and the
crossing are one challenge, a signal-controlled crossing met on red, as Kettering's and Chesterfield's: the only
junction lights in reach are where Colorado Way meets Park Road, a signal junction of two dual carriageways 300 m
east of the Colorado Way roundabout, left out (below). **No mini-roundabout**: the area lacks one in reach. The 1.2 km square
of the scene has none; the nearest on the map are 1.4 km north (in Glasshoughton, beyond the Park Road signal
junction), 1.7 km north-west and 2 km south-west, each adding 3 km or more to a 3.1 km route. The eighth place goes to the Colorado Way roundabout a second time,
from the other side and turning right, which is a different decision from the first exit on the way out.

## Checker

`node tools/centres/check_route.mjs pontefract-1`: 3.1 km (3,051 m); 8 challenges, spacing met (the closest are 304 m and 308 m
apart, the pull-up and move-off pair aside); the mix lacks only the mini-roundabout; **two rules NOT MET, both ones
the area cannot meet with a good route:**

- **On confirmed or likely roads: 38%** (rule 3 asks for more than half). Colorado Way, 1.17 km, is the evidence's
  road on the route. Whistler Drive, 0.72 km, is the only road the centre's way in opens on to, so every test drives
  it, but no source names it; counted with Colorado Way it would be 62%. The estate roads (Keystone Avenue 0.29 km,
  Champion Avenue 0.17, Merefield Way 0.17, Lee Way 0.14) and the roundabouts' rings are named by no source. The
  evidence's other roads near the centre are Park Road (the dual carriageway beyond the signal junction) and roads
  1.3 km or more away in Airedale. Over half could be reached only by driving the A639 further and back in place of
  the estate, which is where the emerging right turn is: Colorado Way has no side road between its roundabouts.
- **At known junctions: 2 of 8** (rule 3 asks for 3): challenges 2 and 7, both at the Colorado Way roundabout. The
  known junctions are the two A639 roundabouts in reach (named only as a group) and the motorway junction's
  gyratory. A third challenge at a roundabout would push a kind out of the mix. The Thunderhead Ridge roundabout is
  driven through twice without a challenge: on the way out it is under 300 m before the Keystone Avenue turn, and on
  the way back the pull-up follows it. The owner's exception (`../ROUTE_TEMPLATE_RULES.md` section 3) covers this
  rule: the evidence is about an old site.

## Choices

- **Why this route.** The way out is fixed by the map: the service road on to Whistler Drive. Left goes to the
  Colorado Way roundabout, 350 m away, and the A639, which is what the evidence names. Right goes about 1.7 km along
  Whistler Drive to the Cutsyke Road roundabouts, away from everything the evidence names. Colorado Way westbound has the
  signal crossing by Xscape, and its next roundabout opens on to Keystone Avenue, the only housing estate in reach:
  it gives the emerging right turn at a proper T-junction and quiet roads between the main-road challenges.
- **The estate loop** is driven anticlockwise (Keystone Avenue, Lee Way, Champion Avenue, Merefield Way), so that the
  car meets the end of Keystone Avenue's first stretch as a give way with a closed view to the right.
- **The pull-up** is on Colorado Way on the way back: no cars are parked along it and it has no side roads, so the
  cyclist has room to pass, and the estate roads have cars parked on both sides. The place is 60 m past the end of
  the roundabout's exit.
- **Left out.** The Colorado Way and Park Road signal junction and the motorway junction's gyratory (dual
  carriageways with several lanes each way; the engine does not yet drive them as depicted); the M62; Whistler Drive
  west of the centre (about 1.7 km to its next roundabouts); the roads in Airedale and Pontefract town that the old lists
  name (1.3 to 4 km away).

## Found on the map

- **The centre's way in** is a service road (way 701233460), added to the scene by its id.
- **The signal crossing on Colorado Way** by Xscape was mapped as a marked crossing between two signal nodes, so
  the scene had the stop lines and signals but nothing to walk on. `osm-patches.json` tags the crossing node
  (7994213631) as the signal crossing it is.
- **Tomahawk Trail** joins both roundabouts on their north sides; each black car leaves by it.
- **The Colorado Way roundabout** has five arms: from Colorado Way's west arm, Whistler Drive is the fourth exit
  (Tomahawk Trail, Colorado Way, Aspen Way, Whistler Drive).
- **Cars parked** in the scene on Lee Way, Champion Avenue and Merefield Way: the car's way keeps at least 2.4 m
  (centre to centre) from each.

## Drives

`ROUTES=pontefract-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead). Without
traffic: a pass with no faults, every pause as depicted (16 pauses, each road user within 0.15 m of its point, the
pedestrian at the crossing's first moment 0.4 m, on the move), nothing hit, nothing off the road, no red light run, the
closest scripted road user the cyclist passing the car pulled up (2.61 m centre to centre).

The first trial drive put the car's centre over the kerb for a moment on the tight left turn from Keystone Avenue
into Lee Way (the corner is cut by about 1.2 m). The car's way is now eased 1.1 m to the right round that corner
(`shifts`). Nothing else needed tuning: the crossing's stop was set from the start where the car stops for the red,
(26.5, 139.4), 8 m before the line.

## Open items

- The address on gov.uk's centre finder; where tests start and finish; the date of the move from Baghill Station.
- A first-hand source (instructor video, learner account) for the current site: none found. Until one names the
  roads tests use from Flemming Court, the overlap and known-junction rules stay unmet as above.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.

## Route 2: Tomahawk Trail and Thunderhead Ridge (scene `pontefract-route-2`, 3.5 km)

Built on 16 December 2026 to the owner's brief for route 2s: variety beside route 1, fewer shared places, and a new
situation wherever a place is shared. Left out on to Whistler Drive (the only way to the A639), ahead at the Colorado
Way roundabout on to Tomahawk Trail, west to the Thunderhead Ridge roundabout, Colorado Way (A639) north to the
roundabout at its top, back south on Thunderhead Ridge, the fourth exit at the Thunderhead Ridge roundabout, Colorado
Way south-east over the signal crossing, the Colorado Way roundabout, Whistler Drive, and right back into the centre.

**What route 1 does.** Roads: the way out, Whistler Drive, Colorado Way between its two roundabouts (both ways),
Keystone Avenue, Lee Way, Champion Avenue, Merefield Way. Junctions: the way out (left, a car from the right), the
Colorado Way roundabout (first exit; fourth exit back), the signal crossing westbound (red, someone crossing), the end
of Keystone Avenue (emerging right), the Thunderhead Ridge roundabout (driven through), the right turn back in (an
oncoming car). Pulling up and moving off with a cyclist on Colorado Way.

| # | Challenge | Where | What it tests | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre | The way out, left on to Whistler Drive | A car from the right signalling left into the way in: a signal is no promise, wait until it turns in, then go | Map only (the centre's only way out) |
| 2 | Roundabout, ahead | Whistler Drive at the Colorado Way roundabout, second exit on to Tomahawk Trail | No signal in for the second exit; a car coming round from the Park Road side: give way, then go | Colorado Way / Whistler Drive roundabout (likely) |
| 3 | Pulling up on the left | Colorado Way, north of the Thunderhead Ridge roundabout | Choosing the place, clear of the roundabout | Colorado Way (likely) |
| 4 | Moving off | Colorado Way | A blue car pulling out to come past from behind | Colorado Way (likely) |
| 5 | Roundabout, left turn | The roundabout at the top of Colorado Way, first exit on to Thunderhead Ridge | A car coming round from Leeds Road, for the same exit: give way, then go | Colorado Way (likely) |
| 6 | Roundabout, right turn | Thunderhead Ridge at the Thunderhead Ridge roundabout, fourth exit | Nothing coming round; a car waiting at the next entry gives way to you: go without stopping (waiting is the fault) | Colorado Way / Thunderhead Ridge roundabout (likely) |
| 7 | Pedestrian crossing at the lights | Colorado Way, the signal crossing by Xscape, eastbound | Green, someone waiting at the kerb: carry on; stopping, or waving them across, is the fault | Colorado Way (likely) |
| 8 | Right turn, someone crossing the way in | Whistler Drive, right into the test centre | No oncoming car; someone walking across the way in: give way, then go | Map only (the centre's only way in) |

**Places shared with route 1, and what changes there.**

- The way out (both routes' challenge 1, the only way out): route 1 gives way to a car going past; route 2's car is
  signalling left into the way in, and the lesson is not to trust the signal.
- The Colorado Way roundabout from Whistler Drive (both routes' challenge 2): route 1 takes the first exit, signalling
  left; route 2 goes ahead, the second exit, with no signal on the way in.
- The signal crossing by Xscape: route 1 westbound on red with someone crossing; route 2 eastbound on green with
  someone waiting.
- The Thunderhead Ridge roundabout: route 1 drives through it twice; route 2's challenge 6 is there (the fourth exit,
  nothing to wait for).
- The right turn back in (both routes' last, the only way back): route 1 waits for an oncoming car; route 2 gives way to
  someone crossing the way in.
- Colorado Way between the two roundabouts (eastbound) and Whistler Drive: driven by both; the Colorado Way roundabout
  on the way back (route 1's challenge 7) is driven with no challenge.

New to route 2: Tomahawk Trail and its small roundabouts, Colorado Way north of the Thunderhead Ridge roundabout, the
roundabout at its top, and Thunderhead Ridge.

### The checker (`node tools/centres/check_route.mjs pontefract-2`)

```
pontefract-2 (Pontefract: Tomahawk Trail and Thunderhead Ridge): 3.5 km
  On confirmed or likely roads: 32%
  Roads: Colorado Way 1096 m, Whistler Drive 727 m, Tomahawk Trail 588 m, Thunderhead Ridge 551 m, a639-682691531 121 m, service-701233460 112 m, a639-4880155 67 m, a639-682691530 34 m
  1. leave-test-centre            emerging-left              0 m
  2. colorado-roundabout          roundabout               304 m (+304)  at Colorado Way / Whistler Drive roundabout (A639 / A6196)
  3. colorado-pull-up             pull-up                 1183 m (+879)  at Colorado Way / Thunderhead Ridge roundabout (A639)
  4. colorado-move-off            move-off                1269 m (+87)
  5. top-roundabout               roundabout              1573 m (+304)
  6. thunderhead-roundabout       roundabout              2149 m (+576)  at Colorado Way / Thunderhead Ridge roundabout (A639)
  7. colorado-crossing            lights+crossing         2467 m (+319)
  8. centre-right                 right-turn              3149 m (+682)
  At known junctions: 3 of 8
  Mix: not on this route: mini-roundabout, emerging-right (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)
  NOT MET: under half of the length is on confirmed or likely roads
  NOT MET: 32% on confirmed or likely roads (at least 50%) (the bar for routes built from 12 December 2026)

Known junctions used: Colorado Way / Whistler Drive roundabout (A639 / A6196) (pontefract-2); Colorado Way / Thunderhead Ridge roundabout (A639) (pontefract-2)
```

**One rule NOT MET, one the area cannot meet** (as route 1): **31% on confirmed or likely roads** (the bar is 50%). The
evidence is about the centre's old site; near Flemming Court it names only the A639 (Colorado Way, likely) and Park
Road. Colorado Way is 1.1 km of the route. Whistler Drive (0.7 km), the only road out of the centre, and Tomahawk Trail
and Thunderhead Ridge (the only other roads between the A639 roundabouts) are named by no source. A Premium request is
never held back for this (the owner's decision, 12 December 2026): the route is published, with this note.

- **Known junctions: 3 of 8** (the bar is 2): the Colorado Way roundabout (2) and the Thunderhead Ridge roundabout (6);
  challenge 3 counts by its instruction, given leaving the Thunderhead Ridge roundabout.
- **Mix, not on this route**: emerging right (route 1's challenge 4) and a mini-roundabout (none in the area).

### Drives

`CENTRE=pontefract ROUTES=pontefract-2 npx vitest run tests/unit/decisionDrive.centre.test.ts` (16 December 2026): 6 of 6
passed: the authoring rules; the planned way and every road user's clear of parked cars; driven with the right answers
to a pass, each pause as depicted, nothing hit, never off the road; with background traffic, patterns 4 and 14; and
with Skip ahead. `npx vitest run tests/unit/decision.test.ts` passes. (Route 1's own drive test failing is a known,
separate issue: not touched here.)
