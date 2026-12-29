/** How many steps of so many degrees there are all the way round. */
const round=(n,steps)=>String(((+n%steps)+steps)%steps);
/**
 * A scenario's key with its heading, counted in steps of 30 degrees (60 at a crossing), once round at the most: 355 degrees and 5 are one way, due north, and were
 * two keys (12 and 0), so one turn came twice in a centre. Keys written before are read by it too.
 */
export function tidy(key){
  const p=key.split('|'),n=p.length;
  if(p[0]==='zebra'||p[0]==='crossing')p[2]=round(p[2],6);
  else if(p[0]==='lights'&&n===4)p[2]=round(p[2],12);
  else if(n===5&&/^-?\d+$/.test(p[4]))p[4]=round(p[4],12);
  return p.join('|');
}
/** What the words call the road turned into: where it has the name of the one the car is on, no sentence names one road twice. */
export const turnedInto=(from,to)=>to===from?'the side road':to;
/** The checks whose fault is where the car waits at a turn, whoever is met there. */
export const AT_PLACE=new Set(['over the middle','near the middle','behind the line','the road before','far short of the turn','a STOP line']);
/** Every scenario of `all` (keys) at the turn one of these has: another road user there would only fail again, a try of minutes each. Not along a straight, where a
 * key stands for 70 m of road. */
export function sameTurn(keys,all){
  const place=k=>k.slice(k.indexOf('|')+1),turns=new Set(keys.filter(k=>k.split('|').length===5).map(place));
  return [...all].filter(k=>turns.has(place(k)));
}
