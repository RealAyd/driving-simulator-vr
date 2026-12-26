import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture';
import {Texture,type Scene} from '../engine/babylon';
import type {Location,Vec2} from '../contracts';
import {roadHalfWidth} from './roadGeometry';
import {rolls} from './softShader';

/**
 * How far each spot of the road is from its kerb, and where the road lies low, as one small picture seen from above round the car: where
 * water stands (puddles) and where wheels do not go (snow). Red: metres in from the kerb, up to REACH (0: not known, or not road);
 * green: how much lower than the ground round it.
 */
export const KERB_SIZE=512,KERB_SPAN=256,REACH=4;
/** Made again when the car is this far from its middle (metres). */
const MOVE=40;

type Roads=Location['roads'];
/** Metres in from the nearest kerb at every spot of a square of `size` dots, `metre` metres each, from (x0, z0). Not on a road: 0. */
export function inFromKerb(roads:Roads,junctions:ReadonlyArray<{position:Vec2;radius:number}>,x0:number,z0:number,size:number,metre:number,out=new Float32Array(size*size)):Float32Array{
  out.fill(0);
  const across=size*metre;
  for(const road of roads){
    const half=roadHalfWidth(road),c=road.centreline;
    for(let n=1;n<c.length;n++){
      const a=c[n-1]!,b=c[n]!;
      if(Math.max(a.x,b.x)+half<x0||Math.min(a.x,b.x)-half>x0+across||Math.max(a.z,b.z)+half<z0||Math.min(a.z,b.z)-half>z0+across)continue;
      const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
      const i0=Math.max(0,Math.floor((Math.min(a.x,b.x)-half-x0)/metre)),i1=Math.min(size-1,Math.ceil((Math.max(a.x,b.x)+half-x0)/metre));
      const j0=Math.max(0,Math.floor((Math.min(a.z,b.z)-half-z0)/metre)),j1=Math.min(size-1,Math.ceil((Math.max(a.z,b.z)+half-z0)/metre));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const x=x0+(i+.5)*metre-a.x,z=z0+(j+.5)*metre-a.z,t=Math.max(0,Math.min(1,(x*dx+z*dz)/l2)),d=half-Math.hypot(x-dx*t,z-dz*t),o=j*size+i;
        if(d>out[o]!)out[o]=Math.min(REACH,d);
      }
    }
  }
  // (Where roads meet there is no kerb near the middle.)
  for(const {position:p,radius} of junctions){
    if(p.x+radius<x0||p.x-radius>x0+across||p.z+radius<z0||p.z-radius>z0+across)continue;
    for(let j=Math.max(0,Math.floor((p.z-radius-z0)/metre));j<=Math.min(size-1,(p.z+radius-z0)/metre);j++)
      for(let i=Math.max(0,Math.floor((p.x-radius-x0)/metre));i<=Math.min(size-1,(p.x+radius-x0)/metre);i++){
        const d=radius-Math.hypot(x0+(i+.5)*metre-p.x,z0+(j+.5)*metre-p.z),o=j*size+i;
        if(d>out[o]!)out[o]=Math.min(REACH,d);
      }
  }
  return out;
}

export class KerbMap{
  texture:RawTexture|null=null;
  /** x0, z0, 1/span. */
  box:[number,number,number]=[0,0,1/KERB_SPAN];
  private at:Vec2|null=null;
  private readonly metres=new Float32Array(KERB_SIZE*KERB_SIZE);
  private readonly data=new Uint8Array(KERB_SIZE*KERB_SIZE*4);
  constructor(private readonly scene:Scene,private readonly heightAt:(x:number,z:number)=>number){}

  /** Another place, or its roads changed. */
  forget():void{this.at=null}
  follow(place:Pick<Location,'roads'|'junctions'>,x:number,z:number):void{
    if(this.at&&Math.max(Math.abs(x-this.at.x),Math.abs(z-this.at.z))<MOVE)return;
    const m=KERB_SPAN/KERB_SIZE,cx=Math.round(x/8)*8,cz=Math.round(z/8)*8,x0=cx-KERB_SPAN/2,z0=cz-KERB_SPAN/2,d=this.data;
    this.at={x:cx,z:cz};
    inFromKerb(place.roads,place.junctions,x0,z0,KERB_SIZE,m,this.metres);
    // Heights every 8 m; low where the ground 16 m away is higher.
    const N=KERB_SPAN/8,h=(i:number,j:number)=>this.heightAt(x0+(i+.5)*8,z0+(j+.5)*8),grid=new Float32Array((N+4)*(N+4)),g=(i:number,j:number)=>grid[(j+2)*(N+4)+i+2]!;
    for(let j=-2;j<N+2;j++)for(let i=-2;i<N+2;i++)grid[(j+2)*(N+4)+i+2]=h(i,j);
    const block=KERB_SIZE/N;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const low=(g(i-2,j)+g(i+2,j)+g(i,j-2)+g(i,j+2))/4-g(i,j),v=Math.max(0,Math.min(255,Math.round(low/.6*255)));
      for(let b=0;b<block;b++)for(let a=0,o=(j*block+b)*KERB_SIZE+i*block;a<block;a++,o++){d[o*4]=Math.round(this.metres[o]!/REACH*255);d[o*4+1]=v;d[o*4+3]=255}
    }
    if(this.texture?.getInternalTexture())this.texture.update(d);
    else{
      this.texture=RawTexture.CreateRGBATexture(d,KERB_SIZE,KERB_SIZE,this.scene,false,false,Texture.BILINEAR_SAMPLINGMODE);
      this.texture.name='kerb-map';this.texture.wrapU=this.texture.wrapV=Texture.CLAMP_ADDRESSMODE;
    }
    this.box=[x0,z0,1/KERB_SPAN];
  }
  dispose():void{this.texture?.dispose();this.texture=null;this.at=null}
}

/** Soft patches of every size, the same on each side so it can be laid next to itself (red: broad, green: finer). */
export function patches(scene:Scene):RawTexture{
  const N=128,d=new Uint8Array(N*N*4);
  const layer=(cells:number,seed:number)=>{
    const roll=rolls(seed),g=Array.from({length:cells*cells},roll),s=(t:number)=>t*t*(3-2*t);
    return (x:number,y:number)=>{
      const fx=x/N*cells,fy=y/N*cells,i=Math.floor(fx),j=Math.floor(fy),u=s(fx-i),v=s(fy-j),at=(a:number,b:number)=>g[(b%cells)*cells+a%cells]!;
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
    };
  };
  const a=layer(5,11),b=layer(11,23),c=layer(23,41),e=layer(47,59);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const o=(y*N+x)*4;
    d[o]=(a(x,y)*.62+b(x,y)*.38)*255;d[o+1]=(c(x,y)*.6+e(x,y)*.4)*255;d[o+3]=255;
  }
  const t=RawTexture.CreateRGBATexture(d,N,N,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
  t.name='weather-patches';t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;
  return t;
}
