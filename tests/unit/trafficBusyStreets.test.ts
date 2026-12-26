import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Everyday traffic is not brought in on a road up to a junction kept clear where the learner comes along it: it would only stand there, in the way.
 * But for a time on no such road at all, and the streets round every question were a tenth emptier.
 */
it('traffic is brought in on the roads up to a junction kept clear, but the one the learner or the question\'s own comes along',async()=>{
  type P={x:number;z:number};type Road={oneway?:boolean;centreline:P[]};type Leg={road:Road;dir:1|-1;exit?:unknown};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chertsey-london-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  // (Somebody's way, a long way off: with nobody's known, none is taken to be clear.)
  const off=[{x:9000,z:9000,t:0}];let ways=off;
  const zones:Array<P&{radius:number}>=[];let mine:{path:P[];s:number}|null=null;
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>ways,keepClear:()=>zones,learnerWay:()=>mine,careful:true,oncoming:true,range:300}) as unknown as
    {cars:Array<{visible:boolean}>;location:{roads:Road[]};afresh():void;closedTo(r:Road,dir:1|-1):boolean;intoQuiet(r:Road,dir:1|-1):boolean;nearPlace(d:null,i:number,kind:string,l:unknown):{leg:Leg}|null};
  traffic.cars[0]!.visible=false;
  // A road into a junction, the circle a little way past its end, the learner some way off.
  // (Not one that turns off before it.)
  const brought=(road:Road,dir:1|-1)=>{let n=0;for(let k=0;k<400;k++){const at=traffic.nearPlace(null,1,'car',learner);if(at?.leg.road===road&&at.leg.dir===dir&&!at.leg.exit)n++}return n};
  let tried=0,open=0,shut=0;
  for(const road of traffic.location.roads){
    const line=road.centreline,far=line.reduce((n,p,i)=>n+(i?Math.hypot(p.x-line[i-1]!.x,p.z-line[i-1]!.z):0),0);
    if(road.oneway||far<120||far>400||tried>=6)continue;
    const [a,b]=line.slice(-2) as [P,P],l=Math.hypot(b.x-a.x,b.z-a.z),on=(k:number)=>({x:b.x+(b.x-a.x)/l*k,z:b.z+(b.z-a.z)/l*k});
    zones.splice(0,zones.length,{...on(20),radius:10});learner.pose.position={...on(150),y:0};mine=null;ways=off;traffic.afresh();
    if(!traffic.closedTo(road,1)||traffic.intoQuiet(road,1))continue;
    tried++;
    open+=brought(road,1);
    mine={path:road.centreline,s:0};traffic.afresh();
    shut+=brought(road,1);
    // (Or whoever the question is about.)
    mine=null;ways=road.centreline.map(p=>({...p,t:0}));traffic.afresh();
    shut+=brought(road,1);
  }
  expect(tried).toBeGreaterThan(2);
  expect(open).toBeGreaterThan(0);
  expect(shut).toBe(0);
},60_000);

it('nor on the black car\'s own road at Chertsey 2, The Knoll, while the question is about it',async()=>{
  type P={x:number;z:number};type Road={centreline:P[]};
  const route=ALL_ROUTES.find(r=>r.id==='chertsey-london-2')!,{place}=await loadScene(route),zones=[{x:-62,z:449,radius:12},{x:-80,z:449,radius:12},{x:-93,z:461,radius:12},{x:-70,z:478,radius:14}];
  const learner={pose:{position:{x:26,y:0,z:399},heading:-1.05},speed:8},black=route.actors.filter(a=>a.id==='ring-car'||a.id==='knoll-car').flatMap(a=>a.path);
  const its=black.map(p=>({x:p.x,z:p.z,t:0}));let ways=its;
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>ways,keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true}) as unknown as
    {afresh():void;closedTo(r:Road,dir:1|-1):boolean;intoQuiet(r:Road,dir:1|-1):boolean;nearPlace(d:null,i:number,kind:string,l:unknown):{leg:{road:Road;dir:1|-1;exit?:unknown}}|null};
  // How many of 600 would come to stand short of the junction.
  const stood=()=>{
    traffic.afresh();
    return Array.from({length:600},()=>traffic.nearPlace(null,0,'car',learner)).filter(at=>at&&!at.leg.exit&&!traffic.intoQuiet(at.leg.road,at.leg.dir)&&traffic.closedTo(at.leg.road,at.leg.dir)).length;
  };
  expect(black.length).toBeGreaterThan(5);
  expect(stood()).toBe(0);
  // (With the way of somebody else alone known, there are some.)
  ways=[{x:9000,z:9000,t:0}];
  expect(stood()).toBeGreaterThan(0);
},60_000);
