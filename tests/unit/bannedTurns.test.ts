import {describe,expect,it} from 'vitest';
import {bannedTurns,bansAt,middleOf,type Ban} from '../../tools/centres/bannedTurns.mjs';
import data from '../../tools/centres/banned_turns.json';
import {parseLocation} from '../../src/contracts';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {PLAN_REACH} from '../../src/decision/plan';
import {RoadNetwork} from '../../src/test/route';
// @ts-ignore (node, for the tests only)
import {readFileSync} from 'node:fs';
// @ts-ignore (node, for the tests only)
import {gunzipSync} from 'node:zlib';

const line=(...p:[number,number][])=>p.map(([x,z])=>({x,z}));
/** A way by these corners, a point every 2 m. */
const way=(...p:[number,number][])=>p.slice(1).flatMap(([x,z],i)=>{const [a,b]=p[i]!,n=Math.round(Math.hypot(x-a,z-b)/2);return Array.from({length:n},(_,k)=>({x:a+(x-a)*k/n,z:b+(z-b)*k/n}))});
/** North up to a crossroads at 0,0, and from there west, north or east. */
const ban=(kind:string,to:[number,number])=>[{id:1,kind,from:line([0,25],[0,0]),via:line([0,0]),to:line([0,0],to)}];

describe('banned turns on a way',()=>{
  const left=way([0,80],[0,0],[-80,0]),on=way([0,80],[0,0],[0,-80]),right=way([0,80],[0,0],[80,0]);
  it('one is found where the way makes it, not where it goes another way or comes from the other side',()=>{
    expect(bannedTurns(right,ban('no_right_turn',[25,0]))).toEqual([{id:1,kind:'no_right_turn',s:78,x:0,z:2}]);
    for(const other of [left,on,[...right].reverse()])expect(bannedTurns(other,ban('no_right_turn',[25,0]))).toEqual([]);
  });
  it('where there is only one way to go, any other is found',()=>{
    expect(bannedTurns(on,ban('only_left_turn',[-25,0]))).toHaveLength(1);
    expect(bannedTurns(right,ban('only_left_turn',[-25,0]))).toHaveLength(1);
    expect(bannedTurns(left,ban('only_left_turn',[-25,0]))).toEqual([]);
  });
  it('a lane of its own beside the junction is another road, and right',()=>{
    expect(bannedTurns(way([0,80],[0,20],[20,0],[80,0]),ban('no_right_turn',[25,0]))).toEqual([]);
  });
  it('a turn back over the gap between two carriageways is found',()=>{
    const back=[{id:2,kind:'no_u_turn',from:line([0,25],[0,0]),via:line([0,0],[12,0]),to:line([12,0],[12,25])}];
    expect(bannedTurns(way([0,80],[0,0],[12,0],[12,80]),back)).toHaveLength(1);
    expect(bannedTurns(way([0,80],[0,0],[80,0]),back)).toEqual([]);
  });
});

it('no set on offer sends the learner round a banned turn',()=>{
  const by=new Map<string,typeof DECISION_ROUTES[number][]>();
  for(const r of DECISION_ROUTES)by.set(r.scene,[...by.get(r.scene)??[],r]);
  let sets=0;
  for(const [scene,routes] of by){
    const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location),net=new RoadNetwork(place),bans=bansAt(place,data);
    for(const r of routes){
      const start=net.locate(r.start.x,r.start.z,r.start.headingDeg*Math.PI/180),legs=(start&&net.planThrough(start,r.through,20,PLAN_REACH))?.legs;
      if(!legs||bannedTurns(middleOf(legs),bans).length)sets++;
    }
  }
  // (Which ones is not said here: the repository and its logs are public. `node tools/centres/banned_turns.mjs all` lists them.)
  expect(sets,'sets with a banned turn: node tools/centres/banned_turns.mjs all').toBe(0);
},900_000);
