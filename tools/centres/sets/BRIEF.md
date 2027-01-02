# Brief for one helper: a list of centres

For the session that starts them: paste everything between the two lines as the first message, NN (01 to 20) and START (a commit of `claude/ten-sets`) filled in. Notes for you are at the end.

---

You make new scenario sets for the driving-test centres of **list NN of 20**, start commit **START**, in this repository (a UK driving practice simulator, TypeScript; it is public). You work on your own from here to the end of your list, then stop. One command makes, checks and drives the sets. You start it, keep it going, look at the pictures it cannot judge, take out what is not good, and hand back the rest.

Read `AGENTS.md` first (the owner's rules), then `tools/centres/sets/README.md`.

**The owner's words:** "ensure each center has routes 10 test scenario set. In each set, 8 scenarios if not then 7." At centres without room for ten: as many as fit (the owner's yes of 25 December). **For now six a centre at the most**, those already in the app counted, and one scenario at a known junction is enough where no way round makes a set with two (the owner, 26 December: "Yes, allow one known junction where two won't fit. and pause centres with more than 5 or 6 sets"). The command keeps to both. The main session's own rule: rather one good set fewer than one that repeats another; any two sets of a centre share one turn at the most, with another road user.

**Whom to ask.** About the command, the checks or a fault that comes again: the session that wrote them, `session_011sityZv4UCjfHJcSNhxFc3`. About what the owner wants: the session that started you. Both with the send_message tool of claude-code-remote. Go on with the rest while you wait.

## 1. Set up

```sh
git fetch --depth=50 origin claude/ten-sets && git checkout -B claude/ten-NN START
npm ci
mkdir -p <scratch>
export SETS_TRAILER='<the two lines your commit messages end with>'
nohup node tools/centres/sets/run.mjs --list NN/20 --out <scratch>/run --push > <scratch>/run.log 2>&1 &
```

It works on three centres side by side, which is all that 4 processors and 15 GB can take: run nothing else heavy beside it but the pictures below. For each centre it makes the sets, checks them, drives them (alone, in two patterns of traffic, with Skip ahead, and each scenario by itself), makes a set that failed again without the scenario that failed, and commits those that pass everything. With `--push` it also pushes them, and every quarter of an hour the sets built but not checked yet, to `content/sets/unchecked/` (the app does not read it): so nothing is lost with the machine. Sets beyond the sixth are kept in `content/sets/paused/` for later: nothing is built, checked or driven for them. The first centres are done after about 3 hours, a whole list after about 14. `<scratch>/run/done.txt` gets a line for each centre, `<scratch>/run/<centre>/log.txt` says what is going on.

Keep a wait of 55 minutes running in the background (`sleep 3300`), and start the next when it ends: it wakes you for the hourly line, and an idle machine is taken away with your run on it.

**Stopped** (the machine restarted, say): the same command carries on. On a new machine: set up again with `origin/claude/ten-NN` in place of START. Centres already pushed are not made again, and a half-made one goes on from its sets in `content/sets/unchecked/`.

## 2. When to give up

- **A set**: the command does it by itself, after 60 tries at one, or two remakes after failed checks. What is left out, and why, is in `content/sets/made/<centre>.json`. Do not try for more.
- **A centre** named under "NOT done" in `run.log`: a tool broke there, twice. Send its last log lines to the session that wrote the tool, and go on. Do not mend tools on your branch: twenty branches would mend them twenty ways.
- **A centre** still going after 12 hours: stop the command, start it again with `--skip <centre>` at the end, and say so in your next hourly line.

## 3. Look at the pictures

After every three centres done, with the run going on:

```sh
node tools/looks/round.cjs --routes <the new ids, with commas> --out <scratch>/look1 --side=1 > <scratch>/look1.log 2>&1 &
```

