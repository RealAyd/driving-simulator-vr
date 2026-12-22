# Languages

English, हिन्दी (hi), اردو (ur, right to left), ਪੰਜਾਬੀ (pa) and Français (fr). English is the source of truth;
the others are loaded only when chosen. Terms: `GLOSSARY.md`. Every catalogue is machine-written and needs a native
speaker's review.

## Adding or changing text

| The text is | Do this |
|---|---|
| a screen string (a label, a status line) | add a key to `en.ts`; use `t('key',{vars})` in code, or `data-i18n="key"` (`data-i18n-aria`, `data-i18n-ph`, `data-i18n-title`) in `sim/index.html`; add the key to each `<lang>/ui.ts` |
| teaching text in a data module (tour, glossary, lessons, rule tables, routes) | leave the English where it is; show it with `tx(english)`, or `txs(text)` for text put together as it is shown; list it in `sources.ts`; add the sentence to the part's file in each language |
| words that stay English with the translation under them (the examiner, a decision button) | `setBoth(el,english)` / `setBothText(el,english,shown)`, or `data-tx="English"` in the page |
| a data module keyed by its own ids (the guides) | `tm('guides',id,english)`, and `modules:{guides:{id:'…'}}` in each language's `index.ts` |

A key or a sentence missing from a language reads in English. Never write the English differently for a
translation's sake: the English screens must not change.

## Checks

```sh
npx vite-node tools/i18n/sources.ts tools/i18n/english   # the English lists, by part (after changing teaching text)
node tools/i18n/keys.mjs hi tour                         # one part of one language, quickly (also: hi ui)
npx vite-node tools/i18n/check.ts hi                     # everything for one language
npx vitest run tests/unit/i18n.test.ts
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test tests/browser/g60-languages.spec.ts --workers=1 --trace off
```

`LANG_SHOTS=1` on the browser test writes `docs/screens/languages/<lang>-*.png`.

## The routes

The route files hold about 8,900 distinct sentences. The ones shared by 20 places or more (and every heading,
button word and road user) are translated by hand in `<lang>/routes.ts`. The rest read in English until the
generated catalogue exists:

1. `npx vite-node tools/i18n/route-strings.ts --write` writes `tools/i18n/english/route-strings.json`:
   `{key:{en,kind,uses}}`, where `key` is `routeKey(english)` (`key.ts`: the hash the voice clips are named by).
2. A translation run fills `src/i18n/<lang>/routes.generated.json` as `{key:translation}`.
3. The language's `index.ts` passes it as `routes`; `tx` looks a sentence up there after the hand-written phrases.

Route files never carry keys, a sentence used on fifty routes is translated once, and a new or changed sentence
simply reads in English until the next run.

## The guides (branch claude/how-to-do-it)

Its text is one data module keyed by stable ids. Show each string with `tm('guides',id,english)`; give each
language `src/i18n/<lang>/guides.ts` (`{id:'translation'}`) and add `modules:{guides}` to that language's
`index.ts`. To have the unit test hold the catalogues to it, add the module's ids to `check.ts` beside the parts.
