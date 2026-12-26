# People with a pram, a dog, a wheelchair or a cane

About one group in six on the pavements has something with them. A person in a scenario can too, by one field.

## In a scenario

Give a road user on foot `with`: `"pram"`, `"dog"`, `"wheelchair"` or `"cane"`. In a set written as data (`content/sets/<id>.json`):

```jsonc
"actors": [
  {"id": "crosser", "name": "person", "kind": "pedestrian", "colour": "#334155", "speed": 1.3, "with": "pram",
   "path": [[-801.2, -712.4], [-797, -709.6]]}
]
```

In a TypeScript route the field is the same: `kind:'pedestrian',with:'pram'`. Nothing else changes. Then:

- They go at the pace that suits it, whatever `speed` says: pram 1.2 m/s, dog 1.3, wheelchair 1.15, cane 1.
- They wait further back, so that it is on the pavement and not out over the kerb: a pram 1.35 m, a dog 0.8 m, a wheelchair or a cane 0.6 m. A path that starts nearer the road than that is made longer at its start, straight back.
- `when` is still where the person is, not the pram: a pram's front is 1.35 m ahead of them.
- The learner's car and the traffic keep clear of all of it.
- The words are yours: `name` and the marking do not change by themselves ("person with a pram").

Check a set as for any other, and its people alone with `WITH=<set id> THING=pram npx vitest run tests/unit/peopleWithSets.test.ts`.

A person nobody needs to see crossing (`actors` without `with`) is as before. The lollipop person is not for sets: only free drives by day have one.

## The files

| File | What |
|---|---|
| `things.ts` | The four things: pace, reach, sizes |
| `way.ts` | Who on the pavements has one, and where they are at any time |
| `body.ts`, `rig.ts` | A person: feet kept where they are put down, hands on what they hold |
| `dogGait.ts` | A dog: paws put down by the distance it goes |
| `shapes.ts` | The pram, the wheelchair, the cane and the wheels, made in code |
| `lighter.ts` | Fewer triangles for the same model, made as it loads |
| `peopleWith.ts` | Draws them: five at once at most, lighter past 26 m |
| `schoolCrossing.ts`, `schoolPatrols.ts`, `patrol.ts` | The school crossing patrol: where, what they do, how they are drawn |
| `takesUp.ts` | The room they take, for the car and the traffic |

The dogs and the patrol's coat are built by `tools/assets/dogs.mjs` and `tools/assets/patrol.mjs`.
