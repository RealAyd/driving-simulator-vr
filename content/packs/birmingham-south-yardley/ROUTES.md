# Birmingham (South Yardley) decision routes

Two "Decisions only" practice routes from the South Yardley test centre on Clay Lane, B26 1EA (gov.uk lists the centre
as current, read 17 November 2026; OSM has the DVSA building 125 m north of the given position, on the same site).
Two routes per centre (the owner's decision, 8 December 2026); together they carry the whole mix. Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/birmingham-south-yardley-evidence.json`,
November and December 2026. Practice routes, not confirmed test routes. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The
format: `../ROUTE_FORMAT.md`.

**Start and finish.** The test centre's way in is a gated service road (OSM way 921257196) off the west side of Clay
Lane, beside the DVSA car park. Both routes start on it 18 m short of Clay Lane, facing it, and come back up Clay Lane
from the south (a left turn in), finishing on the same way in by the car park: route 1 leaves left, route 2 right.
*To confirm: where tests start and finish within the site.*

**Evidence.** Every road and junction in the evidence file is *likely* (one author, drivingtesttips.biz, fifteen
lists; the second site copies it word for word). The centre has not moved, so the lists count for leaving and
returning too.

## Route 1: Gilbertstone Avenue and Barn Lane (scene `birmingham-south-yardley-route-1`, 5.9 km)

Out of the test centre, left on to Clay Lane, right at the Gilbertstone Avenue mini-roundabout, Gilbertstone Avenue,
left at the Coventry Road lights, Coventry Road (A45), left into Clay Lane (pulling up and moving off), down Clay Lane
past the test centre, left at the Woodcock Lane North mini-roundabout, Clay Lane, ahead over the Bosworth Road
crossroads on to Barn Lane, right into Richmond Road, right into Pierce Avenue, right on to Lincoln Road North, left at
the crossroads on to Clay Lane and The Vineries, right at The Vineries mini-roundabout, Woodcock Lane North, ahead at
the Clay Lane mini-roundabout, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Clay Lane | A orange car coming up Clay Lane from the right | Look right, signal left, give way; look right and left, go |
| 2 | Gilbertstone Avenue at the Coventry Road lights, turn left | Red; a pedestrian stepping out across Gilbertstone Avenue from the left | Mirrors, signal left, slow down, wait at the line; on green, left mirror and a look left, go |
| 3 | Pull up on Clay Lane, south of Coventry Road | A cyclist behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Barn Lane, right into Richmond Road | A grey car coming along Barn Lane the other way, going ahead | Mirrors, signal right, position; wait; look into Richmond Road, go |
| 6 | Richmond Road, right into Pierce Avenue | A pedestrian crossing the mouth of Pierce Avenue | Mirrors, signal right, position; look into Pierce Avenue, give way; look ahead and into it again, go |
| 7 | Pierce Avenue, right on to Lincoln Road North | A red car coming down Lincoln Road North from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | The Vineries mini-roundabout, right into Woodcock Lane North | A green car coming down Woodcock Lane North, from the right, going ahead | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4): traffic lights (2), a mini-roundabout (8), emerging left (1) and right (7), a right turn across
oncoming traffic (5, and 6 into a side road with someone crossing it), and the pull-up and move-off pair (3, 4).
**Not on this route, because the area cannot give them:**

- *A large roundabout.* The ones the lists name are Swan Island (the A45 / Yardley Road / Church Road gyratory, with an
  underpass and slip roads in several one-way pieces), the Acocks Green gyratory (Warwick Road / Shirley Road / Westley
  Road, the same) and the small Yardley Road / Stockfield Road roundabout 1 km west, reached only through Swan Island.
  None makes a roundabout decision the engine can depict as a roundabout, as Morden found with Rosehill. The two
  Clay Lane mini-roundabouts are driven through; The Vineries mini-roundabout is the challenge.
