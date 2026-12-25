import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {roadHalfWidth,onOtherCarriageway,sampleRoad} from '../../src/world/roadGeometry';
import {Boxes,Spots} from '../../src/world/spots';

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
describe('things found by the box round them',()=>{
  const n=(k:number)=>(k*7919%1000)-500,all=Array.from({length:300},(_,i)=>({i,x0:n(i),x1:n(i)+(i%17)*9,z0:n(i*3+1),z1:n(i*3+1)+(i%5)*30})),by=new Boxes(all);
  it('are the same ones, in the same order, as trying each',()=>{
    for(let k=0;k<400;k++){
      const p={x:n(k*11+3)*1.2,z:n(k*5+2)*1.2},b={x0:p.x,x1:p.x+k%90,z0:p.z,z1:p.z+k%70};
      expect(by.at(p).map(q=>q.i)).toEqual(all.filter(q=>p.x>=q.x0&&p.x<=q.x1&&p.z>=q.z0&&p.z<=q.z1).map(q=>q.i));
      expect(by.any(b)).toBe(by.over(b).length>0);
      expect(by.over(b).map(q=>q.i)).toEqual(all.filter(q=>b.x1>=q.x0&&b.x0<=q.x1&&b.z1>=q.z0&&b.z0<=q.z1).map(q=>q.i));
    }
  });
});
