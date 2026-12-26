# The final pass

Everything there is to check, on one version, on GitHub's machines: every route driven four ways, the car's line, the words, the
lights and signs, the free drives, and the browser suite. `parts.mjs` lists it all.

To start one, write `.github/final-pass.txt` and push it to `claude/release-checks`:

```
commit <the version to check, all 40 characters>
against <the number of an earlier final pass: only what is new since is reported>
only <a part's name, or some of it; | between several>
machines <how many at once; 14 without it>
```

Only `commit` is needed. A new start stops the one before. The report is on the run's page and in its artifact `report`; the
artifacts `part-*` have all that was found, old and new.

One part here: `node tools/final-pass/run.mjs tools-1 /tmp/tools-1.txt`.
