import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {crowdOptions,layoutCrowd,personPose} from '../../src/world/crowd';
import {layoutTownscape} from '../../src/world/townscape';
import {layoutSignage} from '../../src/world/signage';
import {surfaceAt} from '../../src/world/roadGeometry';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

/** People on the pavements (crowd.ts): on a scenario route, gathered round each scenario. */
describe('people round a scenario',()=>{
  const box=(x0:number,x1:number,z0:number,z1:number)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
  const place=(use:'shop'|'residential')=>parseLocation({schemaVersion:1,id:'busy',name:'Busy',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',streetParking:.3,
    roads:[{id:'street',name:'High Street',centreline:[{x:-250,z:0},{x:250,z:0}],lanes:{count:2,width:3},pavementWidth:2.6}],
    crossings:[{id:'zebra',kind:'zebra',roadId:'street',along:270,width:3}],
    buildings:Array.from({length:24},(_,i)=>[-1,1].map(s=>({id:`b-${i}-${s}`,footprint:box(-245+i*20,-232+i*20,...(s<0?[-18,-8]:[8,18]) as [number,number]),height:7,use,levels:2}))).flat(),
    spawn:{position:{x:-200,z:1.5},headingDeg:90,roadId:'street'}});
  // Someone the scenario is about, crossing at x = −30; the scenario itself at x = 0.
  const way=[{x:-30,z:-5},{x:-30,z:5}];
  const crowd=(use:'shop'|'residential',gathered=true,at=[{x:0,z:0}])=>{
    const l=place(use);if(gathered)l.gather={at,clear:[way],driven:[]};
    const layout=layoutTownscape(l);
    return {l,people:layoutCrowd(l,layout,layoutSignage(l,layout),crowdOptions(l))};
  };
  const near=(p:{x:number;z:number},far=65)=>Math.hypot(p.x,p.z)<far;

  it('fills a street of homes, and a shopping street more, close to the scenario',()=>{
    const count=(use:'shop'|'residential',gathered=true)=>crowd(use,gathered).people.filter(p=>near(personPose(p,0),80)).length;
    expect(count('residential')).toBeGreaterThanOrEqual(12);
    expect(count('shop')).toBeGreaterThan(count('residential'));
  });

  it('keeps everyone on the pavement, and away from the crossing and whoever the scenario is about',()=>{
    const {l,people}=crowd('shop');
    for(const p of people)for(let t=0;t<120;t+=1.5){
      const q=personPose(p,t);
      expect(surfaceAt(l,q.x,q.z)?.kind,`${p.id} at ${t} s`).toBe('pavement');
      expect(Math.abs(q.x- -30),`${p.id} at ${t} s`).toBeGreaterThan(6);
      expect(Math.abs(q.x-20),`${p.id} at ${t} s`).toBeGreaterThan(6);
    }
  });

  it('turns back well short of a side road or the end of the street: nobody looks about to step out where there is no crossing',()=>{
    const l=place('shop');l.gather={at:[{x:-150,z:0},{x:0,z:0},{x:150,z:0}],clear:[],driven:[]};
    for(const x of [-120,-60,90])l.roads.push({...l.roads[0]!,id:`side-${x}`,name:`Side ${x}`,centreline:[{x,z:3},{x,z:120}]});
    const layout=layoutTownscape(l);
    for(const gathered of [true,false]){
      const people=layoutCrowd(gathered?l:{...l,gather:undefined} as typeof l,layout,layoutSignage(l,layout)).filter(p=>p.kind==='walker');
      expect(people.length).toBeGreaterThan(10);
      for(const p of people)for(let t=0;t<120;t+=1){
        const q=personPose(p,t);if(!q.walking)continue;
        for(let d=1;d<=7;d++)expect(surfaceAt(l,q.x+Math.sin(q.heading)*d,q.z-Math.cos(q.heading)*d)?.kind,`${p.id} at ${t} s, ${d} m on`).not.toBe('carriageway');
      }
    }
  });

  it('turns round by way of the wall side: nobody faces the carriageway beside them, at any moment',()=>{
    for(const gathered of [true,false]){
      const {l,people}=crowd('shop',gathered),walkers=people.filter(p=>p.kind==='walker');
      expect(walkers.length).toBeGreaterThan(5);
      for(const p of walkers)for(let t=0;t<120;t+=.2){
        const q=personPose(p,t);
        for(let d=.5;d<=6;d+=.5)expect(surfaceAt(l,q.x+Math.sin(q.heading)*d,q.z-Math.cos(q.heading)*d)?.kind,`${p.id} at ${t.toFixed(1)} s, ${d} m ahead`).not.toBe('carriageway');
      }
    }
  });

  it('does not turn round on a strip of pavement between two roads, looking about to step out into the other (Gosforth 1)',()=>{
    const l=place('shop');l.gather={at:[{x:-100,z:0},{x:100,z:0}],clear:[],driven:[]};
    // A second road behind the far pavement, all along it.
    l.roads.push({...l.roads[0]!,id:'service',name:'Service Road',centreline:[{x:-250,z:-8.6},{x:250,z:-8.6}]});
    const layout=layoutTownscape(l);
    for(const gathered of [true,false]){
      const people=layoutCrowd(gathered?l:{...l,gather:undefined} as typeof l,layout,layoutSignage(l,layout)).filter(p=>p.kind==='walker');
      expect(people.length).toBeGreaterThan(5);
      for(const p of people)for(let t=0;t<120;t+=.5){
        const q=personPose(p,t);
        for(let d=1;d<=2;d++)expect(surfaceAt(l,q.x+Math.sin(q.heading)*d,q.z-Math.cos(q.heading)*d)?.kind,`${p.id} at ${t} s, ${d} m on`).not.toBe('carriageway');
      }
    }
  });

  it('has children, each with a grown-up beside them, and people stopped to talk to each other',()=>{
    const {people}=crowd('shop',true,[-160,-80,0,80,160].map(x=>({x,z:0}))),children=people.filter(p=>p.child);
    expect(children.length).toBeGreaterThan(0);
    for(const c of children){
      expect(c.look.height).toBeLessThan(1.6);
      for(const t of [0,20,55]){const q=personPose(c,t);expect(people.some(p=>!p.child&&(o=>Math.hypot(o.x-q.x,o.z-q.z)<1)(personPose(p,t)))).toBe(true)}
    }
    const talking=people.filter(p=>p.kind==='stander'&&p.talking);
    expect(talking.length).toBeGreaterThan(0);
    for(const p of talking){const at=personPose(p,0);expect(talking.some(o=>o!==p&&(q=>Math.hypot(q.x-at.x,q.z-at.z)<1)(personPose(o,0)))).toBe(true)}
  });
});

it('nobody walks through somebody waiting for a bus or stopped to talk (Peterhead, Downpatrick)',async()=>{
  for(const id of ['peterhead-1','downpatrick-1']){
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id===id)!),layout=layoutTownscape(place),people=layoutCrowd(place,layout,layoutSignage(place,layout));
    const standing=people.flatMap(p=>p.kind==='stander'?[p]:[]),through=new Set<string>();
    expect(standing.length).toBeGreaterThan(20);
    for(const p of people)if(p.kind==='walker')for(let t=0;t<120;t+=.25){const q=personPose(p,t);for(const s of standing)if(Math.hypot(s.x-q.x,s.z-q.z)<.45)through.add(`${p.id} ${s.id}`)}
    expect([...through],id).toEqual([]);
  }
},120000);
