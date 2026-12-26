import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);

// The owner's report (Folkestone, 2026-10-26): a car out past a parked car met the learner nose to nose and stayed
// there; the learner backed away and it still did not move. Here: each time a car is out past a parked car, the
// learner is put nose to nose with it (in its own lane, half out, in the middle or over on the car's side), waits, backs away 12 m (or as far as a car behind it allows), then
// stops or edges to and fro. Within 30 s of the learner backing off, the car must get going, be gone, or be out of
// the learner's way (back in its own lane, with room to pass). (30 s: it may first reverse to a space at walking pace,
// the owner's ask, then give the learner 5 s to come through before it goes.)
describe('Traffic meeting the learner nose to nose on a narrow street (Folkestone, as served)',()=>{
  it('a car out past parked cars does not stay stuck in front of the learner once the learner backs away',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const pack=JSON.parse(gunzipSync(readFileSync('public/centres/folkestone.json.gz')).toString());
    const loc=parseLocation(pack.location);
    const parked=kerbFootprints(layoutTownscape(loc)!);
    const results:string[]=[];
    let meetings=0,stuck=0;
    for(const dither of [false,true])for(const share of [1,.5,0,-.6])for(const seed of [3,5,7,11,13,17,19,23]){
      const sp=loc.spawn.position,home=()=>({x:sp.x,y:0,z:sp.z});
      const learner={pose:{position:home(),heading:loc.spawn.headingDeg*Math.PI/180},speed:0};
      const traffic=new Traffic(loc,{count:14,buses:0,parked,learner:()=>learner,seed});
      const drivers=(traffic as unknown as {drivers:Array<{car:{id:string;visible:boolean;speed:number;halfLength:number;halfWidth:number;pose:{position:{x:number;z:number};heading:number}};leg:{road:unknown;lane:number;lengths:number[]};s:number;lat:number}>}).drivers;
      const at=(traffic as unknown as {at:(leg:unknown,s:number)=>{x:number;z:number;dir:{x:number;z:number}}}).at.bind(traffic);
      for(let t=0;t<240;t+=1/30){
        // The learner stopped at the start until a car is out past a parked car (on a road with room ahead of it), away from it.
        traffic.fixedUpdate(1/30);
        const d=drivers.find(d=>d.car.visible&&d.leg.road&&d.lat<d.leg.lane-.6&&d.car.speed>1&&d.s+20<d.leg.lengths.at(-1)!&&Math.hypot(d.car.pose.position.x-sp.x,d.car.pose.position.z-sp.z)>40);
        if(!d)continue;
        meetings++;
        // The learner 10 m ahead of it, facing it: in the learner's own lane (to the car's right), part way out, or
        // over on the car's side (out past something of its own).
        const p=at(d.leg,d.s+10),right=d.leg.lane*share;
        learner.pose.position={x:p.x-p.dir.z*right,y:0,z:p.z+p.dir.x*right};
        learner.pose.heading=d.car.pose.heading+Math.PI;
        // Stopped 4 s, then back 12 m at 2 m/s, then stopped.
        let tt=0;const back={x:-Math.sin(learner.pose.heading),z:Math.cos(learner.pose.heading)};
        for(;tt<4;tt+=1/30)traffic.fixedUpdate(1/30);
        // (As far as it can: not into a car standing behind it.)
        const behind=()=>drivers.some(o=>{const dx=o.car.pose.position.x-learner.pose.position.x,dz=o.car.pose.position.z-learner.pose.position.z,far=dx*back.x+dz*back.z;return o.car.visible&&far>0&&far<2.15+o.car.halfLength+1&&Math.abs(dx*back.z-dz*back.x)<1.9});
        for(;tt<10;tt+=1/30){const v=behind()?0:2;learner.speed=-v;learner.pose.position.x+=back.x*v/30;learner.pose.position.z+=back.z*v/30;traffic.fixedUpdate(1/30)}
        learner.speed=0;
        let moved=false,driven=0;
        for(let k=0;k<30*30;k++){
          // Edging to and fro (2 s forward at 1 m/s, 2 s back), never still for long.
          if(dither){const v=Math.floor(k/60)%2?-1:1;learner.speed=v;learner.pose.position.x-=back.x*v/30;learner.pose.position.z-=back.z*v/30}
          traffic.fixedUpdate(1/30);driven+=d.car.speed/30;if(!d.car.visible||driven>6){moved=true;break}
          // Or out of the learner's way: pulled back into its own lane (behind the parked car), room to pass it.
          const f={x:Math.sin(learner.pose.heading),z:-Math.cos(learner.pose.heading)},dx=d.car.pose.position.x-learner.pose.position.x,dz=d.car.pose.position.z-learner.pose.position.z;
          if(k>5*30&&Math.abs(dx*f.z-dz*f.x)-d.car.halfWidth-.9>.3){moved=true;break}
        }
        if(!moved){stuck++;results.push(`${dither?'to and fro':'still'} share ${share} seed ${seed} ${d.car.id}: ${driven.toFixed(1)} m after backing off; why ${traffic.reasons().find(r=>r.id===d.car.id)?.why}`)}
        // The learner back at the start; on with the next meeting.
        learner.pose.position=home();learner.pose.heading=loc.spawn.headingDeg*Math.PI/180;
        t+=34;
      }
    }
    expect(meetings).toBeGreaterThan(5);
    expect(stuck,results.join('\n')).toBe(0);
  },300_000);
});

