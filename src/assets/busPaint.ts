import {Color3,StandardMaterial,type AbstractMesh,type Mesh} from '../engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import type {BusColours} from './busColours';

/** From here down (metres over the ground, under the windows) a two-tone bus is its lower colour. */
const WAIST=1.42;
/** What each painted part was, as loaded: its points in the livery, how bright each is and how high. */
interface Part{points:Array<{at:number;k:number;low:boolean}>;colours:Float32Array}
const parts=new WeakMap<object,Part|null>();
const flat=new WeakMap<StandardMaterial,number>();

/** Draws a bus model's livery (`was`: the colour it was loaded in) in a town's own colours: every copy's of it, made or yet to be. */
export function paintBus(meshes:readonly AbstractMesh[],was:string,now:BusColours):void{
  const red=Color3.FromHexString(was),upper=Color3.FromHexString(now.body),lower=Color3.FromHexString(now.lower??now.body);
  const share=(r:number,g:number,b:number)=>{const k=r/red.r;return k>.25&&Math.abs(g-red.g*k)<.03&&Math.abs(b-red.b*k)<.03?k:0};
  for(const mesh of meshes){
    const geometry=(mesh as Mesh).geometry;
    if(geometry&&!parts.has(geometry)){
      const from=mesh.getVerticesData(VertexBuffer.ColorKind),pos=from&&mesh.getVerticesData(VertexBuffer.PositionKind);
      if(!from||!pos)parts.set(geometry,null);
      else{
        const w=mesh.computeWorldMatrix(true).asArray(),part:Part={points:[],colours:new Float32Array(from)},n=pos.length/3,stride=from.length/n;
        const y=(i:number)=>pos[i*3]!*w[1]!+pos[i*3+1]!*w[5]!+pos[i*3+2]!*w[9]!+w[13]!;
        // (A panel is one colour or the other, by its middle: joined points of the livery, unless they run the bus's whole height.)
        const k=Array.from({length:n},(_,i)=>share(from[i*stride]!,from[i*stride+1]!,from[i*stride+2]!)),of=Array.from({length:n},(_,i)=>i),idx=mesh.getIndices()??[];
        const root=(i:number):number=>{while(of[i]!==i)i=of[i]=of[of[i]!]!;return i};
        for(let t=0;t<idx.length;t+=3)if(k[idx[t]!]&&k[idx[t+1]!]&&k[idx[t+2]!]){of[root(idx[t+1]!)]=root(idx[t]!);of[root(idx[t+2]!)]=root(idx[t]!)}
        const span=new Map<number,[number,number]>();
        for(let i=0;i<n;i++)if(k[i]){const r=root(i),q=span.get(r)??[Infinity,-Infinity];span.set(r,[Math.min(q[0],y(i)),Math.max(q[1],y(i))])}
        for(let i=0;i<n;i++)if(k[i]){const [lo,hi]=span.get(root(i))!;part.points.push({at:i*stride,k:k[i]!,low:(hi-lo>2?y(i):(lo+hi)/2)<WAIST})}
        parts.set(geometry,part.points.length?part:null);
      }
    }
    const part=geometry?parts.get(geometry):null;
    if(part){
      for(const p of part.points){const c=p.low?lower:upper;part.colours[p.at]=c.r*p.k;part.colours[p.at+1]=c.g*p.k;part.colours[p.at+2]=c.b*p.k}
      (mesh as Mesh).setVerticesData(VertexBuffer.ColorKind,part.colours,false,4);
    }
    // (Doors, and other parts all of one colour.)
    const m=mesh.material;
    if(!(m instanceof StandardMaterial)||m.diffuseTexture)continue;
    if(!flat.has(m))flat.set(m,m.diffuseColor.r>.45&&m.diffuseColor.g<.25&&m.diffuseColor.b<.25&&!/lamp|light/i.test(m.name)?m.diffuseColor.r/red.r:0);
    const k=flat.get(m)!;
    if(k)m.diffuseColor=(now.lower?lower:upper).scale(Math.min(1.1,k));
  }
}
