# Ten scenario sets for a centre, built by themselves

A set is written as data (`tools/routes/README.md`), on a map the centre already has: no new map files. One command does a list of centres from start to finish; `BRIEF.md` is what a helper with a list is told.

```sh
node tools/centres/sets/run.mjs --list 3/20 --out <scratch>/run      # makes, checks, drives, keeps what passes, a commit a centre; again: carries on
node tools/centres/sets/gather.mjs                                   # after merging: the files all centres share
```

One centre by hand, step by step:

```sh
node tools/centres/sets/build.mjs worksop --to 10 --out <scratch>/worksop      # makes the sets the centre is short of
node tools/centres/sets/put.mjs <scratch>/worksop                              # into content/sets, with the parked cars taken out
npm run sets
node tools/centres/sets/check.mjs worksop-3 worksop-4 [--part 1/3]             # every check; result in content/sets/results
```

## What the builder does

1. `centre.mjs`: the centre's map (its first set's scene), its sets so far, and the roads and junctions its evidence names.
2. `loops.mjs`: many ways round from where the first set starts to where it ends, 2.3 to 8.8 km, at least half on known roads.
3. `offers.mjs`: every scenario each way has room for, set up in full: where it is said, where the car waits, who comes and when. The faults reviewers found in the drafted routes are each a test here.
4. `choose.mjs`: the best eight (seven where eight do not fit): a varied mix, two at known junctions, nothing another set of the centre has, kinds the centre is short of first.
5. `judge.mjs`: the set against the map, then driven, whole and each scenario alone. A scenario that fails is taken out and another put in; one that fails twice is not used again; a corner the car cuts, or a stretch where it runs over a line, is not driven again. No `shifts` but the one in to the kerb to pull up, and the published route's own at a corner the car leaves the road at without it: the planner keeps the car in its lane.
6. `kinds.mjs`: the words. Every marking is one in the app already (`like`) with the names changed, and every direction one that is recorded.

No long rides: at most 120 s to the first question, 180 s between two and 120 s after the last is what `choose.mjs` aims for (`waits.mjs`). A set that has one longer is made all the same, and named: a warning in the builder's log and `long_waits` in its result.

`check.mjs` runs what a reader used to look for too: words that do not fit who and what is there (`word_reads`), or name what is behind the car (`passed_names`); a direction still being said as its question comes (`said_late`); a wait over the middle of the road (`over_at_line`); people crossing aslant (`crossing_way`); a missing give way line (`give_way`). Give it a whole centre at once: most of its tools then start once for all the sets.

What a set is made of follows the practice ladder: a question tests a decision, or is not asked. At red lights one thing is asked, to stop; at green only with someone still crossing; at a bus stop with room, whether to pass the bus or hold back for a car coming. No two of a kind in a row where the streets have others, and the kinds a centre's sets have had least of come first. `HELD` in `kinds.mjs` names kinds no set is given for now, and why.

What a person still reads: the pictures of every question (`tools/looks/README.md`), for what no number says, such as whoever is asked about hidden behind something.

A set not made: `--only 10 --seed 5 --ways 120` looks at other ways round.

`<scratch>/<centre>.log.json` has every try and why it failed. A scenario's key (the junction, the way through it, the road user) is what "the same scenario" means.

## Found in pictures and drives, and looked for now

Each was in a set that had passed every check, and has a case or a test that fails without what looks for it.

