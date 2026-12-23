# Wednesbury decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 56) from the Wednesbury test centre,
Knowles Street, Wednesbury WS10 9HN (gov.uk's centre finder could not be read from this machine: *to recheck there*).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/wednesbury-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 20 recorded traces, all using Knowles Street (Brunswick Park Road and Walsall Street 18,
Hill Top and Hydes Road 14, Walsall Road 13, Black Country New Road 11, Crankhall Lane 10), and a turn-by-turn route
list (drivingtesttips.biz, routes 1 to 10), which leaves Knowles Street to the end of the road and right or left on to
Brunswick Park Road, and comes back by Walsall Street, Wood Green Road, or Crankhall Lane and Brunswick Park Road.
Confirmed (both sources): Knowles Street, Brunswick Park Road, Walsall Street, Crankhall Lane, Hydes Road. Likely
(one): Wood Green Road, Myvod Road, Hobs Road, and the junctions at each end of Brunswick Park Road. Woden Road East is
named by neither.

**Start and finish.** On Knowles Street, by the centre (52.554905, -2.012651), facing Brunswick Park Road; the drive
comes back down Knowles Street from Walsall Street and finishes there. The centre has no car park of its own on the map.
*To confirm on site.*

## Crankhall Lane and Wood Green Road (scene `wednesbury-route-1`, 2.7 km)

Down Knowles Street, left on to Brunswick Park Road, right into Crankhall Lane, left into Woden Road East and ahead at
the Collins Road mini-roundabout, up Woden Road East to the Wood Green Road lights, left on to Wood Green Road, down
Wood Green Road and Walsall Street, and left into Knowles Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, left turn: Knowles Street on to Brunswick Park Road | A white car from the right (then off into Victoria Place) | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Brunswick Park Road into Crankhall Lane | A silver car coming the other way, turning into Crankhall Lane | Mirrors, signal right, position; give way; look into the road, go |
| 3 | Mini-roundabout, ahead: Woden Road East at Collins Road | A blue car from Collins Road, on the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Woden Road East | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights, left turn: Woden Road East on to Wood Green Road | Lights at red, then green | Mirrors, signal left, slow; wait at the line; look both ways, go |
| 7 | Pedestrian stepping out on Wood Green Road | A pedestrian from the left | Interior mirror, give way; go on once they are across |
| 8 | Pedestrian crossing: the signal crossing on Wood Green Road by Clarkson Road | A pedestrian crossing (lights red) | Interior mirror, slow; wait at the line; look both ways, go |

Examiner's directions, word for word: 1 "At the end of the road, turn left, please." 2 "Take the next road on the
right, please." 3 "At the mini-roundabout, follow the road ahead, please." 4 "Pull up on the left at a convenient place,
please." 5 "Move off when you're ready, please." 6 "At the traffic lights, turn left, please." 7 and 8 "Follow the road
ahead, please."

Challenge places (lat, lon): 1 at 52.554028, -2.012139; 2 at 52.556608, -2.006507; 3 at 52.556846, -2.002235;
4 at 52.559445, -2.002635; 5 at 52.559725, -2.002798; 6 at 52.562191, -2.005787; 7 at 52.559128, -2.008646;
8 at 52.556630, -2.011386.

**The mix**: emerging left (1), a right turn across oncoming traffic (2), a mini-roundabout (3), the pull-up and
move-off pair (4, 5), traffic lights (6), someone stepping out (7), a signal crossing with its lights (8). **Not here: a
large roundabout and emerging right.** The nearest roundabout is High Bullen, 700 m the other way along Walsall Street;
a loop taking it in and still coming back to Knowles Street runs over 4 km, most of it on the A461. The left turn from
Crankhall Lane into Woden Road East (100 m before the mini-roundabout) and the left turn into Knowles Street at the end
(170 m after the crossing) are driven with no challenge: too close to the ones beside them.

**The right turn (2).** Brunswick Park Road has cars parked on both kerbs in the scene, and the two lanes run close
together between them; a car passing the waiting car there would pass too close. The silver car turns left into
Crankhall Lane ahead of the car instead (and off into Oldbury Street): the learner still gives way to it.

**The pull-up**: on Woden Road East northbound, about 33 m past James Watt Drive (on the left), between two cars parked
at the kerb; no bus stop (the nearest is 110 m on), no zig-zags.

### Checker

`node tools/centres/check_route.mjs wednesbury-1`: 2.7 km; **71%** on confirmed or likely roads (Wood Green Road,
Brunswick Park Road, Crankhall Lane, Knowles Street, Walsall Street; Woden Road East, 758 m, is not named); 3 of 8 at
known junctions (1 at Knowles Street and Brunswick Park Road, 2 at Crankhall Lane and Brunswick Park Road, 6 at the Wood
Green Road lights); spacing met. All rules met, with the review checks ("next road" wording, gaps marked unsafe, the
road user reaching the car's way).

### Drive

`ROUTES=wednesbury-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules; the way planned clear of parked cars; the right answers; traffic patterns 4 and 14; Skip ahead). **Listed.**

On the way: the first drive stood at the Wood Green Road lights (the stop was set past where the car stops for a red light: now 6 m before the stop line, and the crossing's 8.8 m before its middle); the second met a background car face to face on Brunswick Park Road (parked cars on both kerbs leave no room to pass: background traffic is now kept off it from the first challenge until the direction for the second), and Skip ahead put the car down on the white car, which then led the way along Brunswick Park Road (it now turns off into Victoria Place).
