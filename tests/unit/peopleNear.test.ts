import {describe,expect,it,vi} from 'vitest';
vi.mock('../../src/assets/models',()=>import('./shippedModels'));
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Quaternion} from '@babylonjs/core/Maths/math.vector';
import {Scene,TransformNode,Vector3} from '../../src/engine/babylon';
import {needOf} from '../../src/world/peopleMesh';
import {AnimatedPeople,PERSON_MODELS,type AnimatedFigure} from '../../src/world/animatedPeople';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

// Bromley 1, stepping out: walkers close before the question's camera were the plain figures, the full ones behind it.
describe('who is drawn as a full figure',()=>{
  const eye={x:0,z:0,fx:0,fz:-1};
  it('those nearest the camera, one behind it as if much further',()=>{
    expect(needOf({x:0,z:-20},eye)).toBe(20);
    expect(needOf({x:14,z:-14},eye)).toBeCloseTo(19.8,1);
    expect(needOf({x:0,z:12},eye)).toBe(30);
    const order=[{x:0,z:10},{x:2,z:-24},{x:-3,z:-8},{x:0,z:-34}].sort((a,b)=>needOf(a,eye)-needOf(b,eye));
    expect(order.map(p=>p.z)).toEqual([-8,-24,10,-34]);
  });
  it('someone who comes near takes the figure of whoever needs it least, and they do not take turns',()=>{
    // (The choice alone: the copies are stand-ins, with nothing drawn.)
    const slots=Array.from({length:4},(_,i)=>({model:i,child:false,height:1.75,owner:null as string|null,node:{setEnabled(){}}}));
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots,place(){}}) as unknown as AnimatedPeople;
    const of=(...ids:string[]):AnimatedFigure[]=>ids.map(id=>({id,height:1.75,pose:{} as AnimatedFigure['pose'],priority:false,child:false}));
    expect([...people.update(of('a','b','c','d','e','f'),0)].sort()).toEqual(['a','b','c','d']);
    const held=new Map(slots.map(s=>[s.owner,s.model]));
    // f comes to the front; d, now last but one, gives up its own.
    expect([...people.update(of('f','a','b','c','e','d'),1)].sort()).toEqual(['a','b','c','f']);
    for(const id of ['a','b','c'])expect(slots.find(s=>s.owner===id)!.model).toBe(held.get(id));
    // Two about as near as one another change places: nobody's figure changes.
    const before=slots.map(s=>s.owner).join();
    people.update(of('f','a','b','e','c','d'),2);expect(slots.map(s=>s.owner).join()).toBe(before);
  });
  it('never a child\'s figure for a grown-up, nor the other way about',()=>{
    const slots=[false,true].map((child,i)=>({model:i,child,height:1.75,owner:null as string|null,node:{setEnabled(){}}}));
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots,place(){}}) as unknown as AnimatedPeople;
    const one=(id:string,child=false):AnimatedFigure=>({id,height:1.75,pose:{} as AnimatedFigure['pose'],priority:false,child});
    people.update([one('a'),one('kid',true)],0);
    // The child is the furthest off of all, and keeps its own; the grown-up who came near has nobody's to take.
    expect([...people.update([one('b'),one('a'),one('c'),one('d'),one('e'),one('f'),one('kid',true)],1)].sort()).toEqual(['a','kid']);
    expect(slots.find(s=>s.owner==='kid')!.child).toBe(true);
  });
});

// Erith 1, Picardy Street: the man on the crossing was all in beige on a grey road, and not to be made out from the car. So was he
// at 28 questions of a round, one visit's people drawn (tools/looks/questions.cjs --people).
describe('someone a question is about',()=>{
  const crossing=ALL_ROUTES.find(r=>r.id==='erith-london-1')!.actors.find(a=>a.id==='picardy-crossing-pedestrian')!,faint=['rb-man-5','rb-woman-7'];
  const others=PERSON_MODELS.map(url=>url.split('/').pop()!.slice(0,-4)).filter(n=>!faint.includes(n));
  const of=(id:string,priority:boolean,x=0):AnimatedFigure=>({id,height:1.75,pose:{x,y:0,z:0,heading:0,stride:0,walking:false},priority,child:false});
  it('wears what can be seen on a road, whoever the visit loads and whoever is about',async()=>{
    for(let visit=0;visit<3;visit++){
      const scene=new Scene(new NullEngine()),people=(await AnimatedPeople.load(scene,()=>.5,[...faint,...others.slice(visit*6,visit*6+9)]))!;
      const looks=()=>new Map(people.drawn().map(d=>[d.id,d.model.slice(0,-4)])),passers=Array.from({length:14},(_,i)=>of(`walker-${i}`,false,i));
      // Each of a few hundred names, alone; the crossing's own among them.
      for(const id of [crossing.id,...Array.from({length:300},(_,i)=>`p${i}`)]){people.update([of(`actor-${id}`,true)],0);expect(faint).not.toContain(looks().get(`actor-${id}`))}
      // With everybody else's copy in use, and come upon after them.
      people.update(passers,1);expect([...looks().values()]).toEqual(expect.arrayContaining(faint));
      people.update([...passers,of(`actor-${crossing.id}`,true)],2);
      expect(looks().has(`actor-${crossing.id}`)).toBe(true);expect(faint).not.toContain(looks().get(`actor-${crossing.id}`));
      scene.dispose();
    }
  },60000);
});

