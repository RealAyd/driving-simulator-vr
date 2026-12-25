import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {junctionMouths} from '../../src/world/junctionControls';
import {PAINT,roadMarks} from '../../src/world/mouthMarks';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';

const node=(m:string)=>import(/* @vite-ignore */ m);
const off=(p:Vec2,a:Vec2,b:Vec2)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)};

/** Give way lines, triangles and zig-zags of different roads, none painted over another (mouthMarks.ts). */
describe('road markings',()=>{
  it.each(['abergavenny-route-1','carmarthen-route-1','newton-abbot-route-1','aylesbury-route-1'])('%s: none runs over the next road\'s, and every line is still there',async id=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
    prepareRoundabouts(l);oneStopLine(l);
    const mouths=junctionMouths(l),marks=roadMarks(l,mouths),strokes:Array<{by:string;level:number;a:Vec2;b:Vec2;half:number}>=[];
    for(const m of mouths){
      if(m.edge?.length===0){expect(marks.mouths.has(m)).toBe(false);continue}
      const own=marks.mouths.get(m)!;
      expect(own.lines.length,m.id).toBeGreaterThan(0);
      for(const [a,b] of own.lines)strokes.push({by:m.id,level:m.road.level,a,b,half:(m.kind==='stop'?PAINT.stop:PAINT.giveWay)/2});
      for(const [p,q,r] of own.triangles)for(const [a,b] of [[p,q],[p,r],[q,r]] as const)strokes.push({by:m.id,level:m.road.level,a,b,half:PAINT.triangle/2});
    }
    for(const [key,list] of marks.zigzags)for(const z of list)strokes.push({by:key.split('|')[0]!,level:l.roads.find(r=>r.id===l.crossings.find(c=>c.id===key.split('|')[0])!.roadId)!.level,a:z.a,b:z.b,half:PAINT.zigzag/2});
    const over:string[]=[];
    strokes.forEach((s,i)=>{for(const t of strokes.slice(i+1)){
      if(t.by===s.by||t.level!==s.level||Math.hypot(t.a.x-s.a.x,t.a.z-s.a.z)>8)continue;
      if([0,.25,.5,.75,1].some(k=>off({x:s.a.x+(s.b.x-s.a.x)*k,z:s.a.z+(s.b.z-s.a.z)*k},t.a,t.b)<s.half+t.half-.02))over.push(`${s.by} and ${t.by} at (${s.a.x.toFixed(1)}, ${s.a.z.toFixed(1)})`);
    }});
    expect(over).toEqual([]);
  });
});
