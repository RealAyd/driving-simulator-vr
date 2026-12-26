// The dogs people walk (public/assets/models/dogs): Quaternius's Husky and Shiba Inu, "Ultimate Animated Animals", CC0.
//   node dogs.mjs <folder with husky.glb and shiba.glb> <repo>
// Needs @gltf-transform/core, /extensions, /functions 4.5.1 and meshoptimizer 0.22.0 (scratch install; run from there).
// Each comes out in metres, standing, facing +z, the ground at y = 0: one mesh with its colours on its corners, smooth, and a
// skeleton whose bones are all upright at rest, the paws at the ends of the legs. No clips: src/world/peopleWith/dogGait.ts puts
// the paws down by the distance walked, so that they never slide.
import {join} from 'node:path';
import {Document,NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {quantize,reorder} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';

const [,,FROM,REPO]=process.argv;
/** File, and how tall at the shoulder (metres). */
const DOGS=[['husky',.58],['shiba',.4]];
/** Bones left out, and the one that does their work. */
const INTO={'Ear3.L':'Ear2.L','Ear4.L':'Ear2.L','Ear3.R':'Ear2.R','Ear4.R':'Ear2.R'};
/** The paws were loose, moved by the animator's handles: they hang from the legs now. */
const PARENT={'IKFrontLeg.L':'FrontLowerLeg.L','IKFrontLeg.R':'FrontLowerLeg.R','IKBackLeg.L':'BackLowerLeg.L','IKBackLeg.R':'BackLowerLeg.R'};
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const noise=(i)=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};

