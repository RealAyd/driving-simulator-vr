# Guildford decision routes

One "Decisions only" practice route (route 1; route 2 later, by the owner's rule) from the Guildford test centre,
Slyfield Industrial Estate, off Moorfield Road, Guildford GU1 1SA (DVSA's postcode; gov.uk could not be opened from
this machine: *to recheck on the gov.uk centre finder*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/guildford-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Start and finish.** OpenStreetMap has the test station (node 939298476) at the position we were given, on a service
loop reached from Moorfield Road by one unnamed road (way 13979999). Both lists leave by turning left on to Moorfield
Road, so this route starts on the loop, facing the way out, and ends back on it. *To confirm: where tests start and
finish within the site.*

**Evidence.** An undated four-route list (drivingtesttips.biz) and the free part of a route app's page (three routes,
first ten directions each) are separate; both leave by Moorfield Road and Woking Road (A320), so those are confirmed,
with Jacobs Well Road, Clay Lane, Salt Box Road, Bellfields Road, Stoke Road and London Road. 8 confirmed and 25
likely roads; the test centre's way out and the Woodlands Road roundabout confirmed, the Moorfield Road lights likely.

## Moorfield Road and Woking Road (scene `guildford-route-1`, 3.1 km)

Out of the test centre, left on to Moorfield Road, left at the Woking Road lights over the toucan crossing, first exit
at the Woodlands Road roundabout, along Woodlands Road, right at the crossroads into Old Farm Road, pulling up and
moving off on Old Farm Road, right at its end into the Woking Road service road, right at its end on to Woking Road
(A320), ahead at the Woodlands Road roundabout, right at the Moorfield Road lights, and right back into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: left on to Moorfield Road | A white car coming along Moorfield Road from the right | Look right, signal left, give way; look right and left, go |
| 2 | Traffic lights and pedestrian crossing, left turn: Moorfield Road on to Woking Road | Red; a pedestrian on the toucan crossing | Mirrors, signal left, slow down, wait at the line; check, go on green |
| 3 | Right turn across oncoming traffic: Woodlands Road into Old Farm Road | A grey car coming along Slyfield Green, straight on over the crossroads | Mirrors, signal, position; wait; look into Old Farm Road, go |
| 4 | Pull up on Old Farm Road | A cyclist behind | Mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Every mirror and blind spot, wait; again, go |
| 6 | Emerging, turn right: the Woking Road service road on to Woking Road (A320) | A red car coming down Woking Road from the right | Look right, signal right, give way; look right and left, go |
| 7 | Roundabout, ahead: Woodlands Road roundabout from the south, second exit | A blue car coming round from Woodlands Road, from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Right turn across oncoming traffic: Moorfield Road into the test centre | A black car coming along Moorfield Road | Mirrors, signal, position; wait; look into the way in, go |

**Waiting is right** at the first decision of every challenge but the pull-up; going is right at the second, once the
way is clear (hesitating is the fault there).

**The mix** (rule 4): traffic lights and a pedestrian crossing (2, the toucan crossing at the Moorfield Road stop
line), a roundabout (7), emerging left (1) and right (6), right turns across oncoming traffic (3, 8) and the pull-up
and move-off pair (4, 5). **No mini-roundabout**: there is none on the evidence's roads in reach; the Woodlands Road
roundabout is small (the engine draws it as a mini-roundabout, 14 m across), and stands in for both.

**Pull-up.** Old Farm Road has cars parked on the far side from about 30 m past the stop; the stop is on the clear
stretch past Lock Road (Lock Road is behind the decision, so "stop past / at the junction" is not asked:
`tools/centres/pull_up_junctions.mjs`).

## Checker

`node tools/centres/check_route.mjs guildford-1`: 3.1 km; **73%** on confirmed or likely roads (Moorfield Road
1142 m, Woking Road 680 m, Woodlands Road 419 m; Old Farm Road 451 m is named by no source); **4 of 8 at known
junctions** (1, 2, 7, 8); spacing met (closest 302 m, the pull-up and move-off pair aside); the mix lacks only a
mini-roundabout (above). All rules met.

## Drives

`ROUTES=guildford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6 pass** (the authoring rules; the
planned way clear of parked cars; the right answers driven to a pass; with background traffic, patterns 4 and 14; with
Skip ahead pressed whenever offered). The tuning it took is in `HOW_WE_BUILT_IT.md`.

## For route 2 (variety, ROUTE_TEMPLATE_RULES section 5)

Route 1 already tests: the way out (left, car from the right); the Moorfield Road lights from Moorfield Road (red,
crossing, left); Woodlands Road at Old Farm Road (right turn, oncoming car); Old Farm Road (pull-up, cyclist); the
service road on to Woking Road (right, car from the right); the Woodlands Road roundabout from the south (ahead). Route
2 should go north (the lights right on to Woking Road, Jacobs Well Road and Clay Lane, both confirmed) or south (Woking
Road to the Bellfields Road roundabout and Stoke Road), and where it shares a place, test something new there.
