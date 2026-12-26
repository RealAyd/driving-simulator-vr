import {beforeAll,describe,expect,it,vi} from 'vitest';
vi.mock('../../src/assets/models',()=>import('./shippedModels'));
import {GOES,THINGS,CHAIR,PRAM,type Thing} from '../../src/world/peopleWith/things';
import {poseWith,type WithThing} from '../../src/world/peopleWith/way';
import {appearance} from '../../src/world/crowd';
import {peopleScene} from './peopleWithScene';

/** People with a pram, a dog, a wheelchair or a cane, as the app draws them (src/world/peopleWith). */
const who=(thing:Thing,id:string,out={x:0,z:-1}):WithThing=>({kind:'walker',id,a:{x:-8,z:0},b:{x:8,z:0},y:0,speed:GOES[thing].speed,offset:0,look:{...appearance(5),height:1.74},out,with:thing});
/** A whole walk there and back, sixty times a second. */
const STEPS=60,WHOLE=42;
let people:Awaited<ReturnType<typeof peopleScene>>;
beforeAll(async()=>{people=await peopleScene(['rb-man-1','rb-woman-2','rb-man-3','rb-woman-1','rb-man-5','rb-woman-4'])},60_000);
let runs=0;
function run(p:WithThing,seconds:number,see:(q:ReturnType<typeof poseWith>,of:NonNullable<ReturnType<typeof people.things.of>>,t:number)=>void,from=0){
  // (Each run at a time of its own: the last one's people are gone.)
  p={...p,id:`${p.id}-${++runs}`};
  for(let i=0;i<=seconds*STEPS;i++){const t=from+i/STEPS,pose=poseWith(p,t);people.at([{id:p.id,height:p.look.height,pose,with:p.with,priority:true}],t);see(pose,people.things.of(p.id)!,t)}
}

describe('somebody with a pram',()=>{
  it('has both hands on its handle, within 4 cm, walking, stopping and turning round',()=>{
    let worst=0;
    for(const [id,seconds] of [['a',WHOLE],['b',6],['c',6],['d',6],['e',6],['f',6]] as const)run(who('pram',id),seconds,(_,{one,gear})=>{
      const k=1.74/one.height;
      for(const s of ['L','R'] as const){const h=one.body.palm(s,k),x=(s==='L'?1:-1)*PRAM.grip;worst=Math.max(worst,Math.hypot(h[0]-x,h[1]-PRAM.handle.y,h[2]-PRAM.behind-PRAM.handle.z))}
      // (The pram stands where the handle is taken to be.)
      expect(Math.hypot(gear.node.position.x-one.body.x,gear.node.position.z-one.body.z)).toBeCloseTo(PRAM.behind,3);
    });
    expect(worst).toBeLessThan(.04);
    expect(people.things.drawn().length).toBe(1);
  });
});

describe('wheels',()=>{
  it.each([['pram'],['wheelchair']] as const)('of a %s turn as far as they roll',thing=>{
    const [x,r,ahead]=thing==='pram'?[PRAM.back.x,PRAM.back.r,PRAM.behind]:[CHAIR.wheel.x,CHAIR.wheel.r,0];
    // Each big wheel's own way over the ground, against how far it has turned.
    const gone=[0,0],was:Array<{x:number;z:number}|null>=[null,null],turned=[0,0],first=[0,0];let slid=0,begun=false;
    run(who(thing,'w'),WHOLE,(_,{one,gear})=>{
      const h=one.body.heading,s=Math.sin(h),c=Math.cos(h),mid=h-one.body.moved.turned/2,ms=Math.sin(mid),mc=Math.cos(mid);
      for(const i of [0,1]){
        const side=i?1:-1,p={x:one.body.x+s*ahead+c*side*x,z:one.body.z-c*ahead+s*side*x},l=was[i];
        if(l){const dx=p.x-l.x,dz=p.z-l.z;gone[i]!+=dx*ms-dz*mc;slid+=Math.abs(dx*mc+dz*ms)}
        was[i]=p;if(!begun)first[i]=gear.wheels.big[i]!;turned[i]=gear.wheels.big[i]!-first[i]!;
      }
      begun=true;
    });
    for(const i of [0,1])expect(Math.abs(turned[i]!*r-gone[i]!),`wheel ${i}: rolled ${(turned[i]!*r).toFixed(2)} m, went ${gone[i]!.toFixed(2)} m`).toBeLessThan(.03);
    // (Nor are they dragged sideways, turning round.)
    expect(slid).toBeLessThan(.35);
  });
  it('are pushed by hands that go round with them, in a wheelchair',()=>{
    let worst=0,held=0;
    // (Several people: no two have arms as long.)
    for(const id of ['h','i','l','m','n','o'])run(who('wheelchair',id),6,(_,{one})=>{
      const k=1.74/one.height;if(one.body.walks<1)return;
      for(const s of ['L','R'] as const){
        const h=one.body.hand(one.body.rolled[s]);if(h.off)continue;held++;
        const p=one.body.palm(s,k),x=(s==='L'?1:-1)*CHAIR.rim.x;
        worst=Math.max(worst,Math.hypot(p[0]-x,p[1]-CHAIR.wheel.r-Math.cos(h.angle)*CHAIR.rim.r,p[2]-Math.sin(h.angle)*CHAIR.rim.r));
      }
    });
    expect(held).toBeGreaterThan(200);expect(worst).toBeLessThan(.04);
  });
});

