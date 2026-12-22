# Luton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 57) from the Luton test centre,
6 - 10 Adelaide Street, Luton LU1 5BT (gov.uk's centre finder could not be read from this machine: *to recheck there*).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/luton-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces, all using Stuart Place (Dunstable Road 13, Chapel Viaduct, Park
Viaduct and Stuart Street 11, New Bedford Road 9), and a turn-by-turn route list (drivingtesttips.biz, routes 1 to 10),
which leaves "Stuart Place, left Adelaide St, right Wellington St, left Dumfries St" and comes back by Castle Street
and Chapel Viaduct, by Windsor Street and Hastings Street, or by Ashburnham Road and Adelaide Street. Confirmed (both
sources): Stuart Place, Stuart Street, Dunstable Road, Chapel Viaduct. Likely (one): Adelaide Street, Wellington
Street, Dumfries Street, Chapel Street, Farley Hill, Castle Street, Dallow Road, Ashburnham Road. Stockwood Crescent,
Brantwood Road and Cardiff Road are named by neither (Cardiff Road's last 86 m is the only way from Ashburnham Road to
Adelaide Street, as the route lists go).

**The address.** One generated page (drivingtestpass.pages.dev) gives "Dunstable Road, LU4 8BS"; its figures match
neither DVSA's nor routepov.com's and nothing else gives that address. DVSA's position, routepov.com's address and
traces, and the route lists all have the centre on Stuart Place, off Adelaide Street: not taken as a move.

**Start and finish.** On Stuart Place, by the centre (51.87787, -0.42013), facing Adelaide Street; the drive comes back
along Adelaide Street from Cardiff Road, turns left into Stuart Place and finishes there. The centre's car park (aisles
off the top of Stuart Place) is behind a gate on the map and is not used. *To confirm on site.*

## Castle Street and Dallow Road (scene `luton-route-1`, 3.1 km)

Down Stuart Place, left on to Adelaide Street, right into Wellington Street, left into Dumfries Street to its end,
right on to Chapel Street, ahead at the Windsor Street lights into Farley Hill, left into Stockwood Crescent, left on
to Castle Street and ahead at its lights, left at the Castle Street roundabout on to Chapel Viaduct, along Stuart
Street and ahead at the Dunstable Road lights, left into Dallow Road, left into Brantwood Road, left on to Ashburnham
Road and on into Cardiff Road, right into Adelaide Street, and left into Stuart Place.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, left turn: Stuart Place on to Adelaide Street | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging, right turn: Dumfries Street on to Chapel Street | A silver car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, ahead: Castle Street at Windsor Street | Lights at red, then green | Interior mirror, slow; wait at the line; look both ways, go |
| 4 | Roundabout, left turn: Castle Street on to Chapel Viaduct | A blue car coming round from Park Viaduct | Mirrors, signal left; look right, give way; look right, go |
| 5 | Pedestrian crossing: the signal crossing on Dallow Road by Vestry Close | A pedestrian crossing (lights red) | Interior mirror, slow; wait at the line; look both ways, go |
| 6 | Pull up on Brantwood Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Cardiff Road into Adelaide Street | A black car coming the other way, turning into Adelaide Street | Mirrors, signal right, position; give way; look into the road, go |

Examiner's directions, word for word: 1 "At the end of the road, turn left, please." 2 "At the end of the road, turn
right, please." 3 "At the traffic lights, follow the road ahead, please." 4 "At the roundabout, take the first exit,
please." 5 "Follow the road ahead, please." 6 "Pull up on the left at a convenient place, please." 7 "Move off when
you're ready, please." 8 "Take the next road on the right, please."

Challenge places (lat, lon): 1 at 51.877669, -0.420360; 2 at 51.875618, -0.417902; 3 at 51.874012, -0.417243;
4 at 51.876248, -0.415376; 5 at 51.880981, -0.425367; 6 at 51.879441, -0.427219; 7 at 51.879232, -0.427296;
8 at 51.878997, -0.423286.

