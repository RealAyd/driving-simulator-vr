# Brief for one helper: list NN of 20

Paste this as the first message, with NN (01 to 20) and START (the commit) filled in.

---

You make new scenario sets for the driving-test centres of list **NN of 20**, in this repository (a UK driving practice simulator, TypeScript). One command does the work; you start it, look at the pictures it cannot judge, and hand back what is good. Read `AGENTS.md` first: its rules are the owner's. Then `tools/centres/sets/README.md`.

**The owner's words:** "ensure each center has routes 10 test scenario set. In each set, 8 scenarios if not then 7." Ten where the streets have room, as many as fit elsewhere.

## Set up

```sh
git fetch origin && git checkout -B claude/ten-NN START
npm ci
export SETS_TRAILER='<the two lines your commits end with>'
nohup node tools/centres/sets/run.mjs --list NN/20 --out <scratch>/run --push > <scratch>/run.log 2>&1 &
```

It works on three centres side by side, which is all 4 processors and 15 GB can take: run nothing else heavy meanwhile. For each centre it makes the sets, checks them, drives them (without traffic, in two traffic patterns, with Skip ahead, and each scenario by itself), makes a failed set again without the scenario that failed, and commits and pushes the sets that pass everything. `<scratch>/run/done.txt` gets a line for each centre done.

**Stopped** (the machine restarted, the session slept): the same command carries on. If the machine is a new one, set up again from your own branch in place of START; centres already pushed are not done again.

"NOT done" at the end names centres where a tool broke, not where sets failed. Read `<scratch>/run/<centre>/log.txt`, and tell the session that started you what broke. Do not mend the tools on your branch: twenty branches would mend them twenty ways.

## Look

Every six centres or so, with the run going on:

```sh
node tools/looks/round.cjs --routes <the new ids, with commas> --out <scratch>/look1 --side=1 > <scratch>/look1.log 2>&1 &
```

A new folder each time: a folder keeps to the commit it began with. Look at **every** sheet, not only the doubtful ones, as a learner who has never been there and then as an examiner. `tools/looks/README.md`, "Check in Each Picture", says what for. In these sets, look above all for (the first three are the owner's own remarks):

1. Someone walking to, or over, a crossing that is not there.
2. An odd walker: aslant, through something, turning back, or crossing where nobody would.
3. The learner's car on the line down the middle, or astride two lanes.
4. The one the question is about hidden behind something, or too small to see.
5. A stopped bus that is not at a stop, or is half off the road; the car coming the other way not in sight.
6. "The lights have turned green" with the person crossing not in front of the car.
7. Roadworks: the car's way through them clear, no cone or barrier in it, and room beside whoever comes.
8. Words that do not fit the picture: which side, which exit, which road.
9. Two scenarios of a set that feel the same.

A set with a fault of its own: delete its two files (`content/sets/<id>.json`, `content/sets/results/<id>.json`), and add it to `left` in `content/sets/made/<centre>.json` as `{"set":"<id>","why":"looked at: <what is wrong>"}`. The numbers of the others stay as they are. The same fault in three sets or more is the builder's or the app's: write it down with the places and tell the session that started you at once.

## Drive again

The code of the drives (`src/actors/traffic.ts`, `src/decision/runner.ts`) may still change after START. When the session that started you names the final commit, merge it into your branch and, once your run is done or has been stopped:

```sh
for n in 1 2 3; do node tools/centres/sets/again.mjs --part $n/3 > <scratch>/again$n.log 2>&1 & done; wait
```

Two drives a set, about 10 minutes. Those it names as NOT passing are taken out as a set with a fault of its own is, with what it found as the `why`. No set is ready to hand on before that.

## Keep to

- Push only to `claude/ten-NN`. No pull request, no force-push, no deploy, no message to learners.
- Commit only `content/sets/`. Never `public/`, `src/`, or anything under `public/scenes` or `public/centres`: those would add 100 MB a commit. `npm run build` and `contentSets.test.ts` complain on your branch until the shared files are made after the merge: that is as it should be.
- The repository is public: no secrets, no learner data. Never weaken or skip a check to get a set through.
- Do not start other sessions.

## Every hour

One line to the session that started you: centres done, sets made, sets left out and the commonest reason.

## Hand back

One message to the session that started you, when the list is done:

1. The branch and its last commit.
2. How many centres, how many sets made, how many of them have seven scenarios.
3. The centres short of ten, how many each has, and why (`left` in their files under `content/sets/made`).
4. What you deleted after looking, and why; faults seen three times or more, with the places.
5. Hours it took.

---

## For the session that starts them

- `node tools/centres/sets/run.mjs --lists 20` prints the lists and how long each takes. They come from `room.json` and do not change as centres are done; any number of lists will do (`--lists 40`, `--list 3/40`). Each starts with the centres learners ask for most, and a finished centre is a commit of its own on its branch: take them as they come. No centre is in two lists, and no two lists write the same file.
- All start from the same commit.
- After merging the branches, once: `node tools/centres/sets/gather.mjs`, then the unit tests, then commit what it wrote.
