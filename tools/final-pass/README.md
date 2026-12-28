# The final pass

Everything there is to check, on one version, on GitHub's machines: every route driven four ways, the car's line, the words, the
lights and signs, the free drives, and the browser suite. `parts.mjs` lists it all.

What it finds, and only that, is then asked again of the version before and of the live one (`doubt.mjs`), and the report
(`report.mjs`) sorts it: new, there before, on the live version too. The live version is asked about the drives and the browser suite
only; it has none of the other checks.

To start one, write `.github/final-pass.txt` and push it to `claude/release-checks`, each version with all 40 characters:

```
commit <the version to check>
before <the version to compare with>
live <the version that is live>
only <a part's name, or some of it; | between several>
machines <how many at once; 14 without it>
routes <after a mend: only these sets, commas between; `all`: every drive, and nothing else>
checks <with routes: only these checks of them, commas between, as `drives`>
others <with routes: `yes`, every other set driven once, in pattern 4, to compare with a version already checked; `all`: in 14 and with Skip ahead too; `full`: the whole pass, these sets first; `code`: that, but of the checks only those that go through the drive's code; `rest`: those without any drive>
data <with `others`: the sets to ask the checks that read data only about>
```

Only `commit` has to be there. Without `before` or `live` nothing is asked again of that one. A new start whose commit message has
`[beside]` in it runs next to the one before instead of stopping it. A new start stops the one before. The report is on the run's page and in its artifact
`report`; the artifacts `part-*` and `again-*` have all that was found.

One part here: `node tools/final-pass/run.mjs tools-1 /tmp/tools-1.txt`.

## A line for each thing wrong

Every drive is written down (`part-*/*.drives`), and the report has a line for each thing wrong in it, all of them where the test
stops at the first: `set | pattern | second | who | where | check`. By hand: `node tools/final-pass/lines.mjs <folder>`; with a second folder, only
what that one has not, and the sets whose drives are not the same.

## What is known already

`known.txt.gz` has what was found on the version last checked (every `part-*/*.txt` of it, packed). What a new pass finds in the same way is
listed apart, and not asked again of older versions.

## After a mend

`node tools/final-pass/again.mjs <commit checked> <commit with the mend> <folder of the pass's drives>` prints the `routes` line: the sets whose own
data changed and those that had something wrong. A change to code every drive goes through can alter any, and it says so: `routes all`.

## The last round

`others round` drives every set named once in pattern 4, once in 14 and once with Skip ahead (`round.mjs`). `routes` is the whole list, those to be
known first in front, and `checks` says how many those are (`190,6`: and the last six after all others, sets not listed). The parts are about equally long, by the length of the sets' ways. The report begins with
the count (`p4: 600 of 600 driven, not driven 0`) and fails if a drive did not come; nothing is passed over as known. The list has to be of the version
checked, and that version joined to this branch first: the lengths are read from `public/routes` here.