describe('feet',()=>{
  it.each(THINGS.filter(t=>t!=='wheelchair').map(t=>[t]))('of somebody with a %s stay where they are put down, walking and turning',thing=>{
    let slid=0,most=0,stands=0;const at:Record<string,{x:number;z:number}|undefined>={};
    run(who(thing,'f'),WHOLE,(_,{one})=>{
      for(const f of one.body.soles(1.74/one.height)){
        const l=at[f.side];
        if(f.held){stands++;if(l){const d=Math.hypot(f.x-l.x,f.z-l.z);slid+=d;most=Math.max(most,d)}}
        at[f.side]=f.held?{x:f.x,z:f.z}:undefined;
      }
    });
    expect(stands).toBeGreaterThan(1500);
    // Metres slid for each second a foot is down, and the most in any one frame.
    expect(slid/(stands/STEPS)).toBeLessThan(.02);expect(most).toBeLessThan(.02);
  });
  it('of a dog stay where they are put down, and keep up with it',()=>{
    let slid=0,far=0,down=0;const at:Record<string,{x:number;z:number}|undefined>={};
    run(who('dog','d'),WHOLE,(_,{gear})=>{
      const g=gear.dog!.gait;
      for(const p of g.paws()){const l=at[p.name];if(p.down){down++;if(l)slid+=Math.hypot(p.x-l.x,p.z-l.z)}at[p.name]=p.down?{x:p.x,z:p.z}:undefined;far=Math.max(far,Math.hypot(p.x-g.x,p.z-g.z)/g.tall)}
    });
    expect(down).toBeGreaterThan(3000);expect(slid).toBeLessThan(.001);
    expect(far).toBeLessThan(1.05);
  });
});

it.each(THINGS.map(t=>[t]))('nobody with a %s jumps: not their body, a hand or a knee, at any moment',thing=>{
  for(const id of ['j','k'])for(const out of [{x:0,z:-1},{x:0,z:1}]){
    const last=new Map<string,[number,number,number]>();let worst=0,what='';
    run(who(thing,id,out),WHOLE,(_,{one},t)=>{
      const k=1.74/one.height,{x,z,heading}=one.body,s=Math.sin(heading),c=Math.cos(heading);
      for(const n of ['Pelvis','Head','L Hand','R Hand','L Forearm','R Forearm','L Calf','R Calf']){
        const p=one.body.rig.get(n).p,w:[number,number,number]=[x+(-p[0]*c+p[2]*s)*k,p[1]*k,z+(-p[0]*s-p[2]*c)*k],l=last.get(n);
        if(l&&t>.1){const v=Math.hypot(w[0]-l[0],w[1]-l[1],w[2]-l[2])*STEPS;if(v>worst){worst=v;what=`${n} at ${t.toFixed(2)} s`}}
        last.set(n,w);
      }
    });
    // (Metres a second: a hand swinging, or a knee coming through, goes at some 3 to 4.)
    expect(worst,what).toBeLessThan(5);
  }
},60_000);