describe('someone stepping out',()=>{
  // (Halifax 1, Stretchgate Lane: only the top of their head above an orange car. Scarborough 1, Hinderwell Road: dark clothes, a dark car a step behind.)
  it.each([['halifax-1','stretchgate-pedestrian'],['blackburn-with-darwen-1','commercial-return-pedestrian'],['scarborough-1','hinderwell-pedestrian'],['ipswich-1','bluestem-east-pedestrian'],
    ['newton-abbot-1','quay-pedestrian'],['newport-gwent-1','avenue-pedestrian'],['ullapool-1','terrace-pedestrian'],['kirkcaldy-1','miller-pedestrian'],['burgess-hill-1','albert-pedestrian'],['newtownards-1','circular-pedestrian']])(
    'has no parked car before them, nor right behind, as the learner is asked (%s %s)',async(id,scenario)=>{
      const route=ALL_ROUTES.find(r=>r.id===id)!,{pause,when}=route.challenges.find(c=>c.id===scenario)!.place['approach']!,from=pause.at,to=when!.at;
      const far=Math.hypot(to.x-from.x,to.z-from.z),u={x:(to.x-from.x)/far,z:(to.z-from.z)/far},{kerb}=await loadScene(route);
      expect(kerb.length).toBeGreaterThan(0);
      expect(kerb.filter(k=>{const x=k.x-from.x,z=k.z-from.z,on=x*u.x+z*u.z;return on>far-15&&on<far+12.5&&Math.abs(x*u.z-z*u.x)<2.3}).map(k=>[k.x,k.z])).toEqual([]);
    },60000);
  it('is not behind a garden hedge of our own: it is cut low, and no other is (Kings Lynn 1, the Tennyson Avenue lights)',async()=>{
    const {strips}=(await loadScene(ALL_ROUTES.find(r=>r.id==='kings-lynn-1')!)).layout!,at=(s:{a:{x:number;z:number};b:{x:number;z:number}})=>Math.hypot((s.a.x+s.b.x)/2+1027.2,(s.a.z+s.b.z)/2+993.7);
    expect(strips.filter(s=>at(s)<1).map(s=>[s.kind,s.height])).toEqual([['hedge',.4]]);
    expect(strips.filter(s=>s.height<.5&&at(s)>1)).toEqual([]);
  },60000);
  it('the car that hid them is parked along the same kerb instead, as it was, clear of the rest (Blackburn 1, Commercial Road)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='blackburn-with-darwen-1')!,cars=async(clear:boolean)=>(await loadScene(route,clear)).layout!,[was,now]=[await cars(false),await cars(true)];
    const it0=was.cars.find(c=>Math.hypot(c.x-32.3,c.z+92.3)<.5)!,moved=now.cars.find(c=>c.id===it0.id)!,block=now.colliders.find(c=>c.id===it0.id)!;
    expect([moved.model,moved.colour]).toEqual([it0.model,it0.colour]);
    expect(Math.hypot(moved.x-it0.x,moved.z-it0.z)).toBeGreaterThan(40);
    expect([block.position.x,block.position.z]).toEqual([moved.x,moved.z]);
    // (On the same side of the road, facing as those that park there do.)
    expect(Math.cos(moved.heading-it0.heading)).toBeGreaterThan(.95);
    expect(now.cars.filter(c=>c!==moved&&Math.hypot(c.x-moved.x,c.z-moved.z)<5)).toEqual([]);
  },60000);
});

describe('looking along the road',()=>{
  // (Most of the models have no clip for it: they stood staring ahead at the kerb.)
  it.each([[1],[-1]])('someone whose model has no clip for looking turns their head, to the right and to the left (scaled %s across)',across=>{
    const scene=new Scene(new NullEngine()),of=(name:string,parent:TransformNode|null)=>{const n=new TransformNode(name,scene);n.parent=parent;return n};
    const node=of('node',null),inner=of('inner',node);inner.rotation.y=Math.PI;
    const root=of('root',inner);root.scaling.x=across;
    const neck=of('p-Neck',root),head=of('p-Head',neck),still=()=>{for(const b of [neck,head])b.rotationQuaternion=Quaternion.Identity()};
    const idle={from:0,to:60,targetedAnimations:[],start(){},pause(){},stop(){},goToFrame:still};
    const slot={model:0,child:false,height:1.75,walk:1.4,node,inner,clips:new Map([['Idle',idle]]),playing:null,owner:null,head:[neck,head],turned:0,at:0};
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots:[slot],modelFor:()=>0}) as unknown as AnimatedPeople;
    let t=0;const faces=(heading:number,look?:'left'|'right')=>{
      for(let i=0;i<60;i++)people.update([{id:'a',height:1.75,pose:{x:0,y:0,z:0,heading,stride:0,walking:false,...(look?{look}:{})},priority:true,child:false}],t+=1/60);
      return Vector3.TransformNormal(new Vector3(0,0,1),head.computeWorldMatrix(true)).normalize();
    };
    const right=faces(Math.PI/2),ahead=faces(0);
    expect(Math.abs(Vector3.Dot(ahead,right))).toBeLessThan(.01);
    expect(Vector3.Dot(faces(0,'right'),right)).toBeGreaterThan(.6);
    expect(Vector3.Dot(faces(0,'left'),right)).toBeLessThan(-.6);
    expect(Vector3.Dot(faces(0),ahead)).toBeGreaterThan(.99);
  });
});
