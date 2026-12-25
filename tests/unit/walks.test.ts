import {describe,expect,it} from 'vitest';
import {MeshoptDecoder} from 'meshoptimizer';
import {CHILD_MODELS,PERSON_MODELS,walkSpeed} from '../../src/world/animatedPeople';

/** How everyone on foot walks: one foot on the ground, ordinary steps, and feet that stay where they are put down. */
const node=(m:string)=>import(/* @vite-ignore */ m);
type Vec=[number,number,number];type Quat=[number,number,number,number];
const spin=([x,y,z,w]:Quat,[a,b,c]:Vec):Vec=>{const tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};

/** Where a model's toes and hips are through its Walk clip (the skeleton only). */
async function walk(url:string){
  const fs=await node('node:fs');await MeshoptDecoder.ready;
  const file:Uint8Array=fs.readFileSync(`public/${url}`),view=new DataView(file.buffer,file.byteOffset,file.byteLength),json=view.getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(file.subarray(20,20+json))),bin=file.subarray(28+json);
  const bytes=(i:number):Uint8Array=>{
    const b=g.bufferViews[i],m=b.extensions?.EXT_meshopt_compression;
    if(!m)return bin.subarray(b.byteOffset??0,(b.byteOffset??0)+b.byteLength);
    const out=new Uint8Array(m.count*m.byteStride);MeshoptDecoder.decodeGltfBuffer(out,m.count,m.byteStride,bin.subarray(m.byteOffset??0,(m.byteOffset??0)+m.byteLength),m.mode,m.filter);return out;
  };
  const read=(i:number):number[][]=>{
    const a=g.accessors[i],n=({SCALAR:1,VEC3:3,VEC4:4} as Record<string,number>)[a.type]!,b=bytes(a.bufferView),d=new DataView(b.buffer,b.byteOffset,b.byteLength);
    const size=({5120:1,5122:2,5126:4} as Record<number,number>)[a.componentType]!,stride=g.bufferViews[a.bufferView].byteStride??g.bufferViews[a.bufferView].extensions?.EXT_meshopt_compression?.byteStride??n*size;
    const one=(at:number)=>a.componentType===5126?d.getFloat32(at,true):a.componentType===5122?Math.max(-1,d.getInt16(at,true)/32767):Math.max(-1,d.getInt8(at)/127);
    return Array.from({length:a.count},(_,k)=>Array.from({length:n},(_,c)=>one((a.byteOffset??0)+k*stride+c*size)));
  };
  const clip=g.animations.find((a:{name:string})=>a.name==='Walk'),keys=clip.samplers.map((s:{input:number;output:number})=>({t:read(s.input).map(x=>x[0]!),v:read(s.output)}));
  const length=Math.max(...keys.map((k:{t:number[]})=>k.t.at(-1)!)),parent=new Map<number,number>();
  g.nodes.forEach((n:{children?:number[]},i:number)=>n.children?.forEach(c=>parent.set(c,i)));
  const pose=(name:string,t:number):Vec=>{
    const first:number=g.nodes.findIndex((n:{name?:string})=>n.name===name);let p:Vec=[0,0,0];
    if(first<0)throw new Error(`${url} has no ${name}`);
    for(let i:number|undefined=first;i!==undefined;i=parent.get(i)){
      const n=g.nodes[i],of=(path:string)=>{
        const c=clip.channels.find((x:{target:{node:number;path:string}})=>x.target.node===i&&x.target.path===path);if(!c)return null;
        const k=keys[c.sampler] as {t:number[];v:number[][]};let j=1;while(j<k.t.length-1&&k.t[j]!<t)j++;
        const f=k.t.length<2?0:Math.max(0,Math.min(1,(t-k.t[j-1]!)/(k.t[j]!-k.t[j-1]!||1))),a=k.v[Math.max(0,j-1)]!,b=k.v[Math.min(j,k.v.length-1)]!,same=path!=='rotation'||a.reduce((s,x,q)=>s+x*b[q]!,0)>=0?1:-1;
        return a.map((x,q)=>x+(b[q]!*same-x)*f);
      };
      const s=of('scale')??n.scale??[1,1,1],r=of('rotation')??n.rotation??[0,0,0,1],m=Math.hypot(...r as Quat),q=(r as number[]).map(x=>x/m) as Quat,at=of('translation')??n.translation??[0,0,0];
      p=spin(q,[p[0]*s[0],p[1]*s[1],p[2]*s[2]]);p=[p[0]+at[0],p[1]+at[1],p[2]+at[2]];
    }
    return p;
  };
  const names=(a:string,b:string)=>g.nodes.some((n:{name?:string})=>n.name===a)?a:b;
  const parts={left:names('mixamorig:LeftToeBase','L Toe0'),right:names('mixamorig:RightToeBase','R Toe0'),hips:names('mixamorig:Hips','Pelvis')},N=48;
  return {length,steps:Array.from({length:N},(_,k)=>({left:pose(parts.left,length*k/N),right:pose(parts.right,length*k/N),hips:pose(parts.hips,length*k/N)}))};
}

describe('people walking',()=>{
  for(const url of [...PERSON_MODELS,...CHILD_MODELS])it(`${url.split('/').pop()} keeps a foot on the ground, takes ordinary steps and does not skate`,async()=>{
    const {length,steps}=await walk(url),ground=Math.min(...steps.flatMap(s=>[s.left[1],s.right[1]]));
    // (A leap: both feet up at once. The man in the zip jacket and the man in the jacket did, .24 m up and 1.1 m apart.)
    expect(Math.max(...steps.map(s=>Math.min(s.left[1],s.right[1])-ground))).toBeLessThan(.1);
    expect(Math.max(...steps.map(s=>Math.hypot(s.left[0]-s.right[0],s.left[2]-s.right[2])))).toBeLessThan(.9);
    // How fast the foot on the ground goes back under the body, against how fast the app plays it.
    const back=steps.map((s,i)=>{const n=steps[(i+1)%steps.length]!,foot=s.left[1]<s.right[1]?'left' as const:'right' as const;return Math.hypot(n[foot][0]-n.hips[0]-s[foot][0]+s.hips[0],n[foot][2]-n.hips[2]-s[foot][2]+s.hips[2])/(length/steps.length)}).sort((a,b)=>a-b);
    const speed=back[Math.floor(back.length/2)]!;
    expect(Math.abs(speed/walkSpeed(url)-1),`${speed.toFixed(2)} m/s`).toBeLessThan(.12);
  });
});
