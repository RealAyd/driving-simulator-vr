import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {RoadGround,type GroundPart,type GroundPieces} from '../../src/world/roadGround';
import {kerbCorners} from '../../src/world/kerbCorners';
import {roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {levelStrips} from '../../src/world/trafficIslands';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(scene:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);
  return l;
}
/** What the roads lay within `reach` of a place. */
function near(l:Location,at:Vec2,reach:number):GroundPieces{
  const ground=new RoadGround(l),by=(p:Vec2)=>Math.hypot(p.x-at.x,p.z-at.z)<reach+12,out:GroundPieces={patches:[],kerbs:[]};
  for(const r of l.roads){const g=ground.of(r);out.patches.push(...g.patches.filter(p=>p.ring.some(by)));out.kerbs.push(...g.kerbs.filter(k=>by(k.a)))}
  return out;
}
const covers=(ring:readonly Vec2[],x:number,z:number)=>ring.every((a,i)=>{const b=ring[(i+1)%ring.length]!;return (b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x)>=0});
/** The kinds of ground at a place that lie at one height (a kerb's edging is laid just above the grass it goes round). */
const kinds=(g:GroundPieces,x:number,z:number)=>{
  const here=g.patches.filter(p=>covers(p.ring,x,z)),top=Math.max(...here.map(p=>p.y));
  return new Set<GroundPart>(here.filter(p=>p.y>top-.001).map(p=>p.part));
};

