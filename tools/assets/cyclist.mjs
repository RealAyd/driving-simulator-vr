// The cyclists' bicycle and helmet, from two Sketchfab models (CC BY 4.0, content/assets/register.json):
//   node cyclist.mjs <old_red_bicycle.glb> <bicycle_hat.glb> <repo>
// "Old red bicycle" by patrakeevasveta: its loose parts sorted into the frame, the two wheels, and the cranks with
// their pedals, so that they turn; brought to our frame (metres, facing +z as our people do, level, the ground at
// y = 0), fewer faces, one small texture. Its clip Ride is one turn of the cranks and two of the wheels, in step with
// the riders' own (rocketbox-more.mjs). "Bicycle Hat" by Sirapop.Satemrn: metres, its inside's top at the origin.
// Needs what rocketbox-more.mjs needs, and sharp (scratch install; run from there).
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {Document,NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,weld,quantize,prune,dedup,meshopt} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';
import sharp from 'sharp';

const [,,BICYCLE,HAT,REPO]=process.argv,OUT=join(REPO,'public/assets/models/road-users');
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});

/** A one-mesh model's faces in its scene's frame. */
async function read(file){
  const doc=await io.read(file),node=doc.getRoot().listNodes().find(n=>n.getMesh()),m=node.getWorldMatrix(),prim=node.getMesh().listPrimitives()[0];
  const P=prim.getAttribute('POSITION'),T=prim.getAttribute('TEXCOORD_0'),p=[],uv=[];
  for(let i=0;i<P.getCount();i++){const v=P.getElement(i,[]);p.push([0,1,2].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]));uv.push(T.getElement(i,[]))}
  const I=[...prim.getIndices().getArray()],faces=[];
  for(let i=0;i<I.length;i+=3)faces.push(I.slice(i,i+3));
  return {p,uv,faces,image:Buffer.from(prim.getMaterial().getBaseColorTexture().getImage())};
}
/** Faces grouped by the loose part they belong to (points in the same place are one). */
function loose({p,faces}){
  const id=new Map(),of=p.map(v=>{const k=v.map(x=>Math.round(x*1e4)).join();if(!id.has(k))id.set(k,id.size);return id.get(k)}),up=[...Array(id.size).keys()];
  const find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a};
  for(const f of faces){const a=find(of[f[0]]);up[find(of[f[1]])]=a;up[find(of[f[2]])]=a}
  const parts=new Map();
  for(const f of faces){const k=find(of[f[0]]);if(!parts.has(k))parts.set(k,[]);parts.get(k).push(f)}
  return [...parts.values()].map(faces=>{
    const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];
    for(const f of faces)for(const v of f)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[v][k]);hi[k]=Math.max(hi[k],p[v][k])}
    return {faces,mid:lo.map((v,k)=>(v+hi[k])/2),size:lo.map((v,k)=>hi[k]-v)};
  });
}
/** A mesh of these faces, placed by `place`, with normals from the faces (smooth where they meet gently). */
function mesh(doc,name,src,faces,place,material,uvOf=v=>v){
  const pos=[],uv=[],nor=[],byPlace=new Map(),normal=[];
  for(const f of faces){
    const [a,b,c]=f.map(v=>place(src.p[v])),u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k]);
    normal.push([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);
    [a,b,c].forEach(q=>{const k=q.map(x=>Math.round(x*2e4)).join();if(!byPlace.has(k))byPlace.set(k,[]);byPlace.get(k).push(normal.length-1)});
  }
  faces.forEach((f,i)=>{
    const n=normal[i],L=Math.hypot(...n)||1;
    for(const v of f){
      const q=place(src.p[v]),sum=[0,0,0];
      for(const j of byPlace.get(q.map(x=>Math.round(x*2e4)).join())){const m=normal[j],M=Math.hypot(...m)||1;if((m[0]*n[0]+m[1]*n[1]+m[2]*n[2])/(L*M)>.55)for(let k=0;k<3;k++)sum[k]+=m[k]}
      const S=Math.hypot(...sum)||1;
      pos.push(...q);uv.push(...uvOf(src.uv[v]));nor.push(...sum.map(x=>x/S));
    }
  });
  const buffer=doc.getRoot().listBuffers()[0]??doc.createBuffer(),acc=(type,a)=>doc.createAccessor().setType(type).setArray(a).setBuffer(buffer);
  const prim=doc.createPrimitive().setMaterial(material).setAttribute('POSITION',acc('VEC3',new Float32Array(pos))).setAttribute('NORMAL',acc('VEC3',new Float32Array(nor)))
    .setAttribute('TEXCOORD_0',acc('VEC2',new Float32Array(uv))).setIndices(acc('SCALAR',new Uint32Array(pos.length/3).map((_,i)=>i)));
  return doc.createMesh(name).addPrimitive(prim);
}
const finish=async(doc,file,ratio,error)=>{
  const count=()=>doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0),before=count();
  await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio,error}),dedup({propertyTypes:['Accessor','Texture']}),prune({keepLeaves:true}),quantize(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(join(OUT,file),doc);
  console.log(file,before,'to',count(),'faces,',(readFileSync(join(OUT,file)).length/1024).toFixed(0),'KB');
};

