# Scenario sets as data

A set (a decision route: a scene, a way through it, the road users and eight challenges) reaches the app as data. The app never imports `src/decision/routes`: that is 20 MB.

| File | What |
|---|---|
| `src/decision/routes/*.ts` | The first 411 sets, in TypeScript. Still their source. |
| `content/sets/<id>.json` | A set written as data (below). One file a set. |
| `content/sets/list.json` | The centres in the order Scenarios lists them, with the name and colours on their buttons. |
| `src/decision/routeCentres.ts` | Each centre's key and its name in `content/centres`. |
| `public/routes/<centre>.json.gz` | Built: a centre's sets, fetched with its map. |
| `public/routes/markings.json.gz` | Built: the markings two centres or more share, names taken out. |
| `src/decision/sets/index.json` | Built: every set's id, title, scene and state, in the app itself. |

```sh
npm run sets                                    # writes the built files; commit them with the change
npm run sets:check                              # fails if they are out of date (npm run build runs it)
node tools/routes/sets.mjs --markings mini right  # the markings there are that say these words, most used first
node tools/routes/sets.mjs --export lanark-1    # a TypeScript route in the form below: an example, or a start
```

## Writing a new set

1. `content/sets/<centre>-<number>.json`, as below. The centre's key must be in `routeCentres.ts` and, for a set on offer, in `list.json`.
2. `npm run sets`.
3. The checks take it by its id like any other route: `node tools/centres/check_route.mjs <id>`, `CENTRE=<centre> npx vitest run tests/unit/decisionDrive.centre.test.ts`, `ALONE=<id> npx vitest run tests/unit/decisionDrive.alone.test.ts`. After a change to a road user's path or the way: `KERB=<id> npx vitest run tests/unit/kerbClear.test.ts`.
4. After new set files come in, `routeEvidence` ("entry for routes only") and `sets` ("has every set in order") can fail falsely: vitest remembers the old list of files. `npx vitest run --fsModuleCache=false` shows the true result.

Positions are scene metres (x east, z south), kept to 0.1 m. What each field means is in `src/decision/route.ts`; the exact shape is `WrittenSet` in `src/decision/sets/build.ts`.

```jsonc
{
  "id": "worksop-3", "title": "Worksop: …", "scene": "worksop-route-1", "briefing": "…",
  "status": "held",                              // only when not on offer: held, unlisted or retired
  "start": [-780.9, -618.7, 298.8],              // x, z, heading
  "through": [[-750, -755], [45.8, -257]],
  "shifts": [[-19.8, -530.1, -16.4, -505.3, 0.5]], // from x, z, to x, z, metres left
  "actors": [{"id": "leave-car", "name": "red car", "colour": "#b91c1c", "speed": 9, "path": [[-801.2, -712.4], [-797, -709.6]]}],
  "challenges": [{
    "id": "leave-test-centre", "turn": "right", "title": "Emerging, right turn", "where": "…", "instruction": "…",
    "instructAt": [-800, -631],
    "starts": [["leave-car", -800, -631, 0]],    // road user, x, z, delay (below 0: at once, that many seconds further back)
    "endAt": [-790, -700],
    "quiet": [[-830, -646, 14]],                 // x, z, radius
    "place": {                                   // one for each stage of the marking
      "approach": {"pause": ["stop", -830.8, -646.2], "when": ["leave-car", -819.5, -667.7], "frame": [-70, 40, -4], "state": "…"},
      "clear": {"pause": ["stop", -830.8, -646.2], "when": ["leave-car", -850, -640], "frame": [10, 26], "state": "…"}
    },
    "like": "worksop-1/leave-test-centre",       // the marking of this challenge of a TypeScript route…
    "names": {"Coach Road": "High Street", "white car": "red car"} // …with these names changed
  }]
}
```

A road user on foot (`"kind": "pedestrian"`) may have `"with": "pram"`, `"dog"`, `"wheelchair"` or `"cane"`: `src/world/peopleWith/README.md`.

The marking is either:

- `like` and `names`: another challenge's, as the app has it. `--markings` lists each different one with the names to change and its stages. The two must turn the same way. For pulling up, take one that asks (or does not ask) about stopping at the junction, as the new place needs.
- `stages`: in full, as in `route.ts`. The owner's rules (`ownerRules.ts`) are applied when it is built, so leave them out.

Do not write marking text by hand when one that fits exists: shared text costs a phone nothing more.

`npm run sets` stops with the reason when a set names a road user, a challenge or a name that is not there, or a stage has no place.

## The drawings

`npm run build` ends with `shapes.mjs`: the way of every set as a small drawing (`shape.ts`), worked out from the set's points and its scene's roads into `dist-sim/routes/shapes.json.gz`. The app shows it in Test Route Scenarios, on Home and on Drive (`src/ui/routeIllustration.ts`); the larger one before a drive is drawn from the scene itself. A new set needs nothing for this. The build fails for a set that cannot be drawn. The drawings are never committed: the ways are ours, and the repository is public.