// Why the one above stood (Folkestone, Westbourne Gardens): not for the learner, but for another car standing behind the learner, waiting at the junction.
// Counted as coming, it kept the first from going round the learner, with 2.9 m of road free there and the way round clear of both.
describe('Going round the learner\'s car where it stands on the wrong side of the road, facing the traffic',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[{...structuredClone(like),id:'street',name:'street',oneway:false,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,count:2,width:3},centreline:[{x:-200,z:0},{x:200,z:0}]}],spawn:{position:{x:0,y:0,z:0},headingDeg:270}} as unknown as Location;
  type Leg={lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type Inside={location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;lat:number}>;legOf(r:unknown,dir:1|-1):Leg;place(d:unknown):void};
  /** One going east from 17 m short of the learner, which stands facing it, a metre on to its side; another 8 m behind the learner, half way round a turn, facing it too, `side` m to the
   * left of the middle as it sees it. Where the first is after 30 s (metres past the learner), and how near it came to the other. */
  const goBy=(side:number|null)=>{
    const learner={pose:{position:{x:0,y:0,z:-.86},heading:-Math.PI/2},speed:0};
    const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const street=inside.location.roads[0],legs=([1,-1] as const).map(k=>inside.legOf(street,k)),east=legs.find(l=>l.points.at(-1)!.x>l.points[0]!.x)!,west=legs.find(l=>l!==east)!;
    const [a,b]=inside.drivers as [Inside['drivers'][number],Inside['drivers'][number]],fresh={next:null,upcoming:undefined,via:undefined,bend:undefined,backing:undefined,yieldTo:undefined,waited:0};
    let near=Infinity,other={x:NaN,z:NaN};
    // (The learner has stood there 6 s when the first comes to it.)
    for(let t=-6;t<30&&a.car.pose.position.x<9;t+=1/60){
      if(t<0){Object.assign(a,fresh,{leg:east,s:200-17,lat:east.lane});a.car.visible=true;a.car.speed=0;inside.place(a)}
      if(side===null||t<0)b.car.visible=false;
      else{Object.assign(b,fresh,{leg:{...west,road:null},s:200-8,lat:-side,waited:20,why:'junction busy'});b.car.visible=true;b.car.speed=0;inside.place(b);other={...b.car.pose.position}}
      traffic.fixedUpdate(1/60);
      if(side!==null&&t>0)near=Math.min(near,Math.max(Math.abs(a.car.pose.position.x-other.x)-a.car.halfLength-b.car.halfLength,Math.abs(a.car.pose.position.z-other.z)-a.car.halfWidth-b.car.halfWidth));
    }
    return {past:a.car.pose.position.x,near,why:`it stands: ${traffic.reasons().find(r=>r.id===a.car.id)?.why}, ${JSON.stringify({heldBack:a.heldBack})}`};
  };
  it('goes round with nobody behind the learner',()=>{const r=goBy(null);expect(r.past,r.why).toBeGreaterThan(6)});
  it('goes round with one standing behind the learner, clear of the way round',()=>{const r=goBy(2);expect(r.past,r.why).toBeGreaterThan(6);expect(r.near).toBeGreaterThan(.1)});
  it('waits with one standing behind the learner on the way round',()=>{const r=goBy(-1.5);expect(r.past,r.why).toBeLessThan(0);expect(r.near).toBeGreaterThan(.1)});
});
