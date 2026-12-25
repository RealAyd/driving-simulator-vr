import {expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {roadHalfWidth,onOtherCarriageway,sampleRoad} from '../../src/world/roadGeometry';
import {Spots} from '../../src/world/spots';

/** The same "random" numbers every time. */
const dice=(seed:number)=>()=>(seed=seed*16807%2147483647)/2147483647;

it('finds what trying every place finds, on both sides of zero',()=>{
  const rand=dice(7),at=()=>({x:rand()*60-30,z:rand()*60-30}),places=Array.from({length:120},at),spots=new Spots(4,places);
  let hits=0;
  for(let k=0;k<3000;k++){
    const p=at(),d=rand()*4,near=places.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<d);
    if(near)hits++;
    expect(spots.near(p,d)).toBe(near);
  }
  expect(hits).toBeGreaterThan(300);
});

it('a road is found from beside any of its pieces, long and bent as it may be, as trying every road finds it',()=>{
  const rand=dice(11),roads=Array.from({length:30},(_,i)=>({id:`r${i}`,name:'',centreline:Array.from({length:4},()=>({x:rand()*800-400,z:rand()*800-400})),lanes:{count:2,width:3},pavementWidth:i%3}));
  const l=parseLocation({schemaVersion:1,id:'l',name:'l',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',roads,spawn:{position:{x:0,z:0},headingDeg:0,roadId:'r0'}});
  let hits=0;
  for(let k=0;k<4000;k++){
    const x=rand()*900-450,z=rand()*900-450,on=l.roads.some(r=>r.id!=='r3'&&sampleRoad(r,x,z).distance<=roadHalfWidth(r)+1.5);
    if(on)hits++;
    expect(onOtherCarriageway(l,x,z,'r3',1.5)).toBe(on);
  }
  expect(hits).toBeGreaterThan(300);
});
