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