**The mix**: emerging left (1), emerging right (2), traffic lights (3), a large roundabout (4), a signal crossing with
its lights (5), the pull-up and move-off pair (6, 7), a right turn across oncoming traffic (8). **Not here: the
mini-roundabout.** The one in reach is on Windsor Street at Hastings Street (route 3 of the route lists: "Windsor St,
mini roundabout right Hastings St"). The map has no turn between Castle Street's northern half and Windsor Street
(Windsor Street to Castle Street northbound is banned; the turn the other way is a broken turn rule on the map and is
treated as banned), so a loop cannot take in both it and the Castle Street roundabout; a loop by the mini-roundabout
alone is under 2.7 km and has no large roundabout. It is left for a second route. Driven with no challenge: the right
turn into Wellington Street (100 m after the first), the lights on Chapel Street and at Dunstable Road (ahead at both),
the left turns into Stockwood Crescent, on to Castle Street, into Dallow Road and on to Ashburnham Road, and the last
left into Stuart Place.

**One-way streets and turns checked on the map.** Adelaide Street has a short one-way stretch (westbound only) just
east of Wellington Street, so the way out is "left Adelaide Street, right Wellington Street", as the route lists have
it. Wellington Street is one-way southbound south of Dumfries Street (not used). Dumfries Street is closed to cars at
Princess Street (not reached). Stockwood Crescent is one-way from Farley Hill to Castle Street, the way it is driven.
Stuart Street, Chapel Viaduct and Dunstable Road are dual carriageways, driven north-west bound. Chapel Viaduct is a
bridge over Chapel Street on the map; the scene draws it level, with no junction between them.

**The right turn (8).** Cardiff Road's two lanes run 1.1 to 1.6 m apart between its parked cars in the scene: a car
going straight on would pass the waiting car too close. The black car turns left into Adelaide Street ahead of the car
and, 85 m on, right into Rothesay Road at the crossroads, off the car's way: the learner still gives way to it. The
instruction comes 41 m before the turn, after Napier Road (the road on the right before it).

**The roundabout (4).** The blue car comes round from Park Viaduct, past the Castle Street entry and the Chapel Viaduct
exit, and leaves by Castle Street towards the town centre, so it does not lead the car along Chapel Viaduct.

**The pull-up**: on Brantwood Road southbound, about 20 m past the last car parked at the left kerb and 37 m before
Ashburnham Road (the only clear kerb the spacing allows: the crossing is 275 m back, the right turn 340 m on); no side
road on the left, no bus stop, no zig-zags.

**Background traffic** is kept off the two stretches where parked cars put the car's way on the middle of the road
(Wellington Street, and Brantwood Road before the pull-up), and off Stockwood Crescent and its junction with Castle
Street, London Road and Cowper Street until the car is on Castle Street (in the first full drive the car stood there
over five minutes behind and among background cars). **The car's line** is moved 1.3 m left on the last 20 m of
Castle Street into the roundabout (clear of the splitter island's bollard, which the car's tail swept in one traffic
drive) and 0.6 m right round the left turns out of Brantwood Road and into Stuart Place (clear of the kerb).

### Checker

`node tools/centres/check_route.mjs luton-1`: 3.1 km; **82%** on confirmed or likely roads (Castle Street, Stuart
Street, Adelaide Street, Dallow Road, Ashburnham Road, Dumfries Street, Farley Hill and the rest; Brantwood Road,
Stockwood Crescent and Cardiff Road are not named); 5 of 8 at known junctions (1 at Stuart Place and Adelaide Street,
2 at Dumfries Street and Chapel Street, 3 at the Castle Street lights, 4 at the Castle Street roundabout, 8 at Adelaide
Street and Cardiff Road); spacing met. All rules met, with the review checks ("next road" wording, gaps marked unsafe,
the road user reaching the car's way).

### Drive

`ROUTES=luton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`, 22 December 2026, after the last change to
the route: **6 of 6** (the eight challenges as authored; the way planned clear of the parked cars; the right answers
driven to a pass with every pause as depicted, nothing hit, never off the road; background traffic patterns 4 and 14;
Skip ahead). Earlier drives failed and the route was changed each time (the line at two left turns and into the
roundabout, the pull-in, the two road users that led the car's way, the jam at Stockwood Crescent): see
`HOW_WE_BUILT_IT.md`.