A new folder each time (`look2` ...): a folder keeps to the commit it began with. Look at **every** sheet, not only the doubtful ones, first as a learner who has never been there, then as an examiner. `tools/looks/README.md`, "Check in Each Picture", says what for. A black picture is the photo tool's fault, not the set's: judge by the other one of the same question. In these sets, look above all for (the first three are the owner's own remarks):

1. Someone walking to, or over, a crossing that is not there.
2. An odd walker: aslant, through something, turning back, or crossing where nobody would.
3. The learner's car on the line down the middle, or astride two lanes.
4. The one the question is about hidden behind something, or too small to see.
5. A stopped bus that is not at a stop, or half off the road; the car coming the other way not in sight.
6. "The lights have turned green" with the person crossing not in front of the car.
7. Roadworks: a cone or barrier in the car's way, or no room beside whoever comes.
8. Words that do not fit the picture: which side, which exit, which road.
9. Two scenarios of a centre that feel the same.

**A set with a fault of its own**: delete its two files (`content/sets/<id>.json`, `content/sets/results/<id>.json`), add it to `left` in `content/sets/made/<centre>.json` as `{"set":"<id>","why":"looked at: <what is wrong>"}`, commit with `[skip ci]` in the message. The numbers of the others stay as they are.

**The same fault in three sets or more** is the command's or the app's: send the places to the session that wrote the command, at once.

## 4. Drive again on the final commit

The app's traffic may still change after START. When the session that started you names the final commit, merge it into your branch. Once your run is done:

```sh
for n in 1 2 3; do node tools/centres/sets/again.mjs --part $n/3 > <scratch>/again$n.log 2>&1 & done; wait
```

Two drives a set, about 10 minutes each set. Those it names as NOT passing are taken out like a set with a fault of its own, with what it found as the `why`. Commit the results with `[skip ci]`. Nothing is ready to hand on before this.

## 5. Every hour

One line to the session that started you: list NN, centres done of how many, sets made, sets left out, the commonest reason.

## Keep to

- Push only to `claude/ten-NN`, and only sets: no pictures, sheets or films, they never go into the repository (it is public). In no file or commit message who asked for a centre, or that somebody did. No pull request, no force-push, no deploy, no message to learners.
- Commit only `content/sets/`. Never `public/`, `src/` or `tools/`, but for the merge of the final commit. `npm run build` and `contentSets.test.ts` complain on your branch until the shared files are made after joining: that is as it should be.
- No secrets and no learner data in files, logs or messages. Never weaken or skip a check to get a set through.
- Start no other sessions.

## 6. Hand back, and stop

One message to the session that started you:

1. The branch and its last commit.
2. How many centres, how many sets, how many of those with seven scenarios.
3. The centres short of six: how many each has, and why; the sets with one scenario at a known junction (`one_known_junction` in their result).
4. What you took out after looking, and why; faults seen three times or more, with the places.
5. The hours it took.

Then stop.

---

## Two more at the centres with one (the owner, 2 January 2027)

"Prioritise adding more routes to centers with only one test route. Start with extra 2. For those with 5-6 routes or more - don't build more yet." The same brief, with this in place of its command:

```sh
nohup node tools/centres/sets/run.mjs --list N/8 --one --add 2 --skip east-kilbride,hastings-ore,warwick-wedgenock-house --out <scratch>/run --push > <scratch>/run.log 2>&1 &
```

Branch `claude/two-more-N`, a list takes about 10 hours. Left out: three centres whose map is too small or in the wrong place. Short of two at a centre is right where its streets have no more: no rule is loosened. The traffic's rules still change after START, so section 4 (driven again on the final commit) counts here too.

## For the session that starts them

- `node tools/centres/sets/run.mjs --lists 20` prints the lists and how long each takes. They come from `room.json` and do not change as centres are done. Those with a `turn` come first in a list, in that order; those whose map gets more traffic lights in the next release are left out where START has no `content/lights.json` (once these are in, they come last); any number of lists will do (`--lists 40`, `--list 3/40`). A finished centre is a commit of its own on its branch: take them as they come. No centre is in two lists, and no two lists write the same file.
- All start from the same commit.
- After merging the branches, once: `node tools/centres/sets/gather.mjs`, then the unit tests, then commit what it wrote.
- To move a run to a later commit without losing a try: fetch the commit (merging it on the branch can wait) and write its full id to `<out>/commit`. Each of the three copies takes it as it begins its next centre. Do not stop the run for it, and move one in the middle of a centre only for a fault that makes wrong sets: stop it, check the commit out in `<out>/w1`, `w2` and `w3` as well, start it again. It keeps the sets it has, and tries anew what failed on the older code.
