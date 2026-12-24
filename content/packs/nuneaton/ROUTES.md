# Nuneaton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 89) from the Nuneaton test centre,
54 Vernons Lane, Stockingford, Nuneaton CV10 8AA (gov.uk's Find a driving test centre, checked 22 December 2026: 54 Vernons Lane, Stockingford, Nuneaton, CV10 8AA, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/nuneaton-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 38 recorded traces (routes last updated 19 October 2026). Its page lists
the eight roads used most, with the number of traces on each: Vernons Lane 38, Beaumont Road 30, Newtown Road 25, Corporation Street 24, Manor Court Road 24, Central Avenue 22, Leicester Road 22, Tomkinson Road 22. So every road is *likely*, none *confirmed*.
With 38 traces this is the best evidenced centre of the batch. Six of the eight are in the scene; the route uses four (Vernons Lane 982 m, Beaumont Road 557 m, Tomkinson Road 390 m, Manor Court Road 312 m). Newtown Road and Leicester Road are east of the scene and were not placed. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (52.52473, -1.48856) is on Vernons Lane. The drive starts and ends on Vernons Lane beside it (52.52469, -1.48860), and passes the centre once in the middle, between its two loops. Not checked on imagery from this machine.

## Vernons Lane and Beaumont Road (scene `nuneaton-route-1`, 3.5 km)

A figure of eight. West: down Vernons Lane over the Black-A-Tree Road mini-roundabout and through The Circle, left on to Tomkinson Road, left at the mini-roundabout up Barpool Road, and right at the first mini-roundabout back along Vernons Lane past the centre. East: on to Beaumont Road, left into Countess Road and Earls Road, left on to Manor Court Road, left into Earls Road and round it, back down Countess Road, right on to Beaumont Road and left on to Vernons Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, ahead: Vernons Lane at the Black-A-Tree Road mini-roundabout | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 2 | Emerging left: Vernons Lane on to Tomkinson Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Mini-roundabout, turn left: Tomkinson Road at the Barpool Road mini-roundabout | A grey car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on Beaumont Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging left: Earls Road on to Manor Court Road | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Earls Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: Beaumont Road on to Vernons Lane | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: a mini-roundabout ahead (1) and with a left turn (3), emerging left (2, 6, 8), the pull-up and move-off pair (4, 5), a pedestrian stepping out (7). **Not here: lights, a roundabout, emerging right, a right turn across oncoming traffic and a pedestrian crossing.** The lights and crossings are at the Queens Road and Manor Court Road junction and on the town ring road, which the planner could not reach from this side (below). Three emerging lefts is a narrow mix; a second route should carry the rest.

### Checker

`node tools/centres/check_route.mjs nuneaton-1`: 3.5 km; **64%** on likely roads (Vernons Lane 982 m, Beaumont Road 557 m, Tomkinson Road 390 m, Manor Court Road 312 m); 4 of 8 at
known junctions (1 and 3, the mini-roundabouts at each end of Barpool Road, 2, where Vernons Lane meets Tomkinson Road, and 8, where Beaumont Road meets Vernons Lane; the checker counts 5 of 8, with the pull-up said 60 m past that junction: all our reading of where traced roads meet, not junctions the source names); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=nuneaton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the car stopped further back at Manor Court Road; the way eased 0.6 m to the right turning from Beaumont Road into Countess Road (a wheel on the pavement for four steps); the Manor Court Road car's path joined from two planned pieces either side of the Earls Road and Fife Street junction.

Engine limits met (recorded, not changed): the planner cannot join the Queens Road mini-roundabout from Beaumont Road (that piece of Beaumont Road is mapped one way out of it), cannot turn from Tomkinson Road into Croft Road, and will not carry on along Manor Court Road past Earls Road and Fife Street; the town ring road (Corporation Street) is at the edge of the scene. The route keeps to what it can plan.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the junctions with Northumberland Avenue and Manor Park Road kept clear of traffic until the car is past.