await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
for(const [name,tall] of DOGS){
  const src=await io.read(join(FROM,`${name}.glb`)),skin=src.getRoot().listSkins()[0],joints=skin.listJoints(),ibm=skin.getInverseBindMatrices();
  const world=joints.map(j=>j.getWorldMatrix()),bind=joints.map((_,i)=>mul(world[i],ibm.getElement(i,[])));
  const at=n=>world[joints.findIndex(j=>j.getName()===n)].slice(12,15);
  // Every corner as it stands.
  const pos=[],col=[],who=[],how=[],index=[];
  for(const p of src.getRoot().listMeshes().flatMap(m=>m.listPrimitives())){
    const P=p.getAttribute('POSITION'),J=p.getAttribute('JOINTS_0'),W=p.getAttribute('WEIGHTS_0'),c=p.getMaterial().getBaseColorFactor(),base=pos.length/3;
    for(let i=0;i<P.getCount();i++){
      const v=P.getElement(i,[]),js=J.getElement(i,[]),ws=W.getElement(i,[]),q=[0,0,0];
      js.forEach((j,k)=>{const M=bind[j];for(let r=0;r<3;r++)q[r]+=ws[k]*(M[r]*v[0]+M[4+r]*v[1]+M[8+r]*v[2]+M[12+r])});
      pos.push(...q);col.push(c[0],c[1],c[2]);who.push(js.map(j=>joints[j].getName()));how.push(ws);
    }
    for(const i of p.getIndices().getArray())index.push(base+i);
  }
  // Its size: the top of the shoulders is as high as it is tall.
  let withers=0;for(let i=0;i<pos.length;i+=3)if(Math.abs(pos[i+2]-at('Torso2')[2]-.3)<.35&&Math.abs(pos[i])<.15)withers=Math.max(withers,pos[i+1]);
  const k=tall/withers,low=Math.min(...pos.filter((_,i)=>i%3===1));
  // Smooth: corners in the same place share a normal (by the angle there), but for the sharp edges of the ears.
  const key=i=>[0,1,2].map(a=>Math.round(pos[i*3+a]*400)).join(),sum=new Map(),sub=(a,b)=>[0,1,2].map(r=>pos[a*3+r]-pos[b*3+r]);
  for(let t=0;t<index.length;t+=3)for(let c=0;c<3;c++){
    const [a,b,d]=[index[t+c],index[t+(c+1)%3],index[t+(c+2)%3]],u=sub(b,a),v=sub(d,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
    const angle=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(Math.hypot(...u)*Math.hypot(...v)||1)))),s=sum.get(key(a))??[0,0,0];
    n.forEach((x,r)=>{s[r]+=x/l*angle});sum.set(key(a),s);
  }
  // One corner for each place and colour.
  const doc=new Document(),buffer=doc.createBuffer(),out=new Map(),P=[],N=[],C=[],J=[],W=[],I=[],names=joints.map(j=>j.getName()).filter(n=>!/^Pole/.test(n)&&!INTO[n]);
  for(const i of index){
    const id=`${key(i)}|${col.slice(i*3,i*3+3)}`;let o=out.get(id);
    if(o===undefined){
      o=out.size;out.set(id,o);
      const n=sum.get(key(i)),l=Math.hypot(...n)||1,by=new Map();
      who[i].forEach((w,q)=>{if(how[i][q]>0){const to=INTO[w]??w;by.set(to,(by.get(to)??0)+how[i][q])}});
      const top=[...by].sort((a,b)=>b[1]-a[1]).slice(0,4),all=top.reduce((s,x)=>s+x[1],0);while(top.length<4)top.push([names[0],0]);
      // (Fur is never one flat colour: a little lighter and darker from place to place.)
      const [x,y,z]=[pos[i*3],pos[i*3+1],pos[i*3+2]],f=1+.22*(noise(Math.round(x*7)*31+Math.round(y*9)*57+Math.round(z*8)*13)-.5);
      P.push(x*k,(y-low)*k,z*k);N.push(...n.map(v=>v/l));C.push(...[0,1,2].map(r=>Math.min(1,col[i*3+r]*f)),1);J.push(...top.map(x=>names.indexOf(x[0])));W.push(...top.map(x=>x[1]/all));
    }
    I.push(o);
  }
  const acc=(type,array)=>doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const prim=doc.createPrimitive().setIndices(acc('SCALAR',new Uint16Array(I))).setAttribute('POSITION',acc('VEC3',new Float32Array(P))).setAttribute('NORMAL',acc('VEC3',new Float32Array(N)))
    .setAttribute('COLOR_0',acc('VEC4',new Uint8Array(C.map(v=>Math.round(v*255)))).setNormalized(true)).setAttribute('JOINTS_0',acc('VEC4',new Uint8Array(J)));
  prim.getAttribute('COLOR_0').setNormalized(true);prim.setAttribute('WEIGHTS_0',acc('VEC4',new Float32Array(W))).setMaterial(doc.createMaterial('dog').setRoughnessFactor(1).setMetallicFactor(0));
  const here=n=>at(n).map((v,a)=>(a===1?v-low:v)*k),root=doc.createNode('Dog'),nodes=new Map(names.map(n=>[n,doc.createNode(n)]));
  const up=n=>{let p=PARENT[n]??joints.find(j=>j.getName()===n).getParentNode()?.getName();while(p&&INTO[p])p=INTO[p];return nodes.has(p)?p:null};
  for(const n of names){const p=up(n),h=here(n),o=p?here(p):[0,0,0];nodes.get(n).setTranslation(h.map((v,a)=>v-o[a]));(p?nodes.get(p):root).addChild(nodes.get(n))}
  const s=doc.createSkin().setSkeleton(root).addJoint(root),inverse=[[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]];
  for(const n of names){s.addJoint(nodes.get(n));const h=here(n);inverse.push([1,0,0,0,0,1,0,0,0,0,1,0,-h[0],-h[1],-h[2],1])}
  // (The root is a joint of its own, the first.)
  const ja=prim.getAttribute('JOINTS_0');ja.setArray(new Uint8Array(ja.getArray().map(v=>v+1)));
  s.setInverseBindMatrices(acc('MAT4',new Float32Array(inverse.flat())));
  doc.createScene().addChild(root).addChild(doc.createNode(`dog-${name}`).setMesh(doc.createMesh(`dog-${name}`).addPrimitive(prim)).setSkin(s));
  await doc.transform(reorder({encoder:MeshoptEncoder,target:'size'}),quantize({pattern:/^(POSITION|NORMAL|WEIGHTS_0)$/}));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
  const file=join(REPO,`public/assets/models/dogs/dog-${name}.glb`),bytes=await io.writeBinary(doc);
  (await import('node:fs')).mkdirSync(join(REPO,'public/assets/models/dogs'),{recursive:true});(await import('node:fs')).writeFileSync(file,bytes);
  console.log(name,`${I.length/3} triangles, ${P.length/3} corners, ${bytes.length} bytes, ${names.length+1} bones, scale ${k.toFixed(3)}`);
}
