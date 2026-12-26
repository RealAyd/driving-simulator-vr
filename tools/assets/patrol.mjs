// The school crossing patrol (public/assets/models/people/patrol.glb): rb-man-work (Microsoft Rocketbox, MIT) in a long bright yellow
// coat with silver bands, on the same bones, with the same clips.
//   node patrol.mjs <repo>
// Needs @gltf-transform/core, /extensions, /functions 4.5.1 and meshoptimizer 0.22.0 (scratch install; run from there).
// The coat's sleeves and shoulders are his own shirt's surface, let out a little; from the chest down it is one round piece that hangs
// from his hips and goes with his legs. (In the model's own space: x to his left, −y ahead, z up, from −1 at the ground.)
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dequantize,quantize,reorder} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

const [,,REPO]=process.argv,DIR=join(REPO,'public/assets/models/people');
const YELLOW=[.62,.74,.03],SILVER=[.62,.64,.66],LINING=[.2,.23,.03];
/** The round piece: from here to here; bands of silver at these heights; how much wider at the hem. */
const TOP=.44,HEM=-.56,BANDS=[[.2,.27],[.06,.13],[-.45,-.38]],OUT=.026,COLS=22;
/** The sleeves end here, and have a band here (metres out from the middle). */
const CUFF=.63,SLEEVE=[.5,.56];

await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(join(DIR,'rb-man-work.glb'));
await doc.transform(dequantize());
const root=doc.getRoot(),node=root.listNodes().find(n=>n.getMesh()),mesh=node.getMesh(),joints=node.getSkin().listJoints().map(j=>j.getName()),joint=n=>joints.indexOf(n);
const body=mesh.listPrimitives().find(p=>/_body/.test(p.getMaterial().getName())),get=n=>body.getAttribute(n),P=get('POSITION'),N=get('NORMAL'),J=get('JOINTS_0'),W=get('WEIGHTS_0');
const main=i=>{const w=W.getElement(i,[]);return joints[J.getElement(i,[])[w.indexOf(Math.max(...w))]]};
const upper=/^(Pelvis|Spine|Spine1|Spine2|[LR] Clavicle|[LR] UpperArm|[LR] Forearm|Neck)$/;
const pos=[],nor=[],col=[],who=[],how=[],tri=[],add=(p,n,c,j,w)=>{pos.push(...p);nor.push(...n);col.push(...c,1);who.push(...j);how.push(...w);return pos.length/3-1};

