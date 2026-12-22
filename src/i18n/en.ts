/**
 * The screens' strings, by key: the source of truth. A key here that sim/index.html marks with `data-i18n` must
 * read exactly as the page does (tests/unit/i18n.test.ts). `{name}` is filled in by `t(key,{name})`.
 * No em dashes. Teaching text held in data modules (the tour, the glossary, lessons, rule tables) is not repeated
 * here: it is translated by its English sentence (`tx`).
 */
export const EN={
  'lang.title':'Language',
  'tour.back':'Back',
  'tour.skip':'Skip',
  'tour.next':'Next',
  'tour.done':'Done',
  'common.close':'Close'
} as const;

export type Key=keyof typeof EN;
