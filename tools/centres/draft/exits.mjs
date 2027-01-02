// node tools/centres/draft/exits.mjs <route ids or centre slugs, or all> [--part 1/3] : each roundabout exit the examiner names against the ways out of the
// roundabout the car goes through, as the app reads the scene's roads. About 5 s a route.
// The scene leaves out some real arms (a supermarket's entrance, a service road), and they count: look at a flagged one on the
// full map (OpenStreetMap) before changing the words, and put it in IN_LIFE with what the map shows.
import {engine,cumOf,project,dist} from './lib.mjs';
/** Looked at on OpenStreetMap: the words are right, and what the scene lacks or the app does not read as a roundabout. */
const IN_LIFE={
  'isleworth-fleming-way-1/mogden-roundabout':'a service road is the first exit, before Rugby Road; not in the scene',
  'chichester-1/westhampnett-roundabout':'a service road is the first exit, before Portfield Way; not in the scene',
  'huddersfield-2/bradford-roundabout':'a service road is the first exit, before Bradford Road; not in the scene',
  'boston-1/liquorpond-roundabout':'the A52, on to Liquorpond Street, is the first exit',
  'gillingham-2/leave-test-centre':'the small roundabout by Tesco: Courteney Road on is the first exit',
  'derby-alvaston-2/blue-peter-crossing':'Shardlow Road is the first exit (the short link beside it is the same way out)',
  'norris-green-liverpool-2/lorenzo-loop':'a loop of one-way roads: Lorenzo Drive north-west is the first way off it',
  'blyth-1/broadway-circle':'Broadway Circle: after two roads, Princess Louise Road is the third exit (car park entrances not counted)'
};
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{joinsJunction}=await E.L('/src/world/miniRoundabout.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
const O=['','first','second','third','fourth','fifth','sixth','seventh'],T=2*Math.PI,turn=d=>((d%T)+T)%T,deg=a=>Math.round(a*180/Math.PI);
const args=process.argv.slice(2),pi=args.indexOf('--part'),[part,of]=pi<0?[1,1]:args.splice(pi,2)[1].split('/').map(Number);
const routes=(args.includes('all')?ALL_ROUTES:args.map(s=>ALL_ROUTES.find(q=>q.id===s||q.id===s+'-1')??(console.log(s,'not wired'),null)).filter(Boolean)).filter((_,i)=>i%of===part-1);
/** On a roundabout within this much of its middle (metres): on a ring of roads out to the far side of its own, where the way keeps to an early first exit
 * (Spur Road Roundabout, Portsmouth: never within 2.4 m of the ring's line, and no roundabout was found). */
const reach=j=>j.radius+(j.id.startsWith('ring-')?4:1.5);
let asked=0,wrong=0;
for(const r of routes){
  const named=r.challenges.filter(c=>/take the (\w+) exit/.test(c.instruction));if(!named.length)continue;
  const {place,keepClear}=await E.loadScene(r),view=E.drivingView(place),path=E.decisionPath(place,r,keepClear),cum=cumOf(path),placed=placeRoutePoints(r,path);
  for(const c of named){
    asked++;const says=/take the (\w+) exit/.exec(c.instruction)[1],s0=placed.get(c.instructAt)??project(path,cum,c.instructAt).s,known=IN_LIFE[`${r.id}/${c.id}`];
    const say=(ok,text)=>{if(!ok&&!known)wrong++;console.log(`${r.id} ${c.id}: says ${says}, ${text} ${ok?'ok':known?`ok in life: ${known}`:'<<< CHECK'}`)};
    // (The roundabout the way comes into next, and where it leaves it for good: a big one's way can swing wide between two arms.)
    let j=null,i0=0;for(let i=1;i<path.length&&!j&&cum[i]<s0+1000;i++)if(cum[i]>s0){j=view.junctions.find(q=>dist(path[i],q.position)<reach(q));i0=i}
    if(!j){say(false,'no roundabout found on the way');continue}
    let i1=i0;for(let i=i0;i<path.length&&cum[i]<cum[i1]+70;i++)if(dist(path[i],j.position)<reach(j))i1=i;
    const ang=p=>Math.atan2(p.x-j.position.x,-(p.z-j.position.z)),inAt=ang(path[Math.max(0,i0-2)]),out=turn(ang(path[Math.min(path.length-1,i1+3)])-inAt);
    // Each road that can be driven away from it, by how far round it is from the way in.
    const ways=view.roads.flatMap(q=>{const l=q.centreline;return [[l[0],l[1]],...(q.oneway?[]:[[l.at(-1),l.at(-2)]])].filter(([e])=>joinsJunction(j,e))
      .map(([e,n])=>({name:q.name??q.id,line:l,both:!q.oneway,at:turn(ang(dist(e,j.position)>2?e:n)-inAt)}))}).filter(w=>w.at>(w.both?.4:.15)).sort((a,b)=>a.at-b.at);
    // (Its own: the road its way keeps to from there; where none is kept to, the nearest by angle.)
    const near=(p,l)=>{let b=9;for(let i=1;i<l.length;i++){const dx=l[i].x-l[i-1].x,dz=l[i].z-l[i-1].z,u=Math.max(0,Math.min(1,((p.x-l[i-1].x)*dx+(p.z-l[i-1].z)*dz)/(dx*dx+dz*dz||1)));b=Math.min(b,Math.hypot(l[i-1].x+dx*u-p.x,l[i-1].z+dz*u-p.z))}return b};
    const after=path.filter((_,i)=>i>i1&&cum[i]<cum[i1]+90);for(const w of ways)w.kept=after.filter(p=>near(p,w.line)<2.5).length;
    const own=ways.reduce((b,w)=>!b||w.kept>b.kept||w.kept===b.kept&&Math.abs(w.at-out)<Math.abs(b.at-out)?w:b,null),n=O[ways.indexOf(own)+1];
    say(n===says,`the way out is the ${n??'?'} (${own?.name}) | leaves at ${deg(out)} | exits ${ways.map(w=>`${w.name}@${deg(w.at)}`).join(', ')} |`);
  }
}
console.log(`${wrong} of ${asked} named exits to look at`);
await E.vite.close();process.exit(0);
