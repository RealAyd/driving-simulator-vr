# Huddersfield decision routes

Two "Decisions only" practice routes (a Premium request; two routes per centre, the owner's rule) from the
Huddersfield test centre at the Chestnut Centre, 2A Chestnut Street, Sheepridge, Huddersfield HD2 1HJ (DVSA's
postcode; gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/huddersfield-evidence.json`, December 2026.
Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** Older pages give Waverley House, Waverley Road HD1 5NA (or Leeds Road HD1 6QQ). That was the centre until
2021; DVSA then moved tests to a temporary site at Cedar Court Hotel, Ainley Top (bulletins of 21 April 2021 and 11
November 2022), and the current listings and DVSA's postcode give the Chestnut Centre, HD2 1HJ, with a car park for
candidates. OpenStreetMap has the Chestnut Centre (way 129722838) on the corner of Sheepridge Road and Chestnut
Street, 100 m west of the position we were given. The car park is not on the map, so both routes start and finish on
Chestnut Street outside the centre. *To confirm: where tests start and finish (the car park's way out).*

**Evidence.** One usable source: an undated fifteen-route list (drivingtesttips.biz), copied road for road by a second
site (counted once). Its routes leave from the old centre off Portland Street, in the town centre, so they count for
roads further out only, never for leaving and returning. The routes it runs out to the north-east give 10 likely
roads and 7 likely junctions near the current centre; nothing is confirmed.

## Bradley Boulevard and Fartown Green Road (scene `huddersfield-route-1`, 3.5 km)

Right out of Chestnut Street on to Sheepridge Road, left up Wiggan Lane and New House Road, Bradley Boulevard (pulling
up and moving off), ahead at the Ashbrow Road mini-roundabout, Ashbrow Road, left at its end on to Bradford Road
(A641), left at the Fartown Green Road lights over the pedestrian crossing, Fartown Green Road, first exit at the
Alder Street mini-roundabout up Woodhouse Hill, Sheepridge Road, and right back into Chestnut Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: right out of Chestnut Street on to Sheepridge Road | A white car coming down Sheepridge Road from the right | Look right, signal right, give way; look right and left, go |
| 2 | Pull up on Bradley Boulevard | A cyclist behind | Mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Mini-roundabout, ahead: Bradley Boulevard at Ashbrow Road, second exit | A red car waiting at Ashbrow Road (east), on the left; nothing from the right | Interior mirror, no signal, look right, go without stopping |
| 5 | Emerging, turn left: Ashbrow Road on to Bradford Road (A641, one way, 40 mph) | A grey car coming down Bradford Road from the right | Look right, signal left, give way; look right again, go |
| 6 | Traffic lights and pedestrian crossing, left turn: Bradford Road on to Fartown Green Road | Red; a pedestrian on the crossing just past the stop line | Mirrors, signal left, slow down, wait at the line; check, go on green |
| 7 | Mini-roundabout, left turn: Fartown Green Road at Alder Street, first exit up Woodhouse Hill | A blue car from Alder Street, on the right, going round in front | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Right turn across oncoming traffic: Sheepridge Road into Chestnut Street | A black car coming down Sheepridge Road | Mirrors, signal, position; wait; look into Chestnut Street, go |

**Waiting is right** at the first decision of every challenge but the pull-up and the Ashbrow Road mini-roundabout,
where going is right and stopping is the fault; going is right at the second decision, once the way is clear.

**The mix** (rule 4): traffic lights and a pedestrian crossing (6), two mini-roundabouts (4 ahead, 7 left), emerging
right (1) and left (5), a right turn across oncoming traffic (8) and the pull-up and move-off pair (2, 3). **No large
roundabout**: the nearest, Bradley Bar on Bradford Road, is 1.2 km north-west of the centre, past every road the evidence
names near it on this side; route 2 has the Bradford Road roundabout.

**Pull-up.** Bradley Boulevard, past Sheepridge Grove (36 m on, on the right) and 67 m past the Sheepridge Grove bus
stop on the car's side, 30 m short of the next car parked there (no side road on the left on the way to the stop, so
"stop past / at the junction" is not asked: `tools/centres/pull_up_junctions.mjs`).

**Known junctions** (2 of 8, the bar): the Bradford Road / Fartown Green Road lights (6) and the Fartown Green Road /
Woodhouse Hill / Alder Street mini-roundabout (7). The way out and back (1, 8) are at the current centre, which the
evidence (from the old site) cannot name.

### Checker

`node tools/centres/check_route.mjs huddersfield-1`: 3.5 km; **80%** on likely roads (Bradley Boulevard 680 m,
Bradford Road 627 m, Woodhouse Hill 551 m, Fartown Green Road 395 m, Sheepridge Road 381 m, Wiggan Lane 169 m; Ashbrow
Road 367 m and New House Road 139 m are named by no source); **2 of 8 at known junctions** (6, 7); spacing met (closest
305 m, the pull-up and move-off pair aside); the mix lacks only a large roundabout (above). All rules met.

### Drives

`ROUTES=huddersfield-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6 pass**, first time (the authoring rules; the
planned way clear of parked cars; the right answers driven to a pass; with background traffic, patterns 4 and 14; with
Skip ahead pressed whenever offered). No tuning was needed beyond what was set from the map (`HOW_WE_BUILT_IT.md`).

## Long Hill Road and Bradford Road (scene `huddersfield-route-2`, 3.2 km)

Right out of Chestnut Street on to Sheepridge Road, left into Wiggan Lane, New House Road, right from Bradley Boulevard
into Long Hill Road, ahead at the Robin Hood Road mini-roundabout, left at the end of Long Hill Road on to Bradford
Road (A641), the second exit at the roundabout south of it, Bradford Road south, left into Ashbrow Road (pulling up and
moving off), ahead at the Bradley Boulevard mini-roundabout, Ashbrow Road, Sheepridge Road, and right back into
Chestnut Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: right out of Chestnut Street on to Sheepridge Road | A white car coming up Sheepridge Road from the left, in the lane the car joins | Look both ways, signal right, give way; look again, go |
| 2 | Left turn, someone crossing the side road: Sheepridge Road into Wiggan Lane | A pedestrian crossing the mouth of Wiggan Lane | Mirrors, signal left, slow down; give way; look into Wiggan Lane, go |
| 3 | Right turn across oncoming traffic: Bradley Boulevard into Long Hill Road | A grey car coming up Bradley Boulevard | Mirrors, signal, position; wait; look into Long Hill Road, go |
| 4 | Mini-roundabout, ahead: Long Hill Road at Robin Hood Road, second exit | A red car waiting at Robin Hood Road, on the left; nothing from the right | Interior mirror, no signal, look right, go without stopping |
| 5 | Roundabout, ahead, second exit (the Asda entrance is the first): Bradford Road (A641) south of Long Hill Road | A blue car coming round from the road by the shops, from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 6 | Pull up on Ashbrow Road | A cyclist behind | Mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn, someone crossing the side road: Sheepridge Road into Chestnut Street | A pedestrian crossing the mouth of Chestnut Street | Mirrors, signal, position; wait; look into Chestnut Street, go |

**Waiting is right** at the first decision of every challenge but the pull-up and the Robin Hood Road mini-roundabout,
where going is right and stopping is the fault.

**The mix** (rule 4): a roundabout (5, which route 1 lacks), a mini-roundabout (4), emerging right (1), right turns
across oncoming traffic and into a road someone is crossing (3, 8), a left turn over someone crossing (2) and the
pull-up and move-off pair (6, 7). **Not on this route**: traffic lights, a pedestrian crossing and emerging left, all
on route 1 (its 5 and 6). Bradford Road's puffin crossing is 60 m past the roundabout and the end of Long Hill Road
(emerging left, likely) 140 m before it: under the 300 m spacing, so the roundabout, a likely junction that route 1
does not have, was chosen.

**Pull-up.** Ashbrow Road, 137 m past the Central Avenue bus stop, 27 m past the last car parked on the car's side and
33 m short of the Ashbrow Road branch on the left (no bus stop, side road or parked car within 25 m).

**Shared with route 1, and what is new there.** The way out (route 1: a car from the right; here a car from the left,
in the lane joined); Sheepridge Road and Wiggan Lane (route 1 drives them; here the Wiggan Lane corner is a challenge);
Ashbrow Road the other way, and the Bradley Boulevard mini-roundabout from another arm (not challenges here); the way
back into Chestnut Street (route 1: an oncoming car; here someone crossing its mouth, nothing coming).

**Known junctions** (3 of 8): Sheepridge Road / Wiggan Lane (2), Bradley Boulevard / Long Hill Road (3) and the
Bradford Road roundabout (5).

### Checker

`node tools/centres/check_route.mjs huddersfield-2`: 3.2 km; **67%** on likely roads (Long Hill Road 764 m, Bradford
Road 746 m, Sheepridge Road 390 m, Wiggan Lane 170 m, Bradley Boulevard 49 m; Ashbrow Road 728 m, New House Road 139 m
and Chestnut Street 125 m are named by no source); **3 of 8 at known junctions**; spacing met (closest 302 m, the
pull-up and move-off pair aside); the mix lacks lights, a crossing and emerging left (above). All rules met.

### Drives

`ROUTES=huddersfield-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6 pass**, first time (293 s; the same six checks as route 1). No tuning needed.