- *A pedestrian crossing.* The only crossings on the lists' roads near the centre are the A45's signal crossings: the
  one at Gilbertstone Avenue is 59 m past the lights (under the 300 m spacing), and the others are on the eastbound
  carriageway, away from the loop. The pedestrians at challenges 2 and 6 (crossing the road the car turns from, at the
  lights, and the side road it turns into) teach the same priority.

**Known junctions** (6 of 8): the test centre's way out on Clay Lane (1), the Gilbertstone Avenue / Coventry Road
lights (2), the Barn Lane / Richmond Road / Wagon Lane junction (5), the Pierce Avenue / Richmond Road junction (6), the
Pierce Avenue / Lincoln Road North junction (7) and the Clay Lane / The Vineries mini-roundabout (8). Driven through:
both Clay Lane mini-roundabouts, the Coventry Road / Clay Lane junction and the Bosworth Road crossroads (all named).

**Overlap** (rule 3): 98% of 5.9 km on likely roads (Clay Lane 1.77 km, Gilbertstone Avenue 0.83, Coventry Road 0.65,
Barn Lane 0.58, Pierce Avenue 0.55, Richmond Road 0.46, Woodcock Lane North 0.38, Lincoln Road North 0.34, The
Vineries). Not named: the test centre's way in.

## Route 1: checker

`node tools/centres/check_route.mjs birmingham-south-yardley-1`: passes (5.9 km, 98% on likely roads, 6 of 8 at
known junctions, spacing met; not in the mix: roundabout, crossing, as above).

## Route 1: choices

- **Why this loop.** A figure of eight through the test centre: north by the roads the lists leave by (Gilbertstone
  Avenue, the A45, back down Clay Lane, the way the lists come home), then south by the lists' commonest roads (Barn
  Lane, Richmond Road, Pierce Avenue, Lincoln Road North) and home the way most lists end (The Vineries mini-roundabout
  right, Woodcock Lane North, ahead at the Clay Lane mini-roundabout, left in).
- **The lights.** The Gilbertstone Avenue lights are the only signal junction the car meets on the loop as a junction
  in the scene: at the Coventry Road / Clay Lane junction the map's lights stand on the A45 west of the turn, so turning
  left into Clay Lane is driven without them.
- **The pull-up.** Clay Lane south of Coventry Road: 680 m of 30 mph road with no side roads and no cars parked in the
  scene.
- **Left out.** The A45 east of Gilbertstone Avenue and the Wagon Lane / New Coventry Road junction (one-way pieces and
  slip roads), the Olton roads (Kineton Green Road, St Margarets Road, Warwick Road) and the Lyndon Road
  mini-roundabouts: further than one 6 km loop reaches with the junctions above.

## Route 1: found on the map

- **The test centre's way in is private** in OpenStreetMap, so the scene builder left it out: its access tag is dropped
  in our copy (`osm-patches.json`) and the way added to the scene by its id. The route's last point is on its bend, more
  than 20 m from Clay Lane, so the plan takes it.
- **Gilbertstone Avenue**: without a point near the lights, the planner cut through Gotham Road and Steyning Road to the
  A45; a point is placed on Gilbertstone Avenue just before the lights.
- **The 20 mph sign's post at the start of Clay Lane**, on the kerb just north of the Woodcock Lane North
  mini-roundabout: going ahead over the mini-roundabout on the way back, the line swung out wide to pass the island and
  the car, running a little wider still, hit the post (the first full drive test, as authored and with traffic). The
  line is kept 1 m further in from the mini-roundabout's far side to Clay Lane (a `shift` to the right): the car's box
  along the planned line now clears every fixed object.
- **Cars parked at the kerb near the Gilbertstone Avenue lights** (the scene places them 10 m from the A45's
  carriageway): the car's line is eased round them, close to the middle of the road at the stop line.

## Route 1: drives

