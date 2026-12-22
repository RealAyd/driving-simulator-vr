// Whether a road user the learner waits for really crosses or joins the learner's way, and whether at the "clear"
// stage it has really gone by. Pure (points and paths in scene metres): used by check_route.mjs, tested in
// tests/unit/roadUsers.test.ts.

/** A road user meets the learner's way within this (metres, middle to middle), as src/decision/gap.ts has it. More
 * than this lets a car that turns into the learner's own road, 3 m to the side, count as one to wait for. */
export const MEET=2;
/** Someone on foot is across once this far from the middle of the car's way: half the car's width and a step. */
export const MEET_ON_FOOT=1.5;
/** Moving off from the kerb, the one waited for comes past beside the car: near enough to count from this far off. */
export const MEET_BESIDE=4;
/** Joined the learner's lane ahead of it, a road user has gone by once it is this far beyond the stop (metres). */
const AHEAD=6;

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/** Points every metre along a path, with the metres and the way it heads there. */
function every(path,from=0,to=Infinity){
  const out=[];let run=0,next=Math.max(0,from);
  for(let i=1;i<path.length&&next<=to;i++){
    const a=path[i-1],b=path[i],l=dist(a,b);
    while(l>0&&next<=run+l&&next<=to){const t=(next-run)/l;out.push({s:next,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l});next++}
    run+=l;
  }
  return out;
}

/** Metres along a path to the point on it nearest `q`. */
export function alongPath(path,q){
  let best=Infinity,at=0,run=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(!l)continue;
    const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/(l*l))),d=Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z);
    if(d<best){best=d;at=run+t*l}
    run+=l;
  }
  return at;
}

/** Metres from `at` on the road user's path to where it first meets the learner's way (its way ahead from the stop);
 * null when it never does. */
export function metresToWay(way,path,at,meet=MEET){
  const from=alongPath(path,at),ahead=every(way);
  const p=every(path,from).find(p=>ahead.some(q=>dist(p,q)<meet));
  return p?p.s-from:null;
}

/**
 * What is wrong with "it had gone by" when the road user is at `at`: null when it has. `way`: the learner's way ahead
 * from where it waits.
 */
export function notGoneBy(way,path,at,meet=MEET){
  const now=alongPath(path,at),ahead=every(way);
  const nearest=p=>{const q=ahead.reduce((a,b)=>dist(p,b)<dist(p,a)?b:a);return dist(p,q)<meet?q:null};
  const met=every(path).find(nearest);
  if(!met)return 'its path never crosses or joins the car\'s way';
  // (In the way, or still to come into it: gone by only if it is going on ahead in the lane the learner joins. A path
  // can come near the learner's way further up the road before it comes to the junction, so what is still to come
  // counts, not only the first meeting.)
  const goingOn=(p,q)=>q.s>=AHEAD&&p.dx*q.dx+p.dz*q.dz>.5;
  const still=met.s>now?met:every(path,now).find(p=>{const q=nearest(p);return q&&!goingOn(p,q)});
  if(!still)return null;
  return still.s-now>1?`it is still ${Math.round(still.s-now)} m short of the car's way`:'it is still in the car\'s way';
}

/** As notGoneBy, for one coming past the car as it moves off from the kerb: gone by once it is ahead of the car. */
export function notPast(stop,path,at){
  const now=alongPath(path,at),beside=alongPath(path,stop);
  return now>=beside+AHEAD?null:`it is ${now<beside?`still ${Math.round(beside-now)} m behind`:'still beside'} the car`;
}
