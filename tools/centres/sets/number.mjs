/** Sets a centre has at the most for now, those already in the app counted (the owner, 26 December 2026). */
export const MOST=6;
/** Nobody steps off the kerb nearer than this to a zebra or signal crossing on the same road (metres). */
export const OFF_CROSSING=50;
/** A set's number in its centre. */
export const num=id=>Number(/\d+$/.exec(id)[0]);
/** A set has at least this many places that no earlier set of its centre has (the owner's session, 28 December 2026): a place is where, and which way. */
export const NEW_PLACES=3;
export const placeOf=c=>`${c.where}|${c.turn??''}`;
/** The places of these scenarios that are not in `had`. */
export const newPlaces=(challenges,had)=>[...new Set(challenges.map(placeOf))].filter(p=>!had.has(p));
/** Of these files, a centre's sets that are finished already though the app has no more than `has` of them: on such a commit the builder takes them for there, and makes fewer. */
export const finishedThere=(files,key,has)=>files.filter(f=>f.startsWith(`${key}-`)&&/^-\d+\.json$/.test(f.slice(key.length))&&num(f.slice(0,-5))>has).map(f=>f.slice(0,-5)).sort((a,b)=>num(a)-num(b));
/** Two scenarios are at one place within this (metres), as tests/unit/contentSets.test.ts has it. */
const ONE_PLACE=9;
/** What a scenario asks, whichever road it leaves by: its kind, the way it turns, who is met (`left`: coming from the left) and where the car waits.
 * The third exit of a roundabout and the fourth, from one give way line, are the same question. */
export const askOf=(c,at,who='car',left=false)=>({what:/^Moving off/.test(c.title)?null:`${c.title.replace(/^Leaving the test centre: emerging/,'Emerging').replace(/\s*\(.*\)$/,'')}|${c.turn??'ahead'}|${who}|${left?'left':''}`,x:at.x,z:at.z});
/** The same of an offer, on its way round. */
export const askOfOffer=(W,o)=>askOf(o.challenge,W.at(o.stops.at(-1)),o.actors?.[0]?.kind,/-left$/.test(o.kind)&&/^emerge-right/.test(o.kind));
export const sameAsk=(a,b)=>a.what!==null&&a.what===b.what&&Math.hypot(a.x-b.x,a.z-b.z)<ONE_PLACE;
/** Everything a set asks (a route of the app's form). */
export const asksOf=r=>r.challenges.map(c=>askOf(c,c.place[c.stages.at(-1).id].pause.at,r.actors.find(a=>a.id===c.starts[0]?.actor)?.kind,/from the left was close/.test(c.stages[0].explain)));