describe('the ground is not torn',()=>{
  // Each on its own piece of ground between roads, whose footways and reservations lay in one another on it.
  it.each([
    ['folkestone-route-1',265.5,111.5,'before the Castle Hill Avenue roundabout'],
    ['lee-on-the-solent-route-1',611,664,'between Broom Way and its slip road'],
    ['slough-london-route-1',719,-293,'between Langley Road and Station Road'],
    ['stoke-on-trent-newcastle-under-lyme-route-1',-256,-596,'between the two mouths of Buckmaster Avenue'],
    ['folkestone-route-1',232,-425,'the halves of Cheriton Road part: a joint in the road on the way round it'],
  ] as ReadonlyArray<readonly [string,number,number,string]>)('a traffic island is one thing all over: %s (%d, %d), %s',async(scene,x,z)=>{
    const l=await place(scene),g=near(l,{x,z},12),bad:string[]=[],tops=new Set<GroundPart>();
    for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){
      const p={x:x+i*.5+.013,z:z+j*.5+.007},on=surfaceAt(l,p.x,p.z)?.kind;
      // (The island itself, not the pavements across the road from it: no road on the way there from its middle.)
      if(on==='carriageway'||Array.from({length:24},(_,k)=>k/24).some(t=>surfaceAt(l,x+(p.x-x)*t,z+(p.z-z)*t)?.kind==='carriageway'))continue;
      const what=kinds(g,p.x,p.z);
      if(what.size!==1)bad.push(`${p.x.toFixed(1)},${p.z.toFixed(1)}: ${[...what].join('+')||'bare'}`);
      else if(!what.has('kerb'))for(const k of what)tops.add(k);
    }
    expect(bad.slice(0,5),`${bad.length} places`).toEqual([]);
    expect(tops.size).toBe(1);
  },30_000);

  /** Where two kerb faces meet with the road inside the corner, turning more sharply than a run-in or a curve does. */
  const notches=(g:GroundPieces,at:Vec2,reach:number)=>{
    const ends=g.kerbs.flatMap(k=>[{p:k.a,q:k.b,out:k.out},{p:k.b,q:k.a,out:k.out}]).filter(e=>Math.hypot(e.p.x-at.x,e.p.z-at.z)<reach&&Math.hypot(e.p.x-e.q.x,e.p.z-e.q.z)>.2),out:string[]=[];
    const dir=(e:typeof ends[number])=>{const l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);return {x:(e.q.x-e.p.x)/l,z:(e.q.z-e.p.z)/l}};
    ends.forEach((e,i)=>{for(const f of ends.slice(i+1)){
      if(Math.hypot(e.p.x-f.p.x,e.p.z-f.p.z)>.05)continue;
      const u=dir(e),v=dir(f),turn=Math.PI-Math.acos(Math.max(-1,Math.min(1,u.x*v.x+u.z*v.z)));
      if(turn>.7&&u.x*f.out.x+u.z*f.out.z>0&&v.x*e.out.x+v.z*e.out.z>0)out.push(`${e.p.x.toFixed(1)}, ${e.p.z.toFixed(1)}`);
    }});
    return out;
  };
  it.each([
    ['elgin-route-1',-409.1,514.7,12,'Alexandra Road, three lanes into two'],
    ['loughborough-route-1',505.1,-1211.7,16,'Station Boulevard at Gordon Road'],
    ['loughborough-route-1',-157,-486,10,'Bridge Street, a side road opposite a few metres on'],
  ] as ReadonlyArray<readonly [string,number,number,number,string]>)('the kerb runs in from a wide piece of road to a narrower one, with no step: %s (%d, %d; %d), %s',async(scene,x,z,reach)=>{
    const l=await place(scene);
    expect(notches(near(l,{x,z},reach),{x,z},reach)).toEqual([]);
  });
  it('the road out to a run-in kerb is road to the car, with no pavement on it (Elgin, Alexandra Road)',async()=>{
    const l=await place('elgin-route-1'),at={x:-409.1,z:514.7},g=near(l,at,14),bad:string[]=[];
    for(let i=-28;i<=28;i++)for(let j=-28;j<=28;j++){
      const x=at.x+i*.5+.013,z=at.z+j*.5+.007,on=surfaceAt(l,x,z)?.kind,what=kinds(g,x,z),road=g.patches.some(p=>p.part==='tarmac'&&covers(p.ring,x,z));
      if(road&&(on!=='carriageway'||what.has('pavement')))bad.push(`${x.toFixed(1)},${z.toFixed(1)}: ${on} ${[...what].join('+')}`);
    }
    // (One or two on an edge itself.)
    expect(bad.length,bad.slice(0,5).join('; ')).toBeLessThan(4);
  });
  it('a corner\'s curve touches both kerbs: none stands out where a slip road leaves (Wolverhampton, Birmingham New Road)',async()=>{
    const l=await place('wolverhampton-route-1');
    const curves=kerbCorners(l);
    expect(curves.length).toBeGreaterThan(100);
    // How far each end of a curve is from the kerb of the road (or the mini-roundabout) it runs into.
    const off=(p:Vec2)=>Math.min(...l.roads.map(r=>Math.abs(sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r))),...l.junctions.map(j=>Math.abs(Math.hypot(p.x-j.position.x,p.z-j.position.z)-j.radius)));
    const out:string[]=[];
    for(const c of curves)for(const p of [c.arc[0]!,c.arc.at(-1)!])if(off(p)>.1)out.push(`${p.x.toFixed(1)}, ${p.z.toFixed(1)}: ${off(p).toFixed(2)}`);
    expect(out).toEqual([]);
  },30_000);
  it('nothing raised is left where people cross a narrow strip, drawn or known, whatever island it is part of (Newton Abbot, the station)',async()=>{
    const l=await place('newton-abbot-route-1'),strips=levelStrips(l);
    expect(strips.length).toBeGreaterThan(0);
    for(const {at,rings} of strips){
      const g=near(l,at,6);
      for(const r of rings){
        const x=r.reduce((n,p)=>n+p.x,0)/r.length,z=r.reduce((n,p)=>n+p.z,0)/r.length;
        expect([...new Set(g.patches.filter(p=>covers(p.ring,x,z)).map(p=>p.part))],`${x.toFixed(1)}, ${z.toFixed(1)}`).toEqual(['tarmac']);
        expect(surfaceAt(l,x,z)?.height??0).toBe(0);
      }
    }
  });
  it('no central reservation beside a road whose other half is past another road (Folkestone, Augusta Gardens)',async()=>{
    const l=await place('folkestone-route-1'),g=near(l,{x:248.8,z:124.4},4);
    expect(kinds(g,248.8,124.4).has('grass')).toBe(false);
  });
});
