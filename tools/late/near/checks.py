# Writes tests/unit/zz-round.test.ts in a checkout: the checks as its own decisionDrive.centre.test.ts has them, asked one by one.
import sys
import os,subprocess
top=sys.argv[1]
# (The check on the question's own road users, laid into the checkout where the version driven has it not.)
if 'closestOwn' not in open(f'{top}/tests/unit/decisionDrive.ts').read():subprocess.run(['git','-C',top,'apply',os.path.join(os.path.dirname(os.path.abspath(__file__)),'near.patch')],check=True)
t=open(f'{top}/tests/unit/decisionDrive.centre.test.ts').read()
def cut(a,b):
    i=t.index(a);j=t.find(b,i);return t[i:] if j<0 else t[i:j]
head=t[:t.index("(ROUTES.length?describe")].replace("env('ROUTES')","env('ROUND_SET')")
checks=cut("/** Every pause in order","/** ASKED=<file>")
open(f'{top}/tests/unit/zz-round.test.ts','w').write('// @ts-nocheck\n'+"import {Traffic} from '../../src/actors/traffic';\nimport {routeParking} from '../../src/decision/plan';\n"+head+checks+r"""
const r1=(n:number)=>+n.toFixed(1);
/** How deep two boxes are in one another (metres; none: 0 or less). */
function depth(a:any,b:any){
  let least=Infinity;
  for(const h of [a.heading,a.heading+Math.PI/2,b.heading,b.heading+Math.PI/2]){
    const ux=Math.sin(h),uz=-Math.cos(h),half=(o:any)=>Math.abs(Math.sin(o.heading)*ux-Math.cos(o.heading)*uz)*o.l+Math.abs(Math.cos(o.heading)*ux+Math.sin(o.heading)*uz)*o.w;
    least=Math.min(least,half(a)+half(b)-Math.abs((a.x-b.x)*ux+(a.z-b.z)*uz));
  }
  return least;
}
it('x',async()=>{
  const {writeFileSync}=await import(/* @vite-ignore */ 'node:fs' as string),id=env('ROUND_SET')!,kind=env('ROUND_KIND')!;
  const route=await asDriven(ROUTES[0]!),skip=kind==='skip',seed=kind==='own'?undefined:kind==='skip'?4:+kind.slice(1),wrong:string[]=[];
  // What the drive does is only looked at, by its own trace: nothing here changes it.
  const {kerb}=await loadScene(route),parked:any[]=[...kerb,...routeParking(route)],stands:any[]=[],gone:any[]=[],into=new Map<string,any>();
  let now=0,me:any=null,stand:any=null;
  (globalThis as any).__driveTrace=(x:any)=>{
    now=x.t;me=x.car;
    // Every stand of 3 s or more: when it began, how long, where, what held the car as it ended.
    if(me.speed<.1&&x.state==='drive'){stand??={t:r1(now),x:r1(me.position.x),z:r1(me.position.z)};stand.s=r1(now-stand.t);stand.by=x.heldBy}
    else if(stand){if(stand.s>=3)stands.push(stand);stand=null}
    // Everyday cars more than .12 m into a parked one within 40 m of the learner: the deepest of each pair.
    for(const c of x.everywhere()){
      const p=c.pose.position,off=Math.hypot(p.x-me.position.x,p.z-me.position.z);if(off>40||c.kind==='cycle')continue;
      for(const q of parked){
        if(Math.abs(q.x-p.x)>9||Math.abs(q.z-p.z)>9)continue;
        const deep=depth({x:p.x,z:p.z,heading:c.pose.heading,w:c.halfWidth,l:c.halfLength},{x:q.x,z:q.z,heading:q.heading,w:q.halfWidth,l:q.halfLength});
        if(deep<=.12)continue;
        const key=`${c.id}/${q.x.toFixed(1)},${q.z.toFixed(1)}`,was=into.get(key),s=+(((was?.s??0)+1/60).toFixed(2));
        if(!was||deep>was.m)into.set(key,{t:r1(now),car:c.id,m:+deep.toFixed(2),x:r1(p.x),z:r1(p.z),off:r1(off),v:r1(c.speed),s});else was.s=s;
      }
    }
  };
  // Cars the drive asked to go, for a knot: which, how far off, in the learner's sight or not, and taken away there and then or not.
  const away=Traffic.prototype.retire;
  Traffic.prototype.retire=function(this:any,id:string,...how:any[]){
    const c=this.cars.find((q:any)=>q.id===id),was=c?.visible,p=c&&{x:c.pose.position.x,z:c.pose.position.z},seen=!!p&&!!me&&this.seen(p,this.options.learner());
    (away as any).call(this,id,...how);
    if(was&&me)gone.push({t:r1(now),car:id,x:r1(p.x),z:r1(p.z),off:r1(Math.hypot(p.x-me.position.x,p.z-me.position.z)),seen,taken:!c.visible});
  };
  const r=await drive({},null,30,seed,route,skip),end=await endOf(route);
  if(stand&&stand.s>=3)stands.push(stand);
  const ask=(what:string,f:()=>void)=>{try{f()}catch(e){wrong.push(`${what}: ${String((e as Error).message).replace(/\u001b\[[0-9;]*m/g,'').replace(/\s+/g,' ').slice(0,260)}`)}};
  ask('driven',()=>drivenRight(r,route,end));
  ask('hits',()=>expect(r.fixedHits.join('; ')).toBe(''));
  ask('faults',()=>expect(JSON.stringify(r.result?.faults??'no result')).toBe('[]'));
  ask('in the junction',()=>expect(r.pauses.flatMap(p=>p.quiet.map(q=>`${keyOf(p)} ${p.t.toFixed(1)} s ${q}`)).join('; ')).toBe(''));
  ask('own',()=>expect(r.closestOwn,r.closestOwnWho).toBeGreaterThan(.5));
  ask('own, on foot',()=>expect(r.closestWalker,r.closestWalkerWho).toBeGreaterThan(.2));
  ask('touches',()=>expect(r.metWho.join('; ')).toBe(''));
  ask('near',()=>expect(r.closestTraffic,r.closestTrafficWho).toBeGreaterThan(.25));
  ask('stands',()=>expect(r.longestStand,r.standAt).toBeLessThan(JAM_AFTER+2));
  // (All of it asked once more as the test itself does: nothing it has may be missing here.)
  if(!wrong.length)ask('traffic',()=>trafficRight(r));
  if(skip)ask('skips',()=>NOTHING_TO_SKIP.has(id)?expect(r.skips).toBe(0):expect(r.skips).toBeGreaterThan(0));
  const asks=r.pauses.map(p=>({q:keyOf(p),t:r1(p.t),v:r1(p.car.speed),kind:p.at.place.pause.kind}));
  writeFileSync(env('ROUND_OUT')!+'.json',JSON.stringify({set:id,pattern:kind,red:wrong,stand:r1(r.longestStand),standAt:r.standAt,closest:+r.closestTraffic.toFixed(2),closestWho:r.closestTrafficWho,own:+r.closestOwn.toFixed(2),ownWho:r.closestOwnWho,walker:+r.closestWalker.toFixed(2),walkerWho:r.closestWalkerWho,met:r.metWho,seconds:r1(r.driven),stands,asks,gone,into:[...into.values()]})+'\n');
  writeFileSync(env('ROUND_OUT')!,`${wrong.length?'RED':'ok '} ${id} ${kind} | stand ${r.longestStand.toFixed(1)} s at ${r.standAt.replace(/\s+/g,' ').slice(0,90)} | closest ${r.closestTraffic.toFixed(2)} m | drive ${Math.round(r.driven)} s | asked standing ${asks.filter(a=>a.v<.1).length} of ${asks.length}${wrong.length?' | '+wrong.join(' || '):''}`);
},5_400_000);
""")
