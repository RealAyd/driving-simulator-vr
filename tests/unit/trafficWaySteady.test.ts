import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

interface Way{points:{x:number;z:number}[];lengths:number[]}
interface Inside{location:{roads:Road[]};legOf(r:Road,dir:1|-1,from:undefined,kind:string):Way;waysAlong(r:Road):(1|-1)[];waysOn(leg:Way,kind:string):{road:Road;make():Way}[];
  wayAhead(d:object,reach:number):{x:number;z:number}[];afresh():void;meeting(way:object,car:object,now:number,cruise:number):string}

/**
 * Dudley 1: a cyclist comes along Dudley Road by the end of First Avenue, the lane the learner is to turn into, where two pieces of road join.
 * Whether its way meets that lane was asked five times a second, and the answer went by where along its way it was asked.
 */
it('one going straight on past a turning is so wherever it is asked, though its way jumps where two pieces of road join (Dudley, First Avenue)',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='dudley-1')!);
  // (The lane of First Avenue, up to Dudley Road, with the way it goes.)
  let lane=[[226.3,409.4],[227,411.3],[227.6,413.2]].map(([x,z])=>({x:x!,z:z!,t:8,h:-18/57.3}));
  const t=new Traffic(place,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1,careful:true,oncoming:true,ways:()=>lane}) as unknown as Inside;
  const on=t.location.roads.find(r=>r.id==='dudley-road-1583826080')!;
  // (Coming from the east.)
  const legs=t.location.roads.flatMap(r=>t.waysAlong(r).map(dir=>t.legOf(r,dir,undefined,'cycle'))).filter(l=>Math.hypot(l.points.at(-1)!.x-224,l.points.at(-1)!.z-412)<5&&l.points.at(-2)!.x>l.points.at(-1)!.x);
  const said=()=>{
    const ways=legs.flatMap(leg=>t.waysOn(leg,'cycle').filter(o=>o.road===on).map(o=>({leg,upcoming:o.make()}))),all=new Set<string>();
    for(const w of ways)for(let back=30;back>5;back-=.1)all.add(t.meeting(t.wayAhead({...w,s:w.leg.lengths.at(-1)!-back},95),{halfWidth:.35,halfLength:.9,kind:'cycle'},3,3));
    return [...all];
  };
  expect(said()).toEqual(['never']);
  // (And along Dudley Road itself, its own way, it meets whoever is there first.)
  lane=[[222,416],[220,417.1],[218,418.3]].map(([x,z])=>({x:x!,z:z!,t:0,h:-120/57.3}));
  t.afresh();
  expect(said()).toEqual(['meets']);
},60_000);
