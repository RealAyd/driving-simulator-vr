/** The choices of where to stop that name a junction. */
export const PLACE_ACTIONS:readonly string[]=['stop-at-junction','stop-past-junction'];

/** Pull-ups that pass a side road on the left on the way to the stop (route/challenge): only there is the choice of
 * stopping past it or at it asked. Written by tools/centres/pull_up_junctions.mjs. */
export const PULL_UP_JUNCTIONS:ReadonlySet<string>=new Set([
  'alness-1/perrins-pull-up',
  'alnwick-1/bondgate-without-pull-up',
  'atherton-manchester-3/bag-pull-up',
  'ayr-1/heathfield-pull-up',
  'ballachulish-1/laroch-pull-up',
  'ballater-1/hawthorn-pull-up',
  'belvedere-london-2/bedonwell-pull-up',
  'blyth-1/plessey-pull-up',
  'brentwood-1/rose-valley-pull-up',
  'brentwood-2/london-road-pull-up',
  'burton-on-trent-2/clays-pull-up',
  'buxton-1/london-pull-up',
  'carlisle-1/wigton-pull-up',
  'chelmsford-2/melbourne-pull-up',
  'chorley-1/lyons-pull-up',
  'craigavon-1/carn-pull-up',
  'grantham-somerby-2/somerby-pull-up',
  'herne-bay-2/margate-pull-up',
  'islay-island-1/low-pull-up',
  'leeds-colton-mill-1/colton-pull-up',
  'letchworth-1/pixmore-pull-up',
  'monmouth-5/monnow-pull-up',
  'montrose-1/wharf-pull-up',
  'northwich-1/winnington-pull-up',
  'nottingham-colwick-5/victoria-pull-up',
  'nottingham-colwick-6/victoria-pull-up',
  'peterhead-1/meethill-pull-up',
  'sale-1/derbyshire-pull-up',
  'sheffield-handsworth-6/beighton-pull-up',
  'sidcup-london-1/ellenborough-pull-up',
  'stafford-2/mahogany-pull-up',
  'tolworth-london-3/king-charles-pull-up',
  'upton-1/leeswood-pull-up',
  'warwick-wedgenock-house-1/cape-pull-up'
]);
