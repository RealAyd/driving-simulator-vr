# How the Herne Bay routes were built

Batch 6, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Kettering and
Bletchley routes (`../kettering/HOW_WE_BUILT_IT.md`, `../bletchley/HOW_WE_BUILT_IT.md`). Judgement first
(`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it teaches
and for what the engine can drive as depicted. One route per centre, carrying as much of the mix as the area allows.

## 1. Find the centre as it is now

The evidence file gives Altira Business Park, Margate Road, Herne Bay, CT6 6GZ, from DVSA's centre data as quoted on a
pass-rate site (updated May 2026; 7.9 thousand tests in 2024-25, so it is open) and matched by two other pages. gov.uk's
centre finder opened but its postcode search could not be run from this machine: *to recheck on the gov.uk centre
finder*. OpenStreetMap has the building itself ("Herne Bay Test Centre", way 752286194) 165 m west-north-west of the
postcode's position, on the north side of The Boulevard, with its car park reached by a service road (way 88199914).
The centre moved here from Sea Street, in the town centre, in January 2009 (a local news report of that month). A DVSA
notice passed on by the Motor Schools Association moved car tests to 16 Reculver Road for ten days in January 2026;
that has passed. The service road was added to the scene by its id. The route starts on it, facing The Boulevard.

## 2. Read the evidence, then choose

`content/sources/pass2/herne-bay-evidence.json`: 0 confirmed and 91 likely roads plus 11 likely junctions, all from one
route-list publisher (drivingtesttips.biz; intensivelessons.co.uk copies it), whose lists all start and end at the old
centre on Sea Street. So they were not used for how the route leaves and returns; near the current site they name the
Margate Road flyover and its roundabouts, the Hunters Forstal Road mini-roundabout, Hunters Forstal Road, Kingsfield
Road and Mill Lane. The route copies none of them.

The choice: out by The Boulevard and the flyover to the roads south of the A299, round the loop Hunters Forstal Road,
Kingsfield Road, Mill Lane, Hunters Forstal Road, and back the same way (81% of the length on the evidence's roads).

What the map changed:

- **The way back ends on The Boulevard**, about 20 m short of the centre's way in: the planner runs a route on 80 m
  past its last junction, here the roundabout at the west end of The Boulevard.
- **The two roundabouts on the flyover have names**: Kent County Council's road closure notice of 15 November 2022 (as
  passed on by Herne and Broomfield Parish Council) closes the Margate Road Interchange "between the junctions of
  Willow Farm Way roundabout and The Boulevard roundabout". The challenges use them.
- **No traffic lights and no drawn crossing in reach** (lights 1.4 km away or more, the only zebra 1.9 km): the route
  goes without both (`ROUTES.md`).
- **The Boulevard roundabout (north of the flyover) is 230 m from the start**: driven through on the way out, a challenge on the way back.
  The Willow Farm Way roundabout (south of it) is a challenge on the way out and driven through on the way back; the mini-roundabout the other
  way round. Each is at least 300 m from the challenge before it.
- **The pull-up is on Hunters Forstal Road** east of Mill Lane: no cars are parked along it, so the cyclist has room to
  pass. Kingsfield Road has cars parked along it.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2500 m, 5 x 5 tiles), with the map fixes in
`osm-patches.json`, then the scene from it, 1.3 km square, centred 380 m south-west of the centre so the loop south of
the A299 is inside it:

```
python3 -I tools/centres/fetch_osm.py herne-bay.osm 51.36194 1.15002 2500 5 --patches content/packs/herne-bay/osm-patches.json
node tools/scenes/build_scene.mjs herne-bay-route-1 "Herne Bay" 51.360233 1.145272 650 herne-bay.osm 51.362793,1.148590 51.362643,1.148600 88199914,88199921,176870880
```

The map fixes (14 name tags, each with its reason in the file):

| Found | Fix |
|---|---|
| The planner would not leave the north roundabout on to the flyover: the flyover is short unnamed pieces, and the planner does not turn on to an unnamed road under 40 m | The flyover's nine ways named "Margate Road" (the lists call it the Margate Road fly-over; a Kent County Council road closure notice, the Margate Road Interchange) |
| The same for the link between the north roundabout and the roundabout at the west end of The Boulevard | Its five ways named "The Boulevard" |

*To confirm on the ground: what the signs call the flyover and the link.* The scene puts street name plates on named
roads, so these names are shown by the two roundabouts.

The roundabout at the west end of The Boulevard was first fixed by naming its ring "The Boulevard Roundabout" (the
engine had not found the ring: following one-way roads, it went round by the splitter-island pieces and found a loop
that is not round). That fix was taken out again: the name was made up, the scene stood six street name plates with it
round the roundabout, and the council's notice uses "The Boulevard roundabout" for the one 100 m south, north of the
flyover. With the link's pieces named, the ring is found without it (the ring's own pieces, all unnamed, are followed
first).

## 4. Plan the line, probe it, script the road users

As Kettering: the car's way planned through points on the scene's roads, a probe listing roads, roundabouts, kerbs and
street furniture by metres along it, and each road user's path planned on the scene's roads. The cyclist's is the car's
own lane on Hunters Forstal Road, 0.7 m left of its middle and eased out to 2.3 m right of it round the car pulled up
(2.7 m between them). The middle of each waited-for car's path is at least 2.3 m from the car's box where it waits
(the oncoming car on Hunters Forstal Road, in the next lane; 2.6 m at the south roundabout, 2.9 m at the mini-roundabout,
3.3 m at the way out, 4.9 m at Mill Lane, 5.7 m at the north roundabout). Every road user a pause waits for is set going
from close in, as the car comes to its stop, and each path ends soon after its moment. Stops at the roundabouts are
3.2 m outside each junction's disc (the car's nose a metre from the ring).

- **The pull-up** is between two pieces of street furniture on the left kerb, 30 m apart (the car's line is 0.4 m
  nearer the kerb only from just past the first), 41 m short of Hawe Farm Way.
- **Kingsfield Road** has cars parked on the side opposite the car's, so background traffic is kept off it until the
  car is at its far end (`quietUntil`). The direction for the turn into it is given at Gorse Lane, 240 m before (it is
  the first road on the right after the mini-roundabout), so the road is quiet from 390 m before the car turns in.
- **The hazard at the north roundabout** comes from The Boulevard's link and leaves by Margate Road to the west: a
  path to the A299's slip road could not be planned (short unnamed trunk links).

## 5. Drive it headless

`ROUTES=herne-bay-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (results in `ROUTES.md`).
Tuning from the first runs:

| Found | Fix |
|---|---|
| The car's box touched a street name plate's post, and its middle was off the carriageway for 10 steps, on the left turn at the roundabout at the west end of The Boulevard (135 m from the start): the plate was one of those the made-up ring name had put there, and the planned line, kept clear of it, ran along the ring's outer edge | The ring name taken out and the scene rebuilt (section 3): no plate, and the line is on the carriageway with nothing moved |
| The drive stood for good at the end of Kingsfield Road: the challenge named a road user that the route does not have (a slip in the route file) | The id corrected to the blue car's |
| The cyclist passed the car pulled up at 2.4 m (the least allowed is 2.2 m) | Its path eased out 0.3 m further: 2.7 m |
| Pattern 4: a background car that had come down Kingsfield Road stood at its mouth as the scene stopped for the right turn (in a junction in hand) | The direction for the turn given 240 m before it instead of 75 m, so Kingsfield Road is kept quiet from 390 m before the car is there |
| Pattern 4: a bus coming off the flyover and the car going on to it, where the flyover's two one-way arms meet by the north roundabout, each waited for the other until the jam was cleared (45 s) | The way from The Boulevard on to the flyover kept quiet until the car is on it (`quietUntil` on challenge 1), and the same spot on the way back (challenge 8) |
| Pattern 4: on the flyover's bridge the car and a car on the A299 under it stopped for each other, 0.37 m apart: the scene draws both roads on the ground | The A299 kept quiet while the car goes over (challenges 2 and 8; challenge 8's direction given before the bridge, 210 m from the roundabout, so that it is in hand by then). First as one circle over the crossing: that also held the flyover's own traffic, which queued beside the car's way back and stood it 45 s. Now two small circles on the A299, one each side of the flyover on each carriageway's way in |
| Skip ahead: a background car waiting at the end of Hunters Forstal Road was touched (0 m) by the car turning sharp left into it out of Mill Lane | The end of Hunters Forstal Road kept quiet until the car is round (`quietUntil` on challenge 4) |