| What got through | Where it was | What finds it |
| --- | --- | --- |
| The way takes a turn the map bans for cars: the road graph (`graphOf` in `loops.mjs`) knows no turn restrictions, nor those over a short piece of road between | Several sets | `loops.mjs` has no such turn as a way on, and drops a way round that makes one over a short piece of road between; `check.mjs` asks `banned_turns.mjs` |
| The car waits to turn far short of the opening, on a bend: no road beside it to be seen | Oxford Cowley 3 (25 m), Irvine 2 (36 m), Sunderland 2 (32 m) | `fair.mjs`: over 20 m from the wait to the road turned into |
| "Give way line" said at a STOP line | Oswestry 4 | `offers.mjs` makes none at a STOP line (it was never told which lines are: `mouthsOf`); `fair.mjs` for any set |
| Two people step out at one place in one set | Omagh 3 (4 m apart, from either side) | `choose.mjs` keeps two of a kind 60 m apart in a set; `fair.mjs` refuses them under 20 m |
| The other car's path turns too sharply at one point, on to a mini-roundabout: it snaps round on the spot | Lerwick 3 and 6 (114 degrees in 3 m) | `fair.mjs`: over 95 degrees within 3 m |
| It pulls up in a crossroads, in the gap between the two halves of a dual carriageway | Crawley 2 (Horsham Road, 4 m from the edge of the road across, which has no name) | `fair.mjs`: under 10 m to the edge of any road across, one the map has below a bridge too (the picture has them level) |
| The question comes with the other car still far off, small in the picture | Bedford 3, Lowestoft 5 (right turns) | `fair.mjs`: over 35 m across the oncoming lane, over 42 m at any other turn, from where the app asks it (`asked.mjs`), not from where it is written |
| The person still crossing on green is beside the car, walking away | Loughborough 5 (1.4 m to the side) | `judge.mjs`, as it drives: over 1 m from the car's middle and walking away |
| Everyday traffic stands between the car and what the question is about | Widnes 6 (a bus before the parked van) | `judge.mjs`, as it drives with traffic: the test drive says who is in front (`decisionDrive.ts`, `inFront`), and it is a fault |
| A "meeting" question is asked 6 m before the stop: held up a little, the car is standing | Grantham Somerby 5 and 6, Lowestoft 6 | `judge.mjs`, as it drives: a question on the move asked at under 1.5 m/s is a fault. (The distance stays: from further back the other car was a speck.) |
| After `reopen.mjs --without`, a run on a commit where the centre is finished still takes those sets for there: one set fewer, the later ones numbered up | Seen by list 02 | `run.mjs` stops there and says which commit to work on |
| `review_sheet.mjs` looks for the direction said no more than 2,500 m ahead | Seen by list 02 | It places each direction as the app does (`placeRoutePoints`), however long the gap |
| (Wasted tries, no fault let through) A turn where the car would stand too near the middle, or behind the line, is tried again with each kind of road user there | Maidstone (one place, four tries) | `build.mjs`: every kind at that turn is given up at once (`sameTurn`) |
| At "go", a car in the lane joined that turns off 12 to 20 m short of the car is let through: nobody at the line can know that it will | Omagh 3 | `atGo.mjs`: one in that very lane counts though it turns off up to 22 m short |
| (Refused, no fault) At "go", a car out of the road opposite counts though it has a give way line still to come and the learner has not | Dorchester 6 | `atGo.mjs` knows the give way and stop lines: one with a line still to come does not count where the learner has none |
| The edge of a quiet circle stops an everyday car halfway round the corner into the other car's road, in that car's lane: nose to nose, 50 s and more | Inverness 3, Yeading 2 | `remedies.mjs`, in the build: after such a stand the other car sets off 45 m later, twice at the most; the drive then judges it (Inverness 3 and Yeading 2 as they were: cured so) |
| An everyday vehicle leads the learner to a parked van or a stopped bus and stands there between the two | Cardigan 5, Monmouth 4 | `judge.mjs` refuses it; `remedies.mjs` then keeps the road ahead clear from 640 m back (Cardigan 5 as it was: cured so in 14 and in the app's own pattern) |
| The same, practised by itself: a bus stood beside the learner and before the van, the question asked at a stand though meant on the move. Seen in the app, in no whole drive and not in the pattern the app begins with | Cookstown 2 | `straights.mjs` practises every scenario that is no turn by itself, in six patterns (`inSight.mjs`): found in 8 of 15 |
| At a mini-roundabout, one with priority from the right comes just as "go" is asked: the app lets it through, as it would be past in time | Grantham 4 (New Beacon Road) | `atGo.mjs` refuses it; `remedies.mjs` then keeps the road on the right clear for 130 m, then 235 m (Grantham 4 as it was: cured so in 4 and 14) |
| Practised by itself with traffic, a scenario asks "go" late with a car close by, or takes a minute or more to come | Southampton Maybush 4, Oxford Cowley 3 | `build.mjs --traffic` practises each turn by itself in three patterns: who is near at "go" (`atGo.mjs`), and over 55 s until it is asked (`comesLate`) |
| At a pull-up and move-off the circle kept clear is too small on a busy street: traffic stands close as the car moves off | Seen on the arrival pages | `offers.mjs`: 48 m round the kerb at both (`AT_KERB`) |
| Two lanes one way before a question: everyday traffic stands beside the car | Seen on the arrival pages | `offers.mjs`: the last 80 m of both lanes kept clear, from 250 m before (`TWO_LANES`) |
| An exit of a roundabout counts as another scenario than the next exit of it | Lichfield 4 | `number.mjs` (`askOf`): the kind, the turn, who is met and the give way line, whichever exit; in `build.mjs` between the sets of a run, in `choose.mjs` within one |
| Cars parked just past a junction leave room for one: a queue there, or a car round them into a question's own | Lowestoft 4, Leicester Wigston 3 | `parkedPast.mjs`, asked by `judge.mjs` where a drive with traffic stands too long or touches: it names them, and `build.mjs` drives the set once more without them. Not by the map alone: Leicester Wigston 3 goes by 65 such cars, two of them mattered (as it was: refused, both named, and right without them). Lowestoft 4 as it was passes in 4 and 14 on today's traffic |

## Known gaps

None that has no check, of those found up to 29 December 2026. A new one goes here first: what gets through, in which set, and the check that would find it. It moves to the table above with a case or a test that fails without that check.

"Go" with an everyday car close (Wellingborough 4, Grantham Somerby 5, Cardigan 4 and 5) is looked for now: `atGo.mjs`, in the builder's traffic drives, and `turns.mjs` for each turn practised by itself, where it shows most.

A car of the set on its way through the very place where Skip ahead puts the learner down (Birmingham Kingstanding 5, as it first was) is looked for too, on the planned way before any drive: `skipAhead.mjs`. Mend it by ending that car's path sooner, or on another road. Where drives with the button watched show nobody near, write it into `skipDriven.json` (set, scenario, what the plan said, the nearest, the commit): it is let through as long as the plan says the same. So is a parked van of the set before somebody another of its questions is about (Bradford Thornbury 3): `hidden`, in `stand_clear.mjs`.
