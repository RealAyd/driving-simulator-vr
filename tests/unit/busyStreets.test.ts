import {describe,expect,it} from 'vitest';
import {colourOf} from '../../src/actors/colourNames';
import {picturedAt} from '../../src/decision/busy';
import {BUSY_SETS} from '../../src/decision/busySets';
import {gatherRound} from '../../src/decision/gather';
import {ALL_ROUTES} from '../../src/decision/routes';
import {aheadAtQuestions} from '../../src/world/routeWays';
import {turnFor} from '../../src/world/peopleMesh';
import {EVERYDAY,drive} from './decisionDrive';

const lens={halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*390/844)};
const route=(id:string)=>ALL_ROUTES.find(r=>r.id===id)!;

describe('everyday traffic brought into the picture at a question (a trial on three sets)',()=>{
  it('a place counts where the picture shows it: not under the panel, behind the camera or before the one asked about',()=>{
    const seen=picturedAt([],lens),m={key:'a',in:10,car:{x:0,z:0,heading:0},about:{x:-3,z:-40},frame:{yaw:0,pitch:28},right:false,through:false};
    // (Coming the other way, 20 m on; far to the left, where the panel is; behind; and just before whoever is asked about.)
    expect(seen(m,{x:3.2,z:-20},Math.PI)).toBeGreaterThan(24/390);
    expect(seen(m,{x:-40,z:-20},Math.PI)).toBe(0);
    expect(seen(m,{x:3,z:30},Math.PI)).toBe(0);
    expect(seen(m,{x:-2.6,z:-34},0)).toBe(0);
    // (With the buttons at the right it is the other side that is covered.)
    expect(seen({...m,key:'b',right:true},{x:40,z:-20},Math.PI)).toBe(0);
  });
  it('more people walk by those sets alone',()=>{
    for(const id of BUSY_SETS)expect(gatherRound([route(id)])!.busy,id).toBe(true);
    expect(gatherRound([route('hull-2')])!.busy).toBeUndefined();
  });
  it('people are added ahead of the car at a question, not behind it or far off, and in those sets alone',()=>{
    const gather={at:[],clear:[],driven:[],seen:[[{x:0,z:0},{x:0,z:-20}] as [{x:number;z:number},{x:number;z:number}]]};
    const ahead=aheadAtQuestions({gather:{...gather,busy:true}},30);
    expect([ahead({x:4,z:-20}),ahead({x:4,z:20}),ahead({x:4,z:-40})]).toEqual([true,false,false]);
    expect(aheadAtQuestions({gather},30)({x:4,z:-20})).toBe(false);
  });
  it('of the people added, one close to the camera is drawn in full before somebody far off, and nobody else is',()=>{
    const near=turnFor('more-1',true,8);
    expect(near).toBeLessThan(turnFor('walker-1',false,50));expect(near).toBeGreaterThan(turnFor('actor-1',false,60));
    expect(turnFor('more-1',true,20)).toBeGreaterThan(turnFor('walker-1',false,60));
  });
  it('at the questions of a set there is traffic ahead at most of them, none of it in the way, and the drive passes',async()=>{
    const r=await drive({},null,EVERYDAY,4,route('paisley-1')),ahead=r.pauses.map(p=>p.traffic.filter(t=>{const x=t.x-p.car.position.x,z=t.z-p.car.position.z,d=Math.hypot(x,z);return d>8&&d<80&&(x*Math.sin(p.car.heading)-z*Math.cos(p.car.heading))/d>.55}).length);
    expect(r.result?.passed).toBe(true);expect(r.pauses.flatMap(p=>p.quiet)).toEqual([]);expect(r.closestTraffic,r.closestTrafficWho).toBeGreaterThan(.25);
    // (Nobody could be taken for the car the words name: of its kind and called by its colour.)
    const alike=r.pauses.flatMap(p=>p.at.challenge.starts.flatMap(n=>{const w=route('paisley-1').actors.find(q=>q.id===n.actor)!,k=w.kind==='cyclist'?'cycle':w.kind??'car',c=colourOf(w.name);
      return p.traffic.filter(t=>{const x=t.x-p.car.position.x,z=t.z-p.car.position.z;return t.kind===k&&(!c||colourOf(t.colour)===c)&&Math.hypot(x,z)<60&&x*Math.sin(p.car.heading)-z*Math.cos(p.car.heading)>0}).map(t=>`${p.at.challenge.id}/${p.at.stage.id}: ${t.id} ${t.colour}`)}));
    expect(alike).toEqual([]);
    // (9 or 10 of 16; 2 or 3 without. Six patterns.)
    expect(ahead.filter(n=>n>0).length).toBeGreaterThan(7);
  },300_000);
});