## For the app, not this route

The scene builder marks the flyover's bridge as level 1, so it makes no junction with the A299, but everything is drawn
and driven on the ground: A299 traffic crosses the flyover's line, traffic and the car on different levels give way to
each other, and the drive tests' gap between the car and traffic ignores the level. The quiet circles above work round
it for this route. Bridges at a height, and levels in those checks, would be the fix.

## Route 2 (December 2026)

Built by `../ROUTE2_BUILD_BRIEF.md` the same way as route 1, with the same evidence and map fixes. The only way out is
route 1's (The Boulevard, its roundabout, the link, the flyover's north roundabout); from there route 2 goes north of
the A299, where route 1 goes south.

**Scene.** The same download (here half 2000 m, 4 x 4 tiles, the fixes applied), the scene 0.96 km square centred
350 m west and 300 m north of the postcode's position:

```
python3 -I tools/centres/fetch_osm.py herne-bay.osm 51.36194 1.15002 2000 4 --patches content/packs/herne-bay/osm-patches.json
node tools/scenes/build_scene.mjs herne-bay-route-2 "Herne Bay" 51.364635 1.144987 480 herne-bay.osm 51.362793,1.148590 51.362643,1.148600 88199914,88199921,176870880
```

161 roads, no lights, crossings or mini-roundabouts. Route 1's coordinates move to route 2's scene by (+19.8, +490).

**Road users.** Lane paths planned on the scene's roads (the cyclist along The Boulevard, the cyclist past the car
pulled up on Margate Road, eased 1.8 m out, the red car down Mickleburgh Hill, the green car down Mickleburgh Hill on to
Margate Road, the black car off the A299 slip road round the roundabout), and two along a road's centreline, 1.6 m to
the left, where the planner would not run them far enough (the white car on King Edward Avenue, the blue car up
Reculver Road past Grange Road).

**Drives.**

| Found | Fix |
|---|---|
| The cyclist on The Boulevard rode through cars parked on its north side (the authoring test) | Started past the first ones, and out round the next |
| The car stood still at the meeting's first pause, waiting for the white car | The white car set going 80 m before, not 20 m |
| With traffic (pattern 14), a car met the car face to face on Grange Road, narrow with cars parked, and crept past within 0.12 m | Grange Road kept quiet from the meeting until near its end (`quietUntil`, five circles) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.
