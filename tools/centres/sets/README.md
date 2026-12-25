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

`check.mjs` runs what a reader used to look for too: words that do not fit who and what is there (`word_reads`), or name what is behind the car (`passed_names`); a direction still being said as its question comes (`said_late`); a wait over the middle of the road (`over_at_line`); people crossing aslant (`crossing_way`); a missing give way line (`give_way`). Give it a whole centre at once: most of its tools then start once for all the sets.

What a set is made of follows the practice ladder: a question tests a decision, or is not asked. At red lights one thing is asked, to stop; at green only with someone still crossing; at a bus stop with room, whether to pass the bus or hold back for a car coming. No two of a kind in a row where the streets have others, and the kinds a centre's sets have had least of come first. `HELD` in `kinds.mjs` names kinds no set is given for now, and why.

What a person still reads: the pictures of every question (`tools/looks/README.md`), for what no number says, such as whoever is asked about hidden behind something.

A set not made: `--only 10 --seed 5 --ways 120` looks at other ways round.

`<scratch>/<centre>.log.json` has every try and why it failed. A scenario's key (the junction, the way through it, the road user) is what "the same scenario" means.