/** Everybody who may be drawn with something; seated, only those in trousers. */
const PUSHERS=['man-1','man-2','man-3','man-4','man-5','man-6','man-suit','woman-1','woman-2','woman-3','woman-4','woman-5','woman-6','woman-7'],SIT=PUSHERS.filter(m=>!['man-suit','woman-5','woman-6','woman-7'].includes(m));
it('nobody and what they have take more than 6,000 triangles: everybody with everything',async()=>{
  const most=new Map<string,number>();
  for(const names of [PUSHERS.slice(0,7),PUSHERS.slice(7)]){
    const {things,at}=await peopleScene(names.map(n=>`rb-${n}`));
    // (Not somebody a question is about, who is kept out of beige. Enough of them for every look, pram, dog and coat.)
    for(const thing of THINGS)for(let i=0;i<120;i++){
      const id=`${thing}-${i}`;at([{id,height:1.74,pose:poseWith(who(thing,id),i),with:thing,priority:false}],i);
      for(const d of things.drawn()){const pair=`${thing} ${d.model.slice(3,-4)}`;most.set(pair,Math.max(most.get(pair)??0,d.triangles))}
    }
  }
  const pairs=THINGS.flatMap(t=>(t==='wheelchair'?SIT:PUSHERS).map(m=>`${t} ${m}`));
  expect(pairs.filter(p=>!most.has(p)),'never drawn').toEqual([]);
  expect([...most].filter(([,n])=>n>6000)).toEqual([]);
},60_000);

it('somebody of the same name in the next place has their own thing, and what nobody has is let go',()=>{
  const {things,at,scene}=people,one=(id:string,thing:Thing,t:number)=>at([{id,height:1.74,pose:poseWith(who(thing,id),t),with:thing,priority:true}],t);
  one('same','pram',1);expect(things.drawn().map(d=>d.thing)).toEqual(['pram']);
  one('same','dog',2);expect(things.drawn().map(d=>d.thing)).toEqual(['dog']);
  for(let i=0;i<40;i++)one(`many-${i}`,THINGS[i%4]!,3+i);
  const kept=scene.meshes.length,bones=scene.skeletons.length;for(let i=0;i<40;i++)one(`more-${i}`,THINGS[i%4]!,50+i);
  expect(scene.meshes.length).toBeLessThanOrEqual(kept+6);expect(scene.skeletons.length).toBeLessThanOrEqual(bones+3);
});

it('a dog is still drawn after the last one like it was let go',()=>{
  const {at,things}=people;
  // (More with a cane than what is kept for: every dog so far is let go.)
  const one=(id:string,thing:Thing,t:number)=>at([{id,height:1.74,pose:poseWith(who(thing,id),t),with:thing,priority:true}],t);
  for(let i=0;i<20;i++)one(`cane-${i}`,'cane',200+i);
  for(let i=0;i<9;i++){one(`next-${i}`,'dog',300+i);const {mesh}=things.of(`next-${i}`)!.gear.dog!;expect(mesh.getTotalIndices(),`next-${i}`).toBeGreaterThan(1500);expect(mesh.getTotalVertices()).toBeGreaterThan(1000)}
});

it('somebody who comes back beside somebody new keeps their own thing (the drawing stopped for good: kettering-1, 26 December 2026)',()=>{
  const {things,at}=people,f=(id:string,t:number)=>({id,height:1.74,pose:poseWith(who('pram',id),t),with:'pram' as const,priority:true});
  things.forget();
  for(let i=0;i<14;i++)at([f(`seen-${i}`,600+i)],600+i);
  const theirs=things.of('seen-13')!.gear;
  // Fourteen things are kept and nobody has one now. The first of the two takes up their own again, and the other needs a new one.
  at([],620);at([f('seen-13',621),f('new',621)],621);
  expect(things.of('seen-13')!.gear).toBe(theirs);expect(things.of('new')).toBeTruthy();
  expect(things.drawn()).toHaveLength(2);
});

it('has everybody\'s bones on the graphics card from the start, and keeps nothing of the last place',()=>{
  const {scene,things,at}=people;things.forget();
  const count=()=>[scene.textures.length,scene.skeletons.length,scene.meshes.length].join(),first=count();
  for(const [i,id] of ['p','q','r','s','t'].entries())at([{id,height:1.74,pose:poseWith(who('pram',id),500+i),with:'pram',priority:true}],500+i);
  things.forget();expect(count()).toBe(first);expect(things.drawn()).toEqual([]);
});
