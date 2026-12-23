# Kirkcaldy decision route

**Evidence weak: 50% of the length is on traced roads (under 60%), from one source with 25 traces.**

One "Decisions only" practice route (the build-all order, 22 December 2026, row 122) from the Kirkcaldy test centre,
10 Randolph Place, Kirkcaldy, Fife KY1 2YX (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/kirkcaldy-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Randolph Place and Randolph Road 25,
Gallatown Roundabout 15, Dysart Road, Townhead and Wester Bogie Road 14, Abbotshall Road and Chapel Level 13). So
every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are
closed to robots and were not read. Of the eight, only Randolph Place, Randolph Road and the Gallatown Roundabout are
inside the scene; Rosslyn Street, which the route also uses, is not among them. fskdriving.co.uk has no page for this
centre; no YouTube route video was read.

**Start and finish.** The test centre's own way in from Randolph Place (56.138309, -3.125584), named "Driving Test
Centre" in `osm-patches.json`; the drive ends back inside it (56.138479, -3.125342).

## Randolph Road and Rosslyn Street (scene `kirkcaldy-route-1`, 2.7 km)

Right out of the test centre, left at the small roundabout on to Randolph Road, over the signal crossing, the first
exit at the Gallatown Roundabout on to Rosslyn Street, right into Oswald Road, left into School Lane, right along
Miller Street, left along Pottery Street, left on to Rosslyn Street, right at the mini-roundabout into Windmill Road, left into Randolph
Place and along it, and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging right on to Randolph Place | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left turn: Randolph Road at the Gallatown Roundabout, first exit, on to Rosslyn Street | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Right turn across oncoming traffic: Rosslyn Street into Oswald Road | A black car coming along Rosslyn Street | Mirrors, signal right; wait; check in, go |
| 4 | Pedestrian stepping out: Miller Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian crossing (signals): Rosslyn Street | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 6 | Pull up on Randolph Place | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Randolph Place into the test centre | An orange car coming along Randolph Place | Mirrors, signal right; wait; check in, go |

**The mix**: emerging right out of the test centre (1), a roundabout (2), right turns across oncoming traffic (3, 8),
a pedestrian stepping out between parked cars (4), a signal crossing (5) and the pull-up and move-off pair (6, 7).
**Not here: traffic lights, a mini-roundabout challenge and emerging left**: the scene's signals are all crossings (no
junction has lights); the Windmill Road mini-roundabout and the left turn out of Pottery Street are driven through
without a challenge (each is within 300 m of one).

**Why this loop.** The shortest loop on the traced roads (Randolph Road, the Gallatown Roundabout, Rosslyn Street,
Windmill Road and back up Randolph Place) is 1.9 km, 72% on traced roads, but holds only seven challenges 300 m apart.
The 0.8 km added by Oswald Road, Miller Street and Pottery Street makes room for the eighth and brings the share down
to 50%, the bar. Other ways round were worse: by Bandon Avenue and Tower Terrace 48%, by Kingslaw Avenue 46 to 49%;
the planner will not turn back at the Standing Stane Road roundabout.

**Known junctions** (3 of 8): the test centre's way out (1) and way in (8), on Randolph Place, which every trace uses
(*our reading*), and the Gallatown Roundabout (2), named on 15 of 25 traces.

**Real layout.** At the Gallatown Roundabout the car comes in from Randolph Road: Rosslyn Street is the first exit.
The white car comes round from the A921 arm on the right and leaves by Rosslyn Street too.

**Challenge positions** (lat, lon): 1 56.138234, -3.125713; 2 56.136854, -3.131836; 3 56.134714, -3.131893;
4 56.133391, -3.135153; 5 56.132705, -3.132558; 6 and 7 56.134262, -3.125705; 8 56.138135, -3.125756.

### Checker

`node tools/centres/check_route.mjs kirkcaldy-1`: 2.7 km; **50%** on likely roads (Randolph Place 947 m, Randolph
Road 367 m, Gallatown Roundabout 15 m); 3 of 8 at known junctions; spacing met (closest 301 m, the pull-up and
move-off pair aside); the review checks pass (gaps of 2.6 to 3.0 s where going is marked dangerous). All rules met.

### Drive

`ROUTES=kirkcaldy-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.** Before the pull-up was moved (Review corrections, below) Skip ahead failed: a
background car passed 0.22 m from the car standing on Randolph Place (the limit is 0.25 m).

Fixed on the way (in the route): the car's line eased 1.0 m left coming on to the small roundabout by the test centre
and 0.5 m right leaving it (the planned lane passed 0.6 m from the splitter island's bollard; the engine's roundabout
lane path is a known limit, and the margin left is small: at 0.9 m the car touched the bollard in traffic pattern 4,
at 1.15 m a wheel touched the pavement); 0.5 m right round the corner from Miller Street into Pottery Street and
0.6 m right at the Windmill Road mini-roundabout (a wheel on the pavement, a speed-limit sign post); the Rosslyn
Street crossing's stop point set 5.6 m before its own stop line, which is 3 m before the crossing here; quiet circles
at the School Lane corner, at the Randolph Place junction and along Randolph Place before the pull-up (a cyclist and
the car gave way to each other at School Lane; on Randolph Place oncoming traffic squeezed past the car between the
parked cars).

No new examiner sentences: every instruction is one already recorded.

## Review corrections (22 December 2026)

Challenge 1: the white car is now past the learner when the last stage says it has gone by (it was 12 m short). Challenges 6 and 7: the pull-up stops 8 m sooner, 20 m from the middle of the Randolph Place junction and on the straight before its bend.

The drive test now stands the parked cars where the app does (it had another set). The cars met on Randolph Place and the cyclist drive out round the cars parked there, and the car's own line is 0.3 m further left past two cars parked by School Lane.
