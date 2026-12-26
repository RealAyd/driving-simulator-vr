// Refines the learner's car (v2-peugeot-208.glb, built by build-v2-vehicles.mjs) for close viewing from behind:
//   * Smooth panels: the low-poly body was shaded flat (every face its own facet, a crumpled look in the reflections).
//     Normals are rebuilt by crease angle: faces meeting at under 40 degrees shade smoothly, sharper edges stay crisp.
//   * Real wheels: its wheels were plain black discs (they read as empty wheel arches). They are replaced by the Batch B
//     hatchback's wheel (alloy rim, tyre and sidewall: the project owner's model; two draws a wheel, rim and rubber),
//     sized to the 208's wheels, the outer face out on each side, each on its own pivot with a WheelSpin clip (one
//     turn per clip; carSpecs wheelLoopMetres).
//   * Glass of its own: the windows, painted dark in the body's colours, become a 'Screens' primitive, so the app
//     gives them the glass finish (reflections) like the other cars' glass.
// In place. A file already refined (it has a WheelSpin clip) only has glass that was left with the body moved to the
// windows (the middle of the back window, until December 2026); one with none left is skipped. Then meshopt-compressed as
// compress-models.mjs.
//
//   node refine-learner-car.mjs public/assets/models/vehicles/v2/v2-peugeot-208.glb public/assets/models/vehicles/batch-b-compact-hatchback.glb
//
// Needs @gltf-transform/core, /extensions, /functions 4.5.1 and meshoptimizer 0.22 (a scratch install).
import fs from 'node:fs';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dequantize,getBounds,meshopt,prune,quantize,transformMesh,weld} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

const [,,carFile,wheelFile]=process.argv;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});

const doc=await io.read(carFile),root=doc.getRoot();
const refined=root.listAnimations().some(a=>a.getName()==='WheelSpin');
const before=fs.statSync(carFile).size;
await doc.transform(dequantize());
const buffer=root.listBuffers()[0];
const accessor=(type,array)=>doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
const tris=()=>root.listMeshes().reduce((n,m)=>n+m.listPrimitives().reduce((k,p)=>k+p.getIndices().getCount()/3,0),0);
const trisBefore=tris();

// Every mesh's node transform baked into its vertices (so the parts' corners can be matched across meshes; a refined
// file's wheels turn about their own nodes, which stay).
if(!refined)for(const node of root.listNodes()){
  const mesh=node.getMesh();if(!mesh)continue;
  transformMesh(mesh,node.getWorldMatrix());
  node.setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1]);
}

/** A primitive's triangles as flat arrays (each corner its own), for rebuilding. */
function corners(p){
  const pos=p.getAttribute('POSITION'),col=p.getAttribute('COLOR_0'),idx=p.getIndices(),n=idx.getCount();
  const P=new Float32Array(n*3),C=col?new Float32Array(n*4):null,v=[0,0,0],c=[0,0,0,1];
  for(let k=0;k<n;k++){
    const i=idx.getScalar(k);pos.getElement(i,v);P.set(v,k*3);
    if(C){col.getElement(i,c);C.set(c.length===4?c:[...c,1],k*4)}
  }
  return {P,C};
}
function setCorners(p,{P,C,N}){
  const n=P.length/3,I=new Uint32Array(n);for(let k=0;k<n;k++)I[k]=k;
  p.setAttribute('POSITION',accessor('VEC3',P)).setAttribute('NORMAL',accessor('VEC3',N)).setIndices(accessor('SCALAR',I));
  p.setAttribute('COLOR_0',C?accessor('VEC4',C):null);
}

