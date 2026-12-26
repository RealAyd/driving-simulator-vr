import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {inLane} from '../../src/decision/inLane';
import {decisionPath,streetFurniture} from '../../src/decision/plan';
import {shifted} from '../../src/decision/shifts';
import type {DecisionRoute} from '../../src/decision/route';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {prepareRoundabouts} from '../../src/world/roundabouts';

/** The learner's car, 1.75 m across, keeps its whole width in its lane (inLane.ts). */
describe('the car in its lane',()=>{
  const place=(over:object={},more:object[]=[])=>parseLocation({schemaVersion:1,id:'lane',name:'Lane',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'street',name:'High Street',centreline:[{x:0,z:200},{x:0,z:-200}],lanes:{count:2,width:3},pavementWidth:2,...over},...more],crossings:[],buildings:[],spawn:{position:{x:-1.5,z:190},headingDeg:0,roadId:'street'}});
  // North up the left-hand lane (its middle 1.5 m left of the road's).
  const lane=(x=-1.5):Vec2[]=>Array.from({length:120},(_,i)=>({x,z:180-i*3}));
  const at=(path:Vec2[],z:number)=>path.reduce((a,b)=>Math.abs(b.z-z)<Math.abs(a.z-z)?b:a).x;
  const steep=(path:Vec2[])=>Math.max(...path.slice(1).map((p,i)=>Math.abs(p.x-path[i]!.x)/Math.abs(p.z-path[i]!.z)));

  it('leaves a way that fits as it is',()=>{const way=lane();expect(inLane(place(),way)).toBe(way)});

  it('moves a way off the kerb, and off the middle line, no further than it needs and without a swerve',()=>{
    const left=inLane(place(),shifted(lane(),[{from:{x:-1.5,z:20},to:{x:-1.5,z:-20},left:1.5}]));
    expect(at(left,0)).toBeCloseTo(-3+.875+.25,1);expect(at(left,120)).toBe(-1.5);expect(steep(left)).toBeLessThan(.17);
    const right=inLane(place(),shifted(lane(),[{from:{x:-1.5,z:20},to:{x:-1.5,z:-20},left:-1.2}]));
    expect(at(right,0)).toBeCloseTo(-.875-.1,1);
  });

  it('goes out over the middle line past a car parked at the kerb, and in again',()=>{
    const out=shifted(lane(),[{from:{x:-1.5,z:4},to:{x:-1.5,z:-4},left:-1.2}]),car={x:-2.1,z:0,heading:0,halfWidth:.9,halfLength:2.2};
    expect(at(inLane(place(),out,[car]),0)).toBeCloseTo(-.3,1);
    // (No car there: it stays on its own side.)
    expect(at(inLane(place(),out),0)).toBeLessThan(-.9);
  });

  it('keeps clear of a post on the road, wherever it stands, and only posts on the road are looked at',()=>{
    const post=(x:number,z:number)=>({kind:'wall' as const,id:'p',position:{x,y:0,z},size:{width:.2,depth:.2,height:1},headingDeg:0});
    const [on,...none]=streetFurniture(place(),[post(-.4,0),post(-3.4,40)] as unknown as Parameters<typeof streetFurniture>[1]);
    expect(on).toMatchObject({x:-.4,z:0});expect(none).toEqual([]);
    expect(at(inLane(place(),lane(),[on!]),0)).toBeCloseTo(-.4-.1-.3-.875,1);
  });

  it('is out past a parked car only as far as it needs',()=>{
    // (Planned far out, as round a bend: a car's width and .65 m from the parked one, then in again.)
    const far=shifted(lane(),[{from:{x:-1.5,z:20},to:{x:-1.5,z:-60},left:-2.5}]),car={x:-2.1,z:0,heading:0,halfWidth:.9,halfLength:2.2};
    const way=inLane(place(),far,[car]);
    expect(at(way,0)).toBeCloseTo(-2.1+.9+.65+.875,1);expect(at(way,-50)).toBeLessThan(-.9);
    const route={id:'lane-1',title:'',scene:'lane',briefing:'',start:{x:-1.5,z:180,headingDeg:0},through:[{x:-1.5,z:-150}],actors:[],challenges:[]} as DecisionRoute;
    const town=place({},[{id:'side',name:'Side Street',centreline:[{x:0,z:-100},{x:80,z:-100}],lanes:{count:2,width:3},pavementWidth:2}]);
    expect(at(decisionPath(town,route,[car])!,0)).toBeGreaterThan(-.5);
  });

  it('keeps to its side of the middle line round a bend in the road it is on',()=>{
    const bent=place({centreline:[{x:0,z:200},{x:0,z:0},{x:80,z:-160}]}),k=Math.hypot(80,160),ux=80/k,uz=-160/k;
    // (Planned on the middle line round the bend: its right side .875 m over it.)
    const way=inLane(bent,[...Array.from({length:60},(_,i)=>({x:-1.5+Math.max(0,1.5-Math.max(0,177-i*3-20)/10),z:177-i*3})),...Array.from({length:50},(_,i)=>{const s=3+i*3,off=Math.min(1.5,Math.max(0,s-20)/10);return {x:ux*s+uz*off,z:uz*s-ux*off}})]);
    for(const p of way){const s=p.x*ux+p.z*uz,right=p.z>=0?p.x:(s>0?-(p.x*uz-p.z*ux):0);if(p.z>4||s>4)expect(right,`${p.x.toFixed(1)}, ${p.z.toFixed(1)}`).toBeLessThan(-.9)}
  });

  it('is on its own side by the time a one-way road becomes a two-way one',()=>{
    const l=place({centreline:[{x:0,z:0},{x:0,z:-200}]},[{id:'one-way',name:'High Street',centreline:[{x:0,z:200},{x:0,z:0}],lanes:{count:2,width:3},oneway:true,pavementWidth:2}]);
    const way=inLane(l,lane().map(p=>({...p,x:p.z>0?1.5:Math.max(-1.5,1.5+p.z/10)})));
    expect(at(way,150)).toBe(1.5);expect(at(way,-6)).toBeLessThan(-.9);expect(steep(way)).toBeLessThan(.2);
  });

  it('keeps clear of both kerbs in a street one car wide',()=>{
    const narrow=place({lanes:{count:1,width:2.5}});
    for(const x of [-.4,.4])expect(Math.abs(at(inLane(narrow,lane(x)),0))).toBeCloseTo(.125,2);
  });

  it('keeps off what is narrow between two of the points it is planned at, and adds no more points than it needs',()=>{
    const long=(x:number)=>Array.from({length:40},(_,i)=>({x,z:180-i*9})),post={x:-.4,z:-4.5,halfWidth:.1,halfLength:.1};
    const way=inLane(place(),long(-1.5),[post]),beside=way.flatMap((p,i)=>{const q=way[i+1];return q&&p.z>=post.z&&q.z<=post.z?[p.x+(q.x-p.x)*(p.z-post.z)/(p.z-q.z)]:[]})[0]!;
    expect(beside).toBeCloseTo(-.4-.1-.3-.875,1);
    expect(way.length).toBeLessThan(60);
    expect(way.filter(p=>p.z>60).length).toBe(long(0).filter(p=>p.z>60).length);
  });

  it('goes round the left of a keep-left bollard, though it was planned through it or to its right',async()=>{
    const node=(m:string)=>import(/* @vite-ignore */ m),{gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const town=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/birmingham-kingstanding-route-1.json.gz')).toString()).location);
    prepareRoundabouts(town);
    const b=layoutRoundabouts(town).bollards.find(q=>Math.hypot(q.at.x+491.1,q.at.z+251.1)<1)!;
    for(const back of [1,-1])for(const over of [-.3,0,.4]){
      const f={x:b.travel.x*back,z:b.travel.z*back},r={x:-f.z,z:f.x};
      // (Not on over the roundabout's island.)
      const way=inLane(town,Array.from({length:25},(_,i)=>i-(back>0?21:3)).map(d=>({x:b.at.x+f.x*d+r.x*over,z:b.at.z+f.z*d+r.z*over})));
      const right=Math.max(...way.filter(p=>Math.abs((p.x-b.at.x)*f.x+(p.z-b.at.z)*f.z)<2).map(p=>(p.x-b.at.x)*r.x+(p.z-b.at.z)*r.z));
      // (With the .3 m, and the .1 m its front corner loses coming off the ring.)
      expect(right,`${back} ${over}`).toBeLessThan(-.875-.17-.4);
    }
  });

  it('is on its own side as it joins a road by a gentle left, as from a slip road',()=>{
    // (The slip comes in at .6 radians from the left; planned on over the middle line of the road joined.)
    const k={x:Math.sin(.6),z:-Math.cos(.6)},join=place({},[{id:'slip',name:'Slip',centreline:[{x:-80*k.x,z:-80*k.z},{x:0,z:0}],lanes:{count:1,width:3},oneway:true,pavementWidth:2}]);
    const way=inLane(join,[...Array.from({length:26},(_,i)=>({x:(i-26)*3*k.x,z:(i-26)*3*k.z})),...Array.from({length:30},(_,i)=>({x:-.2,z:-2-i*2}))]);
    for(const p of way)if(p.z<-2.5&&p.z>-6)expect(p.x,`${p.z.toFixed(1)}`).toBeLessThan(-.9);
  });
});
