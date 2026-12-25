import {describe,expect,it} from 'vitest';
import type {Location} from '../../src/contracts';
import type {ChallengeDef} from '../../src/decision/route';
import {decisionPath} from '../../src/decision/plan';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {pullUpPlace,pullUpProblems} from '../../tools/centres/pullUpPlace.mjs';
import {loadScene} from './decisionDrive';

const road=(id:string,centreline:{x:number;z:number}[],count=2)=>({id,name:id,centreline,oneway:false,lanes:{count,width:3}});
/** A road north, a side road on its left at z=0 and one on its right at z=-100, a bus stop on the left at z=-60. */
const place=(lanes=2)=>({furniture:[{kind:'bus-stop',position:{x:-lanes*1.5-1,z:-60}}],roads:[
  road('Main Road',[{x:0,z:200},{x:0,z:-200}],lanes),road('Left Lane',[{x:0,z:0},{x:-80,z:0}]),road('Right Lane',[{x:0,z:-100},{x:80,z:-100}])]}) as unknown as Location;
/** Pulling up with the car's middle at z, its near side `kerb` metres from the kerb. */
const stop=(z:number,kerb=.3,lanes=2)=>{const at={x:-(lanes*1.5-kerb-.9),z};
  return {id:'stop',title:'Pulling up on the left',instructAt:{x:at.x,z:z+60},stages:[{id:'approach'},{id:'stopped'}],
    place:{approach:{pause:{kind:'moving',at:{x:at.x,z:z+25}}},stopped:{pause:{kind:'stop',at}}}} as unknown as ChallengeDef};

describe('where a pull-up stops',()=>{
  it('measures from the car\'s nearer end to the mouth of a junction on either side',()=>{
    const at=pullUpPlace(place(),stop(-30))!;
    expect(at.kerb).toBeCloseTo(.3,5);
    // (The mouth of Left Lane is 3 m either side of z=0; the car's back is at z=-27.85.)
    expect(at.junctions.find(j=>j.road==='Left Lane')).toEqual({road:'Left Lane',side:'left',gap:expect.closeTo(24.85,5)});
    expect(pullUpProblems(place(),stop(-30))).toEqual([]);
    expect(pullUpProblems(place(),stop(-12))).toEqual([expect.stringContaining('6.8 m from the mouth of Left Lane on the left')]);
    expect(pullUpProblems(place(),stop(12))).toHaveLength(1);
    expect(pullUpProblems(place(),stop(-100))).toEqual([expect.stringContaining('across the mouth of Right Lane (on the right)')]);
  });
  it('a bus stop on the car\'s side, and room left at the kerb, are reported',()=>{
    expect(pullUpProblems(place(),stop(-55))).toEqual([expect.stringContaining('from a bus stop')]);
    expect(pullUpProblems(place(),stop(-30,.7))).toEqual([expect.stringContaining('0.70 m from the kerb')]);
    // (In the outer of two lanes.)
    expect(pullUpProblems(place(4),stop(-30,3.4,4))).toEqual([expect.stringContaining('3.40 m from the kerb')]);
  });
  it('measures on the car\'s way where a shift takes it nearer the kerb than the stop as written',()=>{
    const way=[{x:-1.8,z:60},{x:-1.8,z:-90}];
    expect(pullUpPlace(place(),stop(-30,.8),way)!.kerb).toBeCloseTo(.3,5);
    expect(pullUpProblems(place(),stop(-30,.8),way)).toEqual([]);
  });
  it('a slip road leaving beside the car is no kerb to stop at',()=>{
    const slip={...road('Slip',[{x:-1.5,z:20},{x:-3,z:-10},{x:-6,z:-50},{x:-14,z:-90}],1),oneway:true},at={...place(),roads:[place().roads[0]!,slip]} as unknown as Location;
    expect(pullUpProblems(at,stop(-30))).toContainEqual(expect.stringContaining('another road runs beside it on the left, Slip'));
    expect(pullUpProblems(at,stop(120))).toEqual([]);
  });
  it('every pull-up on the routes held to it stops in a good place',async()=>{
    // (Routes built before the check, 22 December 2026, are listed by tools/centres/pull_up_places.mjs until each is put right.)
    const HELD=['goodmayes-london-1','clacton-on-sea-1','clacton-on-sea-2','guildford-1','borehamwood-london-1','bradford-heaton-1','bradford-thornbury-1','glasgow-anniesland-1','greenford-horsenden-lane-1','leicester-cannock-street-1','pinner-london-1','southampton-maybush-1','swindon-1','swindon-2'];
    for(const id of HELD){
      const route=DECISION_ROUTES.find(r=>r.id===id)!,{place:at,keepClear}=await loadScene(route),path=decisionPath(at,route,keepClear)!;
      const ups=route.challenges.filter(c=>pullUpPlace(at,c,path));
      expect(ups.length,id).toBeGreaterThan(0);
      expect(ups.flatMap(c=>pullUpProblems(at,c,path)),id).toEqual([]);
    }
  },300_000);
});
