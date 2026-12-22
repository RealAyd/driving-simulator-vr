# Wanstead (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 55) from the Wanstead test centre,
2 Devon House, Hermon Hill, London E11 2AW (gov.uk's centre finder could not be read from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/wanstead-london-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces from 2 Devon House, Hermon Hill (High Street on 10 of 10, Hollybush
Hill 7, Hermon Hill 5, Snaresbrook Road 5, Charlie Brown's Roundabout, Chigwell Road, the Green Man Roundabout and High
Road 4 each), and a turn-by-turn route list (drivingtesttips.biz, routes 1 to 9). **The route list is for an older
site**: it leaves by "DTC, EOR left Nelson Rd" and comes back by Nelson Road, Wellesley Road or a turn off High Street,
none of which fits the yard on Hermon Hill by the lights. By ROUTE_TEMPLATE_RULES section 2 it is used for roads and
junctions further out only (New Wanstead, Cambridge Park, the lights it names), never for the way out and back; Nelson
Road and Wellesley Road are not counted. Confirmed (both sources): High Street, Hollybush Hill, Hermon Hill, Snaresbrook
Road, Chigwell Road. Likely (one): New Wanstead, Cambridge Park, the Green Man Roundabout, and the lights at High Street
and Hermon Hill, High Street and Hollybush Hill, Hollybush Hill and New Wanstead, High Street and The Green. Spratt Hall
Road is named by neither.

**Start and finish.** In the centre's yard beside Devon House (51.580305, 0.023797), facing its way out on to Hermon
Hill, 35 m north-east of the High Street lights; the drive comes back up Hermon Hill from the lights and turns right
into the yard. The yard is gated and tagged private on the map (`osm-patches.json`: the tag is dropped in our copy and
the way named "Driving Test Centre"). *To confirm on site* that tests leave by this gate.

## High Street and Hollybush Hill (scene `wanstead-london-route-1`, 3.8 km)

Left out of the yard on to Hermon Hill, left at the lights on to High Street, down High Street past the zebra crossing
to the lights at The Green, right on to Cambridge Park, right into Spratt Hall Road, left at its end on to New Wanstead,
ahead at the Hollybush Hill lights to the Green Man Roundabout, all the way round it and back up Hollybush Hill, right
at the High Street lights, along High Street to the lights by the centre, left into Hermon Hill and right into the yard.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, left turn: the centre's way out on to Hermon Hill | A white car from the right (then on through the lights to New Wanstead) | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Zebra crossing: High Street by Grove Park | A pedestrian stepping on from the left | Interior mirror, slow; wait at the line; go on once they are across |
| 3 | Right turn across oncoming traffic: Cambridge Park into Spratt Hall Road | A silver car coming the other way | Mirrors, signal right, position; give way; look into the road, go |
| 4 | Pull up on New Wanstead | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights at a roundabout: Hollybush Hill on to the Green Man Roundabout, all the way round | Lights at red, then green | Mirrors, signal right, slow; wait at the line; look both ways, go |
| 7 | Pedestrian stepping out on Hollybush Hill | A pedestrian from the left | Interior mirror, give way; go on once they are across |
| 8 | Traffic lights, right turn: Hollybush Hill on to High Street | Lights at red, then green | Mirrors, signal right, slow; wait at the line; look both ways, go |

Examiner's directions, word for word: 1 "At the end of the road, turn left, please." 2 and 7 "Follow the road ahead,
please." 3 "Take the next road on the right, please." 4 "Pull up on the left at a convenient place, please." 5 "Move off
when you're ready, please." 6 "At the roundabout, go all the way round and back along Hollybush Hill, please." 8 "At the
traffic lights, turn right, please."

Challenge places (lat, lon): 1 at 51.580424, 0.023616; 2 at 51.577216, 0.026798; 3 at 51.574865, 0.026050;
4 at 51.575993, 0.019178; 5 at 51.575737, 0.018938; 6 at 51.572999, 0.016572; 7 at 51.577440, 0.017533;
8 at 51.581709, 0.020148.

**The mix**: emerging left (1), a zebra crossing (2), a right turn across oncoming traffic (3), the pull-up and move-off
pair (4, 5), the lights on to a large roundabout (6), someone stepping out (7), traffic lights with a right turn (8).
**Not here: a mini-roundabout and emerging right.** The scene's only mini-roundabout is 540 m west of Hollybush Hill, on roads the loop does not use; every
end of a side road on the loop is a left turn (the yard, Spratt Hall Road). The Green Man Roundabout is run by lights,
so its challenge is the lights at its Hollybush Hill entry, not a give way line.

**Why the roundabout.** On the map, New Wanstead joins Hollybush Hill southbound only, and Hollybush Hill southbound
cannot turn back into New Wanstead: the two roads meet again only by way of the Green Man Roundabout (on 4 of 10
recorded traces). Without it no loop from the yard reaches 2.7 km on the roads the evidence names. Spratt Hall Road is
one-way westbound at its New Wanstead end, which fixes the direction of the loop.

**Driven with no challenge** (too close to the ones beside them, or on the roundabout): the lights by the centre (left
on to High Street 40 m after the yard; left into Hermon Hill and right into the yard at the end), the right turn at The
Green lights (170 m before the turn into Spratt Hall Road), the left turn from Spratt Hall Road on to New Wanstead, the
Hollybush Hill and New Wanstead lights, and the lights on the roundabout itself. Between challenges 6 and 7 the car goes
round the roundabout and 500 m back up Hollybush Hill with nothing asked: about 1 km.

**Spratt Hall Road** has cars parked on both kerbs in the scene, with no room to meet traffic: background traffic is
kept off it from the right turn (3) until the car is on New Wanstead.

**The pull-up**: on New Wanstead south-west bound, about 27 m past Gordon Road (on the left) and 35 m before Chestnut Drive;
the bus stops are 85 m back on the other side and 100 m on.

### Checker

`node tools/centres/check_route.mjs wanstead-london-1`: 3.8 km; **75%** on confirmed or likely roads (Hollybush Hill
1,259 m, High Street 893 m, New Wanstead 404 m, Cambridge Park 172 m, Hermon Hill 73 m; Spratt Hall Road, 499 m, is not
named, and the roundabout's own 272 m and the yard are not counted); **4 of 8** at known junctions by its count (6 at
the Green Man Roundabout, 8 at the High Street lights at Hollybush Hill; 1, the yard's way out, 35 m from the High
Street lights at Hermon Hill; 3, whose direction is given just past the lights at The Green). Strictly at a named
junction: 6 and 8. Spacing met (the least 304 m). All rules met, with the review checks ("next road" wording, gaps
marked unsafe, the road user reaching the car's way).

### Drive

`ROUTES=wanstead-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules; the way planned clear of parked cars; the right answers; traffic patterns 4 and 14; Skip ahead), after the last change to the route. **Ready to list** (the main session adds the button and the shared files).

On the way: the first right-answers drive counted the car on the pavement where New Wanstead joins Hollybush Hill (the planned line clipped the corner of the island between the two): the line is now shifted 1.6 m to the left there, and 0.7 m where it joins Hollybush Hill and turning right into High Street.