// Sleeves and shoulders: the shirt's own triangles there, let out.
const kept=[],index=[...body.getIndices().getArray()],made=new Map(),at=i=>P.getElement(i,[]);
const sleeve=(i)=>Math.abs(at(i)[0]);
const outer=i=>{
  if(made.has(i))return made.get(i);
  const p=at(i),n=N.getElement(i,[]),by=OUT*(sleeve(i)>CUFF-.06?.6:1),band=sleeve(i)>SLEEVE[0]&&sleeve(i)<SLEEVE[1];
  const o=add(p.map((v,a)=>v+n[a]*by),n,band?SILVER:YELLOW,J.getElement(i,[]),W.getElement(i,[]));made.set(i,o);return o;
};
for(let t=0;t<index.length;t+=3){
  const v=index.slice(t,t+3),on=v.every(i=>upper.test(main(i))&&sleeve(i)<CUFF);
  if(!on){if(!(v.every(i=>/^(Pelvis|[LR] Thigh)$/.test(main(i))&&at(i)[2]>HEM+.3)))kept.push(...v);continue}
  // (Under the round piece nothing is seen.)
  if(v.every(i=>at(i)[2]<TOP-.12&&sleeve(i)<.24))continue;
  tri.push(...v.map(outer));
}
// From the chest down: as wide as he is there, and wider towards the hem.
const slice=z=>{let x=0,f=0,b=0;for(let i=0;i<P.getCount();i++){const p=at(i);if(Math.abs(p[2]-z)>.05||!/^(Pelvis|Spine\d?|[LR] Thigh)$/.test(main(i)))continue;x=Math.max(x,Math.abs(p[0]));f=Math.max(f,-p[1]);b=Math.max(b,p[1])}return {x,f,b}};
const rows=[...new Set([TOP,.36,.32,...BANDS.flat(),-.05,-.16,-.27,HEM])].sort((a,b)=>b-a),widest={x:0,f:0,b:0};
const wide=rows.map(z=>{
  const s=z>-.2?slice(z):widest;for(const k of ['x','f','b'])widest[k]=z<.2?Math.max(widest[k],s[k]):Math.max(s[k],0);
  const low=Math.max(0,(.1-z)/(.1-HEM)),r=z<.2?widest:s;// (It begins under the shoulders' piece, and comes out from there.)
  const out=z>TOP-.01?-.02:z>.35?OUT-.012:OUT;return {x:r.x+out+.05*low,f:r.f+out+.095*low,b:r.b+out+.06*low};
});
const banded=(a,b)=>BANDS.some(([l,h])=>b>=l-1e-6&&a<=h+1e-6);
const hang=(x,y,z)=>{
  // What it moves with: his back, then his hips, then the leg on that side, and by the hem a little of the shin.
  const w=new Map(),put=(n,v)=>{if(v>.001)w.set(n,(w.get(n)??0)+v)};
  if(z>.24)put('Spine1',1);else if(z>.12){const k=(z-.12)/.12;put('Spine1',k);put('Pelvis',1-k)}
  else{
    const k=Math.min(1,(.12-z)/.42)*.86,left=Math.max(0,Math.min(1,.5+x/.2)),shin=Math.max(0,(-.36-z)/.2)*.3*k;
    put('Pelvis',1-k);put('L Thigh',(k-shin)*left);put('R Thigh',(k-shin)*(1-left));put('L Calf',shin*left);put('R Calf',shin*(1-left));
  }
  const l=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((n,q)=>n+q[1],0);while(l.length<4)l.push(['Pelvis',0]);
  return [l.map(q=>joint(q[0])),l.map(q=>q[1]/s)];
};
const ring=(i,c,flip=1,shrink=0)=>Array.from({length:COLS+1},(_,k)=>{
  const t=k/COLS*Math.PI*2,s=Math.sin(t),q=Math.cos(t),r=wide[i],p=.86,x=Math.sign(s)*Math.abs(s)**p*(r.x-shrink),d=q>0?r.f:r.b,y=-Math.sign(q)*Math.abs(q)**p*(d-shrink),z=rows[i];
  const l=Math.hypot(s/r.x,q/d),n=[s/r.x/l*flip,-q/d/l*flip,.1*flip],[js,ws]=hang(x,y,z);
  return add([x,y,z],n,c,js,ws);
});
for(let i=0;i+1<rows.length;i++){
  const c=banded(rows[i],rows[i+1])?SILVER:YELLOW,a=ring(i,c),b=ring(i+1,c);
  for(let k=0;k<COLS;k++)tri.push(a[k],b[k],b[k+1],a[k],b[k+1],a[k+1]);
  // (Its inside, seen under the hem.)
  if(rows[i]<=-.27+1e-6){const e=ring(i,LINING,-1,.006),f=ring(i+1,LINING,-1,.006);for(let k=0;k<COLS;k++)tri.push(e[k],f[k+1],f[k],e[k],e[k+1],f[k+1])}
}
// (Which way round: outwards.)
const buffer=root.listBuffers()[0],acc=(type,array,norm=false)=>doc.createAccessor().setType(type).setArray(array).setBuffer(buffer).setNormalized(norm);
const face=t=>{const [a,b,c]=[0,1,2].map(k=>pos.slice(tri[t+k]*3,tri[t+k]*3+3)),u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=nor.slice(tri[t]*3,tri[t]*3+3);return n[0]*m[0]+n[1]*m[1]+n[2]*m[2]};
for(let t=0;t<tri.length;t+=3)if(face(t)<0)[tri[t+1],tri[t+2]]=[tri[t+2],tri[t+1]];
const coat=doc.createPrimitive().setMaterial(doc.createMaterial('patrol_coat').setRoughnessFactor(.9).setMetallicFactor(0)).setIndices(acc('SCALAR',new Uint16Array(tri)))
  .setAttribute('POSITION',acc('VEC3',new Float32Array(pos))).setAttribute('NORMAL',acc('VEC3',new Float32Array(nor))).setAttribute('COLOR_0',acc('VEC4',new Uint8Array(col.map(v=>Math.round(v*255))),true))
  .setAttribute('JOINTS_0',acc('VEC4',new Uint8Array(who))).setAttribute('WEIGHTS_0',acc('VEC4',new Float32Array(how)));
body.setIndices(acc('SCALAR',new Uint16Array(kept)));mesh.addPrimitive(coat);
for(const p of mesh.listPrimitives())if(p!==coat)p.setAttribute('COLOR_0',null);
// (His own names: he is not one of those on the pavements.)
for(const m of root.listMaterials())m.setName(m.getName().replace(/^m\d+_/,'patrol_'));
await doc.transform(reorder({encoder:MeshoptEncoder,target:'size'}),quantize({pattern:/^(POSITION|NORMAL|TEXCOORD_0|WEIGHTS_0)$/}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
const bytes=await io.writeBinary(doc);writeFileSync(join(DIR,'patrol.glb'),bytes);
console.log(`${mesh.listPrimitives().map(p=>p.getIndices().getCount()/3).join(' + ')} triangles, ${bytes.length} bytes`);