`ROUTES=birmingham-south-yardley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: first run, Skip ahead
passed; as authored and with traffic (patterns 4 and 14) the car hit the 20 mph sign's post at the start of Clay Lane
(fixed as above). Second run, after the fix: all 6 pass (the authoring rules, the planned way clear of parked cars, as
authored, patterns 4 and 14, Skip ahead), 868 s.

## Route 2: Lyndon Road and Castle Lane (scene `birmingham-south-yardley-route-2`, 8.1 km)

Out of the test centre, right on to Clay Lane, ahead over the Woodcock Lane North mini-roundabout and the Bosworth Road
crossroads on to Barn Lane, past Richmond Road and Wagon Lane, right on to Lyndon Road, left at the Ulleries Road
mini-roundabout, right into Moordown Avenue, ahead (second exit) at the Castle Lane roundabout on to Highwood Avenue,
right on to Summerfield Road, left on to Castle Lane (pulling up and moving off), right at the Ulverley Green Road mini-roundabout, Ulverley Green Road over the small Burlish Avenue
roundabout, right into Station Drive over its zebra crossing, right at the Station Drive mini-roundabout on to
Richmond Road, ahead at the Lyndon Road mini-roundabout, up Richmond Road, left on to Barn Lane, ahead over the Bosworth
Road crossroads on to Clay Lane, left into The Vineries, right at The Vineries mini-roundabout, Woodcock Lane North,
ahead at the Clay Lane mini-roundabout, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Clay Lane | A blue car coming down Clay Lane from the left, out of the Gilbertstone Avenue mini-roundabout | Mirrors, signal right; look both ways, give way; look both ways again, go |
| 2 | Ulleries Road mini-roundabout, left into Ulleries Road | A green car coming up Lyndon Road, from the right, going on into Ulleries Road | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Ulleries Road, right into Moordown Avenue | A white van coming along Ulleries Road the other way, going ahead | Mirrors, signal right; wait; look into Moordown Avenue, go |
| 4 | Castle Lane roundabout, ahead (second exit) on to Highwood Avenue | A black car coming round from Castle Lane west, on the right | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Pull up on Castle Lane, past Arundel Crescent | A silver car behind | Choose past Arundel Crescent, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The silver car coming past | Mirrors, wait; mirror and blind spot, go |
| 7 | Station Drive zebra crossing | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 8 | Richmond Road, left on to Barn Lane | An orange car coming along Barn Lane from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: a large roundabout (4) and a mini-roundabout (2), emerging right (1) and left (8), a right turn across
oncoming traffic (3), a zebra crossing (7), and the pull-up and move-off pair (5, 6): what route 1 could not give (a
roundabout and a crossing) is here. **No traffic lights on this route** (route 1 has the Gilbertstone Avenue lights):
the lights on its roads are the Olton junction of Warwick Road, Ulverley Green Road, St Margaret's Road and Richmond
Road, two sets 80 m apart that the scene would join into one, and the A45 junctions at Wagon Lane and Lyndon Road (slip
roads and one-way pieces), as route 1 found.

**Known junctions** (3 of 8): the test centre's way out on Clay Lane (1), the Lyndon Road / Ulleries Road
mini-roundabout (2) and the Barn Lane / Richmond Road / Wagon Lane junction (8; route 1 turns right into Richmond
Road there from Barn Lane, route 2 comes out of Richmond Road on to Barn Lane). Driven through: the Woodcock Lane North
and Lyndon Road / Richmond Road mini-roundabouts and the Bosworth Road crossroads (all named). The Castle Lane
roundabout (4) is not a junction the lists name, but both its roads are (Moordown Avenue, Castle Lane).

**Overlap** (rule 3): 85% of 8.1 km on likely roads (Barn Lane 1.37 km, Richmond Road 1.19, Clay Lane 0.96, Castle
Lane 0.75, Lyndon Road 0.52, Ulleries Road 0.48, Ulverley Green Road 0.42, Moordown Avenue 0.38, Woodcock Lane North,
The Vineries, Station Drive). Not named: Summerfield Road (0.65 km) and Highwood Avenue (0.44 km), and the test
centre's way in.

**The two routes together**: route 1 leaves left (north, the Gilbertstone Avenue lights and the A45), route 2 right
(south-east, Lyndon Road and Castle Lane). They share Clay Lane south of the test centre, the way every route comes
home, and Barn Lane between the Bosworth Road crossroads and Richmond Road. 16 different scenarios: the one junction
both use (Barn Lane / Richmond Road) is a right turn in on route 1 and a left turn out on route 2.

## Route 2: checker

`node tools/centres/check_route.mjs birmingham-south-yardley-2`: passes (8.1 km, 85% on likely roads, 3 of 8 at known
junctions, spacing met; not in the mix: lights, as above).

## Route 2: choices

- **Why this loop.** Route 1 keeps north and west of Richmond Road; route 2 goes south-east by the roads the lists use
  there (Lyndon Road, Ulleries Road, Moordown Avenue, Castle Lane, Ulverley Green Road, Station Drive) and comes home up
  Richmond Road, the commonest way back in the lists.
- **The roundabout.** The Castle Lane roundabout (Moordown Avenue, Castle Lane, Highwood Avenue) is a single-carriageway
  roundabout the scene builds as one: the roundabout decision route 1 could not make. It is taken ahead, to Highwood
  Avenue and Summerfield Road, rather than right to Castle Lane: the Castle Lane exit is a 90-degree left out of the
  ring between the kerb's corner and the splitter island's bollard, 5 m apart, and in the drive test the car's line
  touched one or the other whatever it was moved to (four runs). *For the engine: exits that sharp need a wider line.*
- **The way home.** By The Vineries and Woodcock Lane North, as route 1: northbound, Clay Lane's one-way piece by The
  Vineries is a hairpin the car took over the pavement.
- **The pull-up.** Castle Lane between Arundel Crescent and Knightsbridge Road: 230 m of 30 mph road with no side
  roads on the left and no cars parked in the scene.
- **The crossing.** The Station Drive zebra, 80 m after the turn in from Ulverley Green Road.

## Route 2: found on the map

- **The scene** is 2.4 km square round the loop's middle, south-east of the test centre, with Clay Lane north of the
  way out to the Gilbertstone Avenue mini-roundabout in it (the blue car comes out of it).
- **Waypoints** off a road's line (15 m) are not taken by the planner: each is placed on the road it means.
- **The Burlish Avenue roundabout** on Ulverley Green Road is mapped as a small roundabout (8 m across) of one-way
  pieces; the route drives through it.
- **Kept off the kerbs and bollards** (`shifts`): 0.3 m in from the Castle Lane roundabout's entry splitter bollard
  (Skip ahead, putting the car back at the line, clipped it), 0.8 m wide of the kerb's corner leaving for Highwood
  Avenue (the line skimmed it), and route 1's 1 m in from the 20 mph sign's post on to Clay Lane.
- **The silver car** passing the car at the kerb on Castle Lane keeps to its lane and moves out to 0.6 m right of the
  middle of the road round the car, then back.

## Route 2: drives

`CENTRE=birmingham-south-yardley ROUTES=birmingham-south-yardley-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`:
all 6 pass (the authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4
and 14, and with Skip ahead), 1553 s. The runs before it, and what each changed:

1. Off the road on Clay Lane's one-way hairpin by The Vineries on the way home (all four drives); with Skip ahead the car
   clipped the Castle Lane roundabout's splitter bollards. The way home moved to The Vineries and Woodcock Lane North,
   the line moved in from the entry bollard.
2. to 4. Leaving the roundabout for Castle Lane, the car went over the kerb's corner or touched the exit's bollard
   whichever way the line was moved (left 0.6 m, 0.3 m, none, and two split shifts in single drives).
5. The roundabout taken ahead to Highwood Avenue: Skip ahead put the car over the kerb's corner there; the line moved
   0.8 m wide of it. Then all 6 pass.

## Open items

- Where tests start and finish within the site; a first-hand source (instructor video, learner account) to confirm any
  road; the route lists' dates.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
