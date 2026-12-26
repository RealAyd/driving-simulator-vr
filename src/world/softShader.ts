import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import {Vector4} from '@babylonjs/core/Maths/math.vector';
import {Mesh,VertexData,type Scene} from '../engine/babylon';

/**
 * What the weather is drawn with: see-through strips and discs placed by the graphics chip itself (nothing is sent for each drop or
 * flake), all of one kind in one mesh. Colours are as shown on the screen (no exposure or tone on top).
 */
export function softMaterial(scene:Scene,name:string,{vertex,fragment,uniforms,additive=false}:{vertex:string;fragment:string;uniforms:readonly string[];additive?:boolean}):ShaderMaterial{
  const m=new ShaderMaterial(name,scene,{vertexSource:`precision highp float;\n${vertex}`,fragmentSource:`precision highp float;\n${fragment}`},
    {attributes:['position','uv','color'],uniforms:['world','view','projection','viewProjection',...uniforms],needAlphaBlending:true});
  m.backFaceCulling=false;m.disableDepthWrite=true;m.alphaMode=additive?1:2;
  return m;
}

/** `count` quads as one mesh: each corner has the quad's `at` (position) and `more` (colour), and which corner it is (uv, −1 to 1). */
export function quads(scene:Scene,name:string,count:number,at:(i:number)=>readonly [number,number,number],more:(i:number)=>readonly [number,number,number,number]):Mesh{
  const p=new Float32Array(count*12),uv=new Float32Array(count*8),c=new Float32Array(count*16),index=new Uint32Array(count*6);
  for(let i=0;i<count;i++){
    const a=at(i),m=more(i);
    for(let k=0;k<4;k++){p.set(a,i*12+k*3);c.set(m,i*16+k*4);uv[i*8+k*2]=k&1?1:-1;uv[i*8+k*2+1]=k&2?1:-1}
    const b=i*4;index.set([b,b+1,b+2,b+1,b+3,b+2],i*6);
  }
  const mesh=new Mesh(name,scene),d=new VertexData();
  d.positions=p;d.uvs=uv;d.colors=c;d.indices=index;d.applyToMesh(mesh);
  // (Placed by its shader: Babylon cannot tell where it is.)
  mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;mesh.applyFog=false;
  return mesh;
}

/** The same chance every time: a picture of the same moment is the same picture. */
export function rolls(seed:number):()=>number{
  let s=seed>>>0;
  return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
}

export const v4=(x:number,y:number,z:number,w:number)=>new Vector4(x,y,z,w);
