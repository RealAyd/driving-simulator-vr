/** The choices of where to stop that name a junction. */
export const PLACE_ACTIONS:readonly string[]=['stop-at-junction','stop-past-junction'];

/** Pull-ups that pass a side road on the left on the way to the stop (route/challenge): only there is the choice of
 * stopping past it or at it asked. Written by tools/centres/pull_up_junctions.mjs. */
export const PULL_UP_JUNCTIONS:ReadonlySet<string>=new Set([
  'belvedere-london-2/bedonwell-pull-up',
  'blyth-1/plessey-pull-up',
  'brentwood-1/rose-valley-pull-up',
  'brentwood-2/london-road-pull-up',
  'burton-on-trent-2/clays-pull-up',
  'chelmsford-2/melbourne-pull-up',
  'grantham-somerby-2/somerby-pull-up',
  'hendon-london-2/montrose-pull-up',
  'herne-bay-2/margate-pull-up',
  'mill-hill-london-1/bunns-pull-up',
  'preston-1/larches-pull-up',
  'sidcup-london-1/ellenborough-pull-up',
  'southampton-maybush-1/upper-brownhill-pull-up',
  'tolworth-london-3/king-charles-pull-up',
  'upton-1/leeswood-pull-up'
]);