// ---- The bicycle: in its file it faces +x, its right side +z ----
{
  const src=await read(BICYCLE),parts=loose(src),near=(c,x,y)=>Math.hypot(c.mid[0]-x,c.mid[1]-y);
  const tyres=parts.filter(c=>c.size[0]>.7&&Math.abs(c.size[0]-c.size[1])<.01).sort((a,b)=>b.mid[0]-a.mid[0]);
  const [front,rear]=[tyres[0],tyres[1]],R=front.size[0]/2,gap=front.mid[0]-rear.mid[0],mid=(front.mid[0]+rear.mid[0])/2,across=front.mid[2];
  const tilt=Math.atan2(front.mid[1]-rear.mid[1],gap),c=Math.cos(tilt),s=Math.sin(tilt);
  // Level (the front wheel stood 15 mm higher), facing +z, left +x, on the ground.
  const place=([x,y,z])=>{const dx=x-rear.mid[0],dy=y-rear.mid[1];return [across-z,-s*dx+c*dy+R,c*dx+s*dy+rear.mid[0]-mid]};
  const ring=parts.find(q=>q.faces.length===1010),axle=[ring.mid[0],ring.mid[1]];
  const kind=q=>{
    for(const [n,w] of [['WheelFront',front],['WheelRear',rear]]){
      if(near(q,w.mid[0],w.mid[1])<.02&&q.size[0]>.6&&Math.abs(q.size[0]-q.size[1])<.02)return n;// tyre, rim, spokes
      if(q.faces.length===22&&near(q,w.mid[0],w.mid[1])<R)return n;// valve
    }
    if(q===ring||q.faces.length===430)return 'Crank';
    if(q.faces.length===44)return place(q.mid)[0]>0?'PedalLeft':'PedalRight';
    return 'Frame';
  };
  const doc=new Document();doc.createBuffer();
  const scene=doc.createScene('bicycle'),root=doc.createNode('Bicycle');scene.addChild(root);
  const {width:W}=await sharp(src.image).metadata();
  const paint=doc.createMaterial('bicycle').setMetallicFactor(0).setRoughnessFactor(.5).setBaseColorTexture(doc.createTexture('bicycle').setMimeType('image/jpeg').setImage(await sharp(src.image).removeAlpha().resize(512).jpeg({quality:82}).toBuffer()));
  // The spokes are drawn on two flat discs, clear between them: their part of the picture on its own.
  const discs=parts.filter(q=>q.faces.length===30),uvs=discs.flatMap(q=>q.faces.flat().map(v=>src.uv[v])),wrap=v=>v-Math.floor(v);
  const [u0,v0,u1,v1]=[Math.min(...uvs.map(t=>wrap(t[0]))),Math.min(...uvs.map(t=>wrap(t[1]))),Math.max(...uvs.map(t=>wrap(t[0]))),Math.max(...uvs.map(t=>wrap(t[1])))];
  const box={left:Math.floor(u0*W),top:Math.floor(v0*W),width:Math.ceil((u1-u0)*W),height:Math.ceil((v1-v0)*W)};
  const spokes=doc.createMaterial('bicycle-spokes').setMetallicFactor(0).setRoughnessFactor(.5).setAlphaMode('MASK').setAlphaCutoff(.4).setDoubleSided(true)
    .setBaseColorTexture(doc.createTexture('spokes').setMimeType('image/png').setImage(await sharp(src.image).extract(box).resize(256,256).png({palette:true}).toBuffer()));
  const pivots={Frame:[0,0,0],WheelFront:place(front.mid),WheelRear:place(rear.mid),Crank:place([...axle,across])},nodes={};
  for(const n of ['PedalLeft','PedalRight'])pivots[n]=place(parts.find(q=>kind(q)===n).mid);
  for(const [name,at] of Object.entries(pivots)){
    const node=nodes[name]=doc.createNode(name),pedal=name.startsWith('Pedal'),up=pedal?pivots.Crank:[0,0,0];
    node.setTranslation(at.map((v,k)=>v-up[k]));(pedal?nodes.Crank:root).addChild(node);
    const mine=parts.filter(q=>kind(q)===name),local=v=>place(v).map((x,k)=>x-at[k]),solid=mine.filter(q=>q.faces.length!==30).flatMap(q=>q.faces),clear=mine.filter(q=>q.faces.length===30).flatMap(q=>q.faces);
    node.setMesh(mesh(doc,name,src,solid,local,paint));
    if(clear.length)node.addChild(doc.createNode(`${name}Spokes`).setMesh(mesh(doc,`${name}-spokes`,src,clear,local,spokes,([u,v])=>[(wrap(u)*W-box.left)/box.width,(wrap(v)*W-box.top)/box.height])));
  }
  const K=24,buffer=doc.getRoot().listBuffers()[0],clip=doc.createAnimation('Ride'),time=doc.createAccessor().setType('SCALAR').setArray(new Float32Array(K+1).map((_,i)=>i/K)).setBuffer(buffer);
  for(const [name,turns] of [['WheelFront',2],['WheelRear',2],['Crank',1],['PedalLeft',-1],['PedalRight',-1]]){
    // Rolling forwards (+z) turns about +x.
    const out=new Float32Array((K+1)*4);
    for(let i=0;i<=K;i++){const a=turns*i/K*Math.PI;out.set([Math.sin(a),0,0,Math.cos(a)],i*4)}
    const sampler=doc.createAnimationSampler().setInput(time).setOutput(doc.createAccessor().setType('VEC4').setArray(out).setBuffer(buffer)).setInterpolation('LINEAR');
    clip.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(nodes[name]).setTargetPath('rotation').setSampler(sampler));
  }
  const f=v=>v.map(x=>+x.toFixed(3)),saddle=parts.find(q=>q.faces.length===524),grips=parts.filter(q=>q.faces.length===174);
  console.log('wheel',R.toFixed(3),'one clip',(4*Math.PI*R).toFixed(2),'m; saddle top',f(place([saddle.mid[0]-.03,saddle.mid[1]+saddle.size[1]/2,across])),'grips',grips.map(q=>f(place(q.mid))),'axle',f(pivots.Crank),'pedals',f(pivots.PedalLeft),f(pivots.PedalRight));
  await finish(doc,'cyclist-bicycle.glb',.42,.004);
}
// ---- The helmet: centimetres, facing +z; the straps' loose ends are left out ----
{
  const src=await read(HAT),doc=new Document();doc.createBuffer();
  const place=([x,y,z])=>[x/100,(y-25.7)/100,(z+.95)/100],faces=src.faces.filter(f=>f.every(v=>src.p[v][1]>3.2));
  const m=doc.createMaterial('cyclist-helmet').setMetallicFactor(0).setRoughnessFactor(.4).setDoubleSided(true).setBaseColorTexture(doc.createTexture('helmet').setMimeType('image/jpeg').setImage(await sharp(src.image).removeAlpha().resize(256).jpeg({quality:82}).toBuffer()));
  doc.createScene('helmet').addChild(doc.createNode('Helmet').setMesh(mesh(doc,'helmet',src,faces,place,m)));
  await finish(doc,'cyclist-helmet.glb',.4,.01);
}
