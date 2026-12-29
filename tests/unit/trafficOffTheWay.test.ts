import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {boxesOverlap,type Box} from '../../src/world/obstacles';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * A narrow road with a bend, no room for two abreast; the learner's car comes round it one way, a bus the other. The bus backed a metre or two, pointed away from
 * the learner on the bend, and took that for being out of the way: it came up again, and backed again, for minutes (Newton Abbot 1, Dunfermline Vine 1).
 */
describe('one that backs for the learner\'s car round a bend',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  // West to east, round to the north at x = 0, and on; on.
  const bend=Array.from({length:13},(_,i)=>{const a=i/12*Math.PI/2;return {x:-14+14*Math.sin(a),z:-14+14*Math.cos(a)}});
  const road=(id:string,centreline:Array<{x:number;z:number}>,width:number)=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,count:2,width},centreline});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],spawn:{position:{x:-60,y:0,z:1},headingDeg:90},
    roads:[road('lane',[{x:-120,z:0},...bend,{x:0,z:-200}],2.2)]} as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{points:Array<{x:number;z:number}>;lengths:number[];lane:number};s:number};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,from:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  // (Its way: .9 m to the left of the middle, and into a yard beside the road past the bend.)
  const line=[{x:-120,z:0},...bend,{x:0,z:-200}],way:Array<{x:number;z:number}>=[];
  for(let i=1;i<line.length;i++){const a=line[i-1]!,b=line[i]!,l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l));for(let k=0;k<n;k++){const z=a.z+(b.z-a.z)*k/n,off=.9+2.3*Math.max(0,Math.min(1,(-14-z)/8));way.push({x:a.x+(b.x-a.x)*k/n+(b.z-a.z)/l*off,z:z-(b.x-a.x)/l*off})}}
  const sums=[0];for(let i=1;i<way.length;i++)sums.push(sums[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
  const at=(s:number)=>{let i=1;while(i<way.length-1&&sums[i]!<s)i++;const a=way[i-1]!,b=way[i]!,k=(s-sums[i-1]!)/(sums[i]!-sums[i-1]!);return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,heading:Math.atan2(b.x-a.x,a.z-b.z)}};
  /** The learner drives on wherever the next 9 m are free (.55 m beside it). When it is round the bend and in, or 90 (seconds); and how often the first in the queue came on before that. */
  const meet=(kinds:readonly string[],parked:ReadonlyArray<never>=[],each?:(line:Driver[])=>void)=>{
    const from=sums[way.findIndex(p=>p.x>-30)]!;let s=from;
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0},stand=()=>{const p=at(s);learner.pose={position:{x:p.x,y:0,z:p.z},heading:p.heading}};stand();
    const buses=kinds.filter(k=>k==='bus').length;
    const traffic=new Traffic(place,{count:kinds.length,buses,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,ways:()=>[],keepClear:()=>[],learnerWay:()=>({path:way,s}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const lane=inside.location.roads.find(r=>r.id==='lane')!,used=new Set<Driver>(),line:Driver[]=[];
    let back=0;
    for(const kind of kinds){
      const d=inside.drivers.find(q=>!used.has(q)&&(q.car.kind==='bus')===(kind==='bus'))!;used.add(d);line.push(d);
      const leg=inside.legOf(lane,-1,undefined,d.car.kind);
      const on=leg.lengths.at(-1)!-120+14+4-back-d.car.halfLength;
      Object.assign(d,{leg,next:null,upcoming:null,via:undefined,bend:undefined,backing:undefined,yieldTo:undefined,s:on,lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=0;inside.place(d);back+=d.car.halfLength*2+2;
    }
    let again=0,goes=false;const boxes=():Box[]=>line.filter(d=>d.car.visible).map(({car:c})=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength}));
    for(let t=0;t<90;t+=1/60){
      const was=line[0]!.car.pose.position;
      each?.(line);traffic.fixedUpdate(1/60);
      const them=boxes(),free=(on:number)=>{const p=at(s+on),me:Box={id:'learner',cx:p.x,cz:p.z,heading:p.heading,halfW:.9+.55,halfD:2.15+.3};return !them.some(o=>boxesOverlap(me,o))};
      learner.speed=[0,1.5,3,4.5,6,7.5,9].every(free)?4:0;s+=learner.speed/60;stand();
      const c=line[0]!.car,f=(c.pose.position.x-was.x)*Math.sin(c.pose.heading)-(c.pose.position.z-was.z)*Math.cos(c.pose.heading);
      if(f>.005&&!goes)again++;goes=f>.005||goes&&f>-.005;
      if(s>from+38)return {t,again};
    }
    return {t:90,again};
  };
  it('goes back until the learner can come by, and stays there',()=>{
    for(const queue of [['bus'],['bus','car','car']]){
      const {t,again}=meet(queue);
      expect(t,queue.join(', ')).toBeLessThan(45);
      // (Up to the learner to begin with, and not again.)
      expect(again,queue.join(', ')).toBe(1);
    }
  },120_000);
  // (Up beside it, noses past each other, it took itself for out of the way, and stood: Sevenoaks 6, Bristol Kingswood 4.)
  it('goes back too from beside the learner\'s car, still in its way',()=>{
    for(const queue of [['car'],['car','bus','car']])expect(meet(queue).t,queue.join(', ')).toBeLessThan(45);
  },120_000);
  it('goes back past one parked at its kerb behind it, on the bend',()=>{
    for(const a of [.4,.8,1.2]){
      const parked={x:-14+16.7*Math.sin(a),z:-14+16.7*Math.cos(a),heading:Math.PI/2-a,halfWidth:.95,halfLength:2};
      expect(meet(['bus'],[parked] as never).t,`${a}`).toBeLessThan(45);
    }
  },120_000);
  it('and one in the queue behind it that waits for another besides goes back with it',()=>{
    let begun=false;
    // (Two of them, each letting the other by.)
    expect(meet(['bus','car','car','car'],[],l=>{if(l[0]!.backing&&!begun){begun=true;l[2]!.yieldTo={for:l[3]!.car.id,waited:0,tries:0};l[3]!.yieldTo={for:l[2]!.car.id,waited:0,tries:0}}}).t).toBeLessThan(45);
  },120_000);
});
