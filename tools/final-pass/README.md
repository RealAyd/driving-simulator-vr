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
```

`only` and `machines` can be left out. A new start stops the one before. The report is on the run's page and in its artifact
`report`; the artifacts `part-*` and `again-*` have all that was found.

One part here: `node tools/final-pass/run.mjs tools-1 /tmp/tools-1.txt`.