// ---- Glass: the dark faces of the windows' part (4.001) above the waistline, within the body's sides ----
const prims=root.listMeshes().flatMap(m=>m.listPrimitives().map(p=>({mesh:m,p})));
const lights=prims.find(x=>x.p.getMaterial()?.getName()==='4.001');
/** Whether a triangle (its corners in the car's own metres, its colours linear) is window glass. */
function isGlass(at,colour){
  const y=(at[1]+at[4]+at[7])/3,x=(at[0]+at[3]+at[6])/3;
  const e1=[at[3]-at[0],at[4]-at[1],at[5]-at[2]],e2=[at[6]-at[0],at[7]-at[1],at[8]-at[2]];
  const area=Math.hypot(e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0])/2;
  // (Linear colours: sRGB 48 is 0.03. A pane, larger than any lamp's dark face, may be a shade lighter at a corner: the
  // middle of the back window is, and drawn as plain black it left two grey triangles of glass beside it.)
  const least=area>.05?.05:.03;
  for(let k=0;k<3;k++)for(let ch=0;ch<3;ch++)if(colour[k*4+ch]>least)return false;
  // (Not the door mirrors, out beyond the body's sides: a mirror's dark back is not glass.)
  return y>.66&&Math.abs(x)<.84;
}
if(refined){
  const {P,C}=corners(lights.p),src=lights.p.getAttribute('NORMAL'),idx=lights.p.getIndices(),v=[0,0,0];
  const M=root.listNodes().find(n=>n.getMesh()===lights.mesh).getWorldMatrix(),keep={P:[],C:[],N:[]},glass={P:[],C:[],N:[]};
  for(let t=0;t<P.length/9;t++){
    const at=[];
    for(let k=0;k<3;k++){const [x,y,z]=P.slice(t*9+k*3,t*9+k*3+3);for(let a=0;a<3;a++)at.push(M[a]*x+M[4+a]*y+M[8+a]*z+M[12+a])}
    const to=isGlass(at,C.slice(t*12,t*12+12))?glass:keep;
    to.P.push(...P.slice(t*9,t*9+9));to.C.push(...C.slice(t*12,t*12+12));
    for(let k=0;k<3;k++){src.getElement(idx.getScalar(t*3+k),v);to.N.push(...v)}
  }
  if(!glass.P.length){console.log(`${carFile}: already refined`);process.exit(0)}
  const f=a=>new Float32Array(a),windows=lights.mesh.listPrimitives().find(p=>p.getMaterial()?.getName()==='Screens');
  const old=corners(windows),oldN=[],n=windows.getAttribute('NORMAL'),wi=windows.getIndices();
  for(let k=0;k<wi.getCount();k++){n.getElement(wi.getScalar(k),v);oldN.push(...v)}
  setCorners(lights.p,{P:f(keep.P),C:f(keep.C),N:f(keep.N)});
  setCorners(windows,{P:f([...old.P,...glass.P]),C:null,N:f([...oldN,...glass.N])});
  await doc.transform(weld(),prune(),quantize(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(carFile,doc);
  console.log(`${carFile}: ${glass.P.length/9} triangles more of glass, ${before} -> ${fs.statSync(carFile).size} bytes, ${trisBefore} -> ${tris()} triangles`);
  process.exit(0);
}
const glassMat=doc.createMaterial('Screens').setBaseColorFactor([.02,.025,.03,1]).setRoughnessFactor(.1).setMetallicFactor(0);
{
  const {P,C}=corners(lights.p),keep={P:[],C:[]},glass={P:[],C:[]};
  for(let t=0;t<P.length/9;t++){
    const to=isGlass(P.slice(t*9,t*9+9),C.slice(t*12,t*12+12))?glass:keep;
    to.P.push(...P.slice(t*9,t*9+9));to.C.push(...C.slice(t*12,t*12+12));
  }
  setCorners(lights.p,{P:new Float32Array(keep.P),C:new Float32Array(keep.C),N:new Float32Array(keep.P.length)});
  const g=doc.createPrimitive().setMaterial(glassMat);
  setCorners(g,{P:new Float32Array(glass.P),C:null,N:new Float32Array(glass.P.length)});
  lights.mesh.addPrimitive(g);
  console.log(`glass: ${glass.P.length/9} triangles`);
}

// ---- Smooth panels: normals by crease angle, matched across the body's parts ----
const body=root.listMeshes().flatMap(m=>m.listPrimitives()).filter(p=>p.getMaterial()?.getName()!=='Material.001');
const parts=body.map(p=>({p,...corners(p)}));
const key=(P,k)=>`${Math.round(P[k*3]*2000)},${Math.round(P[k*3+1]*2000)},${Math.round(P[k*3+2]*2000)}`;
const at=new Map();// position -> [[part, corner]]
const faceN=parts.map(({P})=>{
  const F=new Float32Array(P.length);
  for(let t=0;t<P.length/9;t++){
    const a=t*9,e1=[P[a+3]-P[a],P[a+4]-P[a+1],P[a+5]-P[a+2]],e2=[P[a+6]-P[a],P[a+7]-P[a+1],P[a+8]-P[a+2]];
    const n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
    for(let k=0;k<3;k++)F.set(n,a+k*3);// (area-weighted: not normalised)
  }
  return F;
});
parts.forEach(({P},i)=>{for(let k=0;k<P.length/3;k++){const id=key(P,k);(at.get(id)??at.set(id,[]).get(id)).push([i,k])}});
const crease=Math.cos(40*Math.PI/180);
parts.forEach((part,i)=>{
  const P=part.P,N=new Float32Array(P.length),F=faceN[i];
  for(let k=0;k<P.length/3;k++){
    const f=[F[k*3],F[k*3+1],F[k*3+2]],fl=Math.hypot(...f)||1;
    let s=[0,0,0];
    for(const [j,c] of at.get(key(P,k))){
      const g=[faceN[j][c*3],faceN[j][c*3+1],faceN[j][c*3+2]],gl=Math.hypot(...g)||1;
      if((f[0]*g[0]+f[1]*g[1]+f[2]*g[2])/(fl*gl)>=crease)s=[s[0]+g[0],s[1]+g[1],s[2]+g[2]];
    }
    const l=Math.hypot(...s)||1;N.set([s[0]/l,s[1]/l,s[2]/l],k*3);
  }
  setCorners(part.p,{P,C:part.C,N});
});

// ---- Wheels: the Batch B hatchback's, in place of the black discs ----
const black=prims.find(x=>x.p.getMaterial()?.getName()==='Material.001');
const spots=(()=>{
  const {P}=corners(black.p),quads=new Map();
  for(let k=0;k<P.length/3;k++){
    const q=`${P[k*3]<0?'L':'R'}${P[k*3+2]<0?'F':'B'}`,b=quads.get(q)??quads.set(q,{lo:[9,9,9],hi:[-9,-9,-9]}).get(q);
    for(let a=0;a<3;a++){b.lo[a]=Math.min(b.lo[a],P[k*3+a]);b.hi[a]=Math.max(b.hi[a],P[k*3+a])}
  }
  return [...quads].map(([name,b])=>({name,centre:[0,1,2].map(a=>(b.lo[a]+b.hi[a])/2),radius:(b.hi[1]-b.lo[1])/2,width:b.hi[0]-b.lo[0]}));
})();
black.mesh.removePrimitive(black.p);black.p.dispose();

const src=await io.read(wheelFile);await src.transform(dequantize());
const wheelNode=src.getRoot().listNodes().find(n=>n.getName()==='Front Left Wheel_MeshOffset');
const sb=getBounds(wheelNode),sc=[0,1,2].map(a=>(sb.min[a]+sb.max[a])/2),R0=(sb.max[1]-sb.min[1])/2,W0=sb.max[0]-sb.min[0];
const materials=new Map();
const anim=doc.createAnimation('WheelSpin');
const times=accessor('SCALAR',new Float32Array([0,.25,.5,.75,1]));
// Forward is −Z: the top of a wheel moves forwards, a negative turn about +X.
const q=[];for(let k=0;k<5;k++){const a=-k*Math.PI/2;q.push(Math.sin(a/2),0,0,Math.cos(a/2))}
const quats=accessor('VEC4',new Float32Array(q));
const scene=root.getDefaultScene();
for(const spot of spots){
  const mesh=doc.createMesh(`Wheel ${spot.name}`);
  // Source wheel (its left: outer face +X) centred, sized; turned round for the car's left side (outer face −X).
  const s=spot.radius/R0,sx=spot.width/W0,turn=spot.name.startsWith('L')?-1:1;
  const M=wheelNode.getWorldMatrix(),out=new Map();// material -> {P,N,I}
  for(const sp of wheelNode.getMesh().listPrimitives()){
    // (The sidewall drawn with the tyre: one draw for the rubber, one for the rim.)
    const name=/sidewall/i.test(sp.getMaterial().getName())?'Tyre':sp.getMaterial().getName();
    if(!materials.has(name)){const m=wheelNode.getMesh().listPrimitives().map(x=>x.getMaterial()).find(x=>x.getName()===name);materials.set(name,doc.createMaterial(name).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(m.getRoughnessFactor()).setMetallicFactor(m.getMetallicFactor()))}
    const pos=sp.getAttribute('POSITION'),nor=sp.getAttribute('NORMAL'),idx=sp.getIndices(),n=pos.getCount();
    const o=out.get(name)??out.set(name,{P:[],N:[],I:[]}).get(name),base=o.P.length/3,v=[0,0,0],w=[0,0,0];
    for(let i=0;i<n;i++){
      pos.getElement(i,v);nor.getElement(i,w);
      const x=M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12]-sc[0],y=M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13]-sc[1],z=M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]-sc[2];
      // (Turning half round about Y: x and z change sign, so the winding is kept.)
      o.P.push(x*sx*turn,y*s,z*s*turn);
      const nx=w[0]/sx,ny=w[1]/s,nz=w[2]/s,l=Math.hypot(nx,ny,nz)||1;
      o.N.push(nx/l*turn,ny/l,nz/l*turn);
    }
    for(let k=0;k<idx.getCount();k++)o.I.push(base+idx.getScalar(k));
  }
  for(const [name,o] of out)mesh.addPrimitive(doc.createPrimitive().setMaterial(materials.get(name))
    .setAttribute('POSITION',accessor('VEC3',new Float32Array(o.P))).setAttribute('NORMAL',accessor('VEC3',new Float32Array(o.N))).setIndices(accessor('SCALAR',new Uint32Array(o.I))));
  const node=doc.createNode(`Wheel ${spot.name}`).setMesh(mesh).setTranslation(spot.centre);
  scene.addChild(node);
  const sampler=doc.createAnimationSampler().setInput(times).setOutput(quats).setInterpolation('LINEAR');
  anim.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath('rotation').setSampler(sampler));
}
const radius=Math.max(...spots.map(s=>s.radius));

await doc.transform(weld(),prune(),quantize(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
await io.write(carFile,doc);
console.log(`${carFile}: ${before} -> ${fs.statSync(carFile).size} bytes, ${Math.round(trisBefore)} -> ${Math.round(tris())} triangles; wheelLoopMetres ${(2*Math.PI*radius).toFixed(3)}`);
