import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {pointAtAlong} from '../../src/world/roadGeometry';
import type {Road} from '../../src/contracts';

/**
 * Bradford Thornbury 3, Leeds Road: three lanes one way run into one. The learner stands in the middle one behind the queue at the lights, and one after
 * another came up the lane beside it and turned in ahead of it, .24 m off: looked for 3 m on only, it was beside the learner's car before it stood.
 */
it('one whose lane runs into the learner\'s stops clear of the learner\'s car, and goes on once that has gone',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number;road:Road|null};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='bradford-thornbury-3')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Road[]};drivers:Array<Record<string,unknown>&{leg:Leg;car:{visible:boolean;speed:number;halfWidth:number;halfLength:number;pose:{position:P;heading:number}}}>;legOf(r:Road,dir:1|-1,from:undefined,kind:string):Leg;place(d:unknown):void;fixedUpdate(dt:number):void};
  const three=traffic.location.roads.find(r=>r.id==='leeds-road-384467504')!,d=traffic.drivers[0]!,dt=1/60,w=three.lanes.width;
  /** The learner in the middle lane, coming up at this speed to stand 4 m short of the end, gone after 20 s; the other in a lane beside it. */
  const drive=(lane:number,speed:number)=>{
    const leg=traffic.legOf(three,1,undefined,'car'),long=leg.lengths.at(-1)!;leg.lane=lane;
    Object.assign(d,{leg,s:1,lat:lane,next:null,upcoming:undefined,via:undefined,bend:undefined,outOf:undefined,after:undefined,past:undefined,backing:undefined,waited:0,goes:undefined,atLine:undefined});d.car.speed=9;d.car.visible=true;traffic.place(d);
    let along=long-4-speed*4,nearest=Infinity,on=false;
    for(let t=0;t<40;t+=dt){
      const {x,z,direction:v}=pointAtAlong(three,along),goes=speed>0&&along<long-4,here=t<20;
      learner.pose={position:{x:here?x:9000,y:0,z},heading:Math.atan2(v.x,-v.z)};learner.speed=goes?speed:0;if(goes)along+=speed*dt;
      traffic.fixedUpdate(dt);
      const {position:p,heading}=d.car.pose;
      if(here)nearest=Math.min(nearest,gapBetween({x,z,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15},{x:p.x,z:p.z,heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength}));
      on||=!!d.leg.road&&d.leg.road!==three;
    }
    return {nearest,on};
  };
  for(const lane of [w,-w])for(const speed of [0,2,4]){
    const {nearest,on}=drive(lane,speed);
    expect(nearest,`from ${lane>0?'the left':'the right'}, the learner at ${speed} m/s`).toBeGreaterThan(.6);
    expect(on,'and on it goes').toBe(true);
  }
},120_000);
