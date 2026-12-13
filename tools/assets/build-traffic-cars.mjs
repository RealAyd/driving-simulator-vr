// Traffic Cars (Netminds, Unity Asset Store) -> the app's car GLBs, one traffic model and one parked model each.
//
//   node build-traffic-cars.mjs "<.../Traffic Cars/Source>" <out dir> [ids...]
//
// Licensed, not redistributable: the output goes to public/assets/licensed/trafficcars (git-ignored), never committed.
// Needs three 0.170, @gltf-transform/core, /extensions, /functions 4.5.1, meshoptimizer 0.22.0 and sharp 0.33.
//
// What it does: reads the FBX (centimetres, front +Z), turns it to face -Z, metres, standing on y=0, centred. The body
// is split by what the paint atlas shows at each face: white = "Body" (painted by the app over the texture), red =
// "Red light" (the tail lamp lens, lit by the app as the car brakes), orange = "Amber", the rest = "Parts" (trim,
// grille, mirrors, chrome). The atlas has the ambient occlusion map multiplied in. Wheels are their own nodes with a
// one-turn clip ("WheelSpin", 1 s). The licence plates are left out (the pack's are Italian).
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
import fs from 'node:fs';import path from 'node:path';
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {Document,NodeIO,PropertyType} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import {weld,simplify,prune,dedup,meshopt} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';

const [,,srcDir,outDir,...only]=process.argv;
await MeshoptSimplifier.ready;MeshoptSimplifier.useExperimentalFeatures=true;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
fs.mkdirSync(outDir,{recursive:true});

/** Triangles each part keeps: [traffic, parked, traffic on a phone ("lite")]. */
const BUDGET={body:[Number(process.env.BODYB??20000),Number(process.env.PARKB??6000),8000],interior:[1500,0,500],glass:[1500,500,500],wheel:[Number(process.env.WHEELB??700),110,320]};
const ATLAS=1024;


/**
 * Triangle soup {pos,nrm,uv} welded (points sharing position, normal and texture coordinate) and simplified to about
 * `budget` triangles, keeping texture coordinates and normals as they are (attribute-aware), as triangle soup again.
 */
async function reduce(d,budget,uvWeight=UV_WEIGHT,error=Number(process.env.ERR??.005),nw=.5,sloppy=false){
  const tris=d.pos.length/9,key=new Map(),vp=[],vn=[],vu=[],idx=[];
  for(let v=0;v<tris*3;v++){
    const k=[...d.pos.slice(v*3,v*3+3).map(x=>Math.round(x*1e4)),...d.nrm.slice(v*3,v*3+3).map(x=>Math.round(x*50)),...d.uv.slice(v*2,v*2+2).map(x=>Math.round(x*4096))].join(',');
    let id=key.get(k);
    if(id===undefined){id=vp.length/3;key.set(k,id);vp.push(d.pos[v*3],d.pos[v*3+1],d.pos[v*3+2]);vn.push(d.nrm[v*3],d.nrm[v*3+1],d.nrm[v*3+2]);vu.push(d.uv[v*2],d.uv[v*2+1])}
    idx.push(id);
  }
  let indices=new Uint32Array(idx);
  if(tris>budget){
    const n=vp.length/3,attrs=new Float32Array(n*5);
    for(let i=0;i<n;i++){attrs.set([vu[i*2],vu[i*2+1],vn[i*3],vn[i*3+1],vn[i*3+2]],i*5)}
    if(sloppy)[indices]=MeshoptSimplifier.simplify(indices,new Float32Array(vp),3,budget*3,error,['Prune']);
    else [indices]=MeshoptSimplifier.simplifyWithAttributes(indices,new Float32Array(vp),3,attrs,5,[uvWeight,uvWeight,nw,nw,nw],null,budget*3,error,[]);
  }
  const out={pos:[],nrm:[],uv:[]};
  for(const i of indices){out.pos.push(vp[i*3],vp[i*3+1],vp[i*3+2]);out.nrm.push(vn[i*3],vn[i*3+1],vn[i*3+2]);out.uv.push(vu[i*2],vu[i*2+1])}
  return out;
}
const UV_WEIGHT=Number(process.env.UVW??6);

/** The soup without its small loose pieces (connected by shared points): bolts, clips and the like. */
function dropSmall(d,minDiag){
  const tri=d.pos.length/9,ids=new Map(),parent=[];
  const find=a=>{while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a]}return a};
  const key=(i)=>`${Math.round(d.pos[i*3]*1e4)},${Math.round(d.pos[i*3+1]*1e4)},${Math.round(d.pos[i*3+2]*1e4)}`;
  const vid=[];
  for(let v=0;v<tri*3;v++){const k=key(v);let id=ids.get(k);if(id===undefined){id=parent.length;ids.set(k,id);parent.push(id)}vid.push(id)}
  for(let t=0;t<tri;t++){const a=find(vid[t*3]);for(const k of [1,2]){const b=find(vid[t*3+k]);if(a!==b)parent[b]=a}}
  const lo=new Map(),hi=new Map();
  for(let v=0;v<tri*3;v++){const r=find(vid[v]);const l=lo.get(r)??lo.set(r,[1e9,1e9,1e9]).get(r),h=hi.get(r)??hi.set(r,[-1e9,-1e9,-1e9]).get(r);for(let a=0;a<3;a++){l[a]=Math.min(l[a],d.pos[v*3+a]);h[a]=Math.max(h[a],d.pos[v*3+a])}}
  const out={pos:[],nrm:[],uv:[]};
  for(let t=0;t<tri;t++){
    const r=find(vid[t*3]),l=lo.get(r),h=hi.get(r);
    if(Math.hypot(h[0]-l[0],h[1]-l[1],h[2]-l[2])<minDiag)continue;
    out.pos.push(...d.pos.slice(t*9,t*9+9));out.nrm.push(...d.nrm.slice(t*9,t*9+9));out.uv.push(...d.uv.slice(t*6,t*6+6));
  }
  return out;
}

const folders=fs.readdirSync(srcDir).filter(d=>d!=='Common'&&d!=='Ambulance'&&fs.statSync(path.join(srcDir,d)).isDirectory()).sort();
const manifest={};
for(const dir of folders){
  const fbxName=fs.readdirSync(path.join(srcDir,dir)).find(f=>f.endsWith('.fbx'));
  if(!fbxName)continue;
  const id=fbxName.replace(/^TRAFFIC_/,'').replace(/\.fbx$/,'').toLowerCase().replace(/^wagon0*/,'wagon-').replace(/^0*(\d+)$/,'$1');
  const key=/^\d+$/.test(id)?`car-${id.padStart(2,'0')}`:id;
  if(only.length&&!only.includes(key))continue;
  const texDir=path.join(srcDir,dir,fs.readdirSync(path.join(srcDir,dir)).find(f=>f.startsWith('Material')));
  const buf=fs.readFileSync(path.join(srcDir,dir,fbxName));
  const root=new FBXLoader().parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
  root.updateMatrixWorld(true);

  // The paint atlas with its ambient occlusion in (sRGB 8-bit RGBA), at ATLAS px.
  const diffuse=sharp(path.join(texDir,'DIFFUSE.png')).removeAlpha().resize(ATLAS,ATLAS,{fit:'fill',kernel:'lanczos3'});
  const ao=sharp(path.join(texDir,'AO.png')).removeAlpha().resize(ATLAS,ATLAS,{fit:'fill'}).greyscale();
  const dRaw=await diffuse.raw().toBuffer(),aRaw=await ao.raw().toBuffer();
  const atlas=Buffer.alloc(ATLAS*ATLAS*3),paintMask=new Uint8Array(ATLAS*ATLAS);
  // The paint is authored light grey: under the app's paint colour (multiplied over this texture) that reads nearly
  // black. So the paint's texels are scaled until their usual value is near white, and take less of the occlusion.
  const isPaint=i=>{const r=dRaw[i*3],g=dRaw[i*3+1],b=dRaw[i*3+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mn>=96&&(mx-mn)/mx<.22};
  const hist=new Uint32Array(256);let paintTexels=0;
  for(let i=0;i<ATLAS*ATLAS;i++)if(isPaint(i)){hist[Math.max(dRaw[i*3],dRaw[i*3+1],dRaw[i*3+2])]++;paintTexels++}
  let median=255;for(let v=0,n=0;v<256;v++){n+=hist[v];if(n>=paintTexels/2){median=v;break}}
  const paintGain=Math.max(1,238/median);
  for(let i=0;i<ATLAS*ATLAS;i++){
    const paint=isPaint(i);
    const k=paint?.5+.5*aRaw[i]/255:.15+.85*aRaw[i]/255;// (a little of the occlusion even in the darkest places)
    for(let j=0;j<3;j++)atlas[i*3+j]=Math.min(255,Math.round(dRaw[i*3+j]*(paint?paintGain:1)*Math.pow(k,.8)));
  }
  console.log(`  paint median ${median}, gain ${paintGain.toFixed(2)}`);
  const atlasWebp=await sharp(atlas,{raw:{width:ATLAS,height:ATLAS,channels:3}}).webp({quality:86}).toBuffer();
  const atlasLite=await sharp(atlas,{raw:{width:ATLAS,height:ATLAS,channels:3}}).resize(512,512).webp({quality:84}).toBuffer();
  /** The atlas's colour (sRGB 0..255, without the occlusion) at a UV (glTF orientation). */
  const texel=(u,v)=>{
    const x=Math.min(ATLAS-1,Math.max(0,Math.floor((((u%1)+1)%1)*ATLAS))),y=Math.min(ATLAS-1,Math.max(0,Math.floor((((v%1)+1)%1)*ATLAS))),i=(y*ATLAS+x)*3;
    return [dRaw[i],dRaw[i+1],dRaw[i+2]];
  };
  const shaded=(u,v)=>{
    const x=Math.min(ATLAS-1,Math.max(0,Math.floor((((u%1)+1)%1)*ATLAS))),y=Math.min(ATLAS-1,Math.max(0,Math.floor((((v%1)+1)%1)*ATLAS))),i=(y*ATLAS+x)*3;
    return [atlas[i],atlas[i+1],atlas[i+2]];
  };

  // World-space parts: metres, facing -Z (the FBX faces +Z: turned half a turn), then stood on the ground and centred.
  const bake=new THREE.Matrix4().makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeScale(.01,.01,.01));
  const parts=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(bake,o.matrixWorld));
    const n=o.name.replace(/^.*?_(?=[A-Za-z])/,'');
    const kind=/Signs$/.test(o.name)?'signs':/_W(FL|FR|RL|RR)$/.test(o.name)?'wheel:'+o.name.slice(-2):/Glass$/.test(o.name)?'glass':/_Body$/.test(o.name)?'body':'interior';
    if(g.attributes.position.count===0)return;
    parts.push({kind,g,name:n});
  });
  const box=new THREE.Box3();
  for(const p of parts)if(p.kind!=='signs'){p.g.computeBoundingBox();box.union(p.g.boundingBox)}
  const wheels=parts.filter(p=>p.kind.startsWith('wheel'));
  const groundY=wheels.length?Math.min(...wheels.map(p=>p.g.boundingBox.min.y)):box.min.y;
  const cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2;
  const shift=new THREE.Matrix4().makeTranslation(-cx,-groundY,-cz);
  for(const p of parts){p.g.applyMatrix4(shift);p.g.computeBoundingBox()}
  box.makeEmpty();for(const p of parts)if(p.kind!=='signs')box.union(p.g.boundingBox);
  const size=box.getSize(new THREE.Vector3());

  /** A face's class from its atlas colour. */
  const classify=(u,v)=>{
    const [r,g,b]=texel(u,v),mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
    if(r>120&&g<.55*r&&b<.55*r&&sat>.45)return g>.38*r&&r>170?'amber':'red';
    if(r>170&&g>.35*r&&g<.85*r&&b<.4*r)return 'amber';
    if(mn>=96&&sat<.22)return 'paint';
    return 'parts';
  };

  // Points across a triangle (barycentric): a face is classed, and coloured, by what the atlas shows across it, not at
  // its centre alone (one texel at the centre made neighbouring faces flip between paint and trim: a patchy bumper).
  const SAMPLES=[[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.8,.1,.1],[.1,.8,.1],[.1,.1,.8],[.45,.45,.1],[.45,.1,.45],[.1,.45,.45]];
  const across=(uv,o)=>SAMPLES.map(([a,b,c])=>[uv[o]*a+uv[o+2]*b+uv[o+4]*c,uv[o+1]*a+uv[o+3]*b+uv[o+5]*c]);
  // (`paintFrom`: the share of a face that must show paint for it to be paint. The parked model's faces are large: one
  // that is partly paint is painted, or light grey patches show on the bumper.)
  const classifyFace=(uv,o,paintFrom=.5)=>{
    const votes={};let best=null;
    for(const [u,v] of across(uv,o)){const c=classify(u,v);votes[c]=(votes[c]??0)+1;if(!best||votes[c]>votes[best])best=c}
    if(best==='parts'&&(votes.paint??0)>=paintFrom*SAMPLES.length)return 'paint';
    return best;
  };
  /** The mean colour across a face (linear 0..1, with the occlusion). */
  const faceColour=(uv,o)=>{
    const sum=[0,0,0],pts=across(uv,o);
    for(const [u,v] of pts){const c=shaded(u,v);for(let j=0;j<3;j++)sum[j]+=Math.pow(c[j]/255,2.2)}
    return sum.map(x=>Math.max(.012,x/pts.length));
  };
  // The headlamps: the trim faces at the front inside this box (metres: |x| from, to; y from, to), read off a front
  // view of each car. The pack draws its lamps dark; the app gives "Light" its headlamp lens.
  // (Fifth: 1 = an oval in the box, for round lamps. Sixth: 1 = the lamp's light grey reflector, which reads as paint,
  // is lamp too.)
  const LAMP={'car-01':[.52,.90,.68,.84,0,0],'car-02':[.45,.76,.65,.80,1,0],'car-05':[.40,.69,.60,.77,0,1],'car-06':[.68,.92,.72,1.05,0,0],'car-08':[.50,.76,.79,1.0,1,1],'car-10':[.46,.80,.65,.83,0,0],'car-12':[.37,.78,.69,.84,0,1],'car-13':[.41,.73,.80,1.02,1,1]}[key];

  /** Triangles of a part, split by class: {class: {pos,nrm,uv}} (non-indexed, glTF UV orientation). */
  const split=(g,fn)=>{
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index;
    const tri=I?I.count/3:P.count/3,out={};
    for(let t=0;t<tri;t++){
      const ids=[0,1,2].map(k=>I?I.getX(t*3+k):t*3+k);
      const uc=[0,1].map(a=>ids.reduce((s,i)=>s+(U?U.getComponent(i,a):0),0)/3);
      const cls=fn(uc[0],1-uc[1],ids);
      const o=out[cls]??={pos:[],nrm:[],uv:[]};
      for(const i of ids){
        o.pos.push(P.getX(i),P.getY(i),P.getZ(i));
        o.nrm.push(N?N.getX(i):0,N?N.getY(i):1,N?N.getZ(i):0);
        o.uv.push(U?U.getX(i):0,U?1-U.getY(i):0);
      }
    }
    return out;
  };

  // The body shell without its underside (faces wholly below 15 cm: never seen), as one soup.
  const body=parts.find(p=>p.kind==='body');
  const bodyY=body.g.attributes.position;
  const bodySoup=split(body.g,(u,v,ids)=>ids.every(i=>bodyY.getY(i)<.15)?'cull':'all').all;
  const bodyReduced={full:await reduce(dropSmall(bodySoup,.05),BUDGET.body[0]),parked:await reduce(dropSmall(bodySoup,.3),BUDGET.body[1],UV_WEIGHT,.02),lite:await reduce(dropSmall(bodySoup,.12),BUDGET.body[2],UV_WEIGHT,.012)};
  const interior=parts.filter(p=>p.kind==='interior'&&!/^Plane/.test(p.name)).flatMap(p=>Object.values(split(p.g,()=>'x')));
  const glass=parts.filter(p=>p.kind==='glass').flatMap(p=>Object.values(split(p.g,()=>'x')));

  // Each wheel: its centre and radius, and its points about the centre (once: both models use them).
  for(const w of wheels){
    w.c=w.g.boundingBox.getCenter(new THREE.Vector3());w.r=(w.g.boundingBox.max.y-w.g.boundingBox.min.y)/2;
    w.size=w.g.boundingBox.getSize(new THREE.Vector3());
    w.g.translate(-w.c.x,-w.c.y,-w.c.z);w.g.computeBoundingBox();
  }
  // (lite: the traffic model for phones: a third of the triangles and a 512 px texture.)
  for(const kind of ['full','parked','lite']){
    const variant=kind==='parked'?'parked':'full',vi=kind==='full'?0:kind==='parked'?1:2;
    const doc=new Document();const buffer=doc.createBuffer();
    const scene=doc.createScene(key);
    const car=doc.createNode(key);scene.addChild(car);
    const tex=doc.createTexture('atlas').setImage(new Uint8Array(kind==='lite'?atlasLite:atlasWebp)).setMimeType('image/webp');
    const mat=(name,color,{textured=false,alpha=1,rough=.5,metal=0}={})=>{
      const m=doc.createMaterial(name).setBaseColorFactor([...color,alpha]).setRoughnessFactor(rough).setMetallicFactor(metal).setDoubleSided(alpha<1);
      if(textured&&variant==='full')m.setBaseColorTexture(tex);
      if(alpha<1)m.setAlphaMode('BLEND');
      return m;
    };
    const mats={
      paint:mat('Body',[1,1,1],{textured:true,rough:.35}),
      parts:mat('Parts',[1,1,1],{textured:true,rough:.55}),
      red:mat('Red light',[.5,.03,.03]),
      light:mat('Light',[.85,.87,.9],{rough:.2}),
      amber:mat('Amber',[.42,.19,.03]),
      interior:mat('Parts',[1,1,1],{textured:true}),
      glass:mat('Glass',[.03,.035,.04],{alpha:.5,rough:.05}),
      wheel:mat('Parts',[1,1,1],{textured:true,rough:.6}),
      wheelFull:mat('Wheel',[1,1,1],{rough:.6})
    };
    // A primitive from raw triangles, welded and simplified to `budget` triangles. Parked: vertex colours baked from the atlas.
    const prim=async(d,material,budget,{normals=true,bakeColours=false,uvw=UV_WEIGHT,nrmw=.5,sloppy=false}={})=>{
      if(!d||!d.pos.length||budget<=0)return null;
      d=await reduce(d,budget,uvw,variant==='full'?.35:.4,nrmw,sloppy);
      if(variant==='parked'&&bakeColours){
        // Parked: no texture; each face one colour from the atlas where its centre falls (a vertex colour would smear
        // across the atlas's islands once the faces are large), the triangles kept apart.
        const n=d.pos.length/9,c=new Float32Array(n*3*4);
        for(let t=0;t<n;t++){
          const [r,g,bb]=faceColour(d.uv,t*6);
          for(let k=0;k<3;k++){c.set([r,g,bb,1],(t*3+k)*4)}
        }
        return doc.createPrimitive().setMaterial(material)
          .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(d.pos)).setBuffer(buffer))
          .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(d.nrm)).setBuffer(buffer))
          .setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(c).setBuffer(buffer))
          .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(Array.from({length:n*3},(_,i)=>i))).setBuffer(buffer));
      }
      const tris=d.pos.length/9;
      const sub=new Document();const b=sub.createBuffer();
      const acc=(type,arr)=>sub.createAccessor().setType(type).setArray(arr).setBuffer(b);
      const p=sub.createPrimitive().setAttribute('POSITION',acc('VEC3',new Float32Array(d.pos))).setAttribute('NORMAL',acc('VEC3',new Float32Array(d.nrm))).setAttribute('TEXCOORD_0',acc('VEC2',new Float32Array(d.uv)));
      sub.createMesh('m').addPrimitive(p);sub.createScene().addChild(sub.createNode().setMesh(sub.getRoot().listMeshes()[0]));
      await sub.transform(weld({tolerance:1e-5}));
      const sp=sub.getRoot().listMeshes()[0].listPrimitives()[0];
      const pos=sp.getAttribute('POSITION').getArray(),nrm=sp.getAttribute('NORMAL').getArray(),uv=sp.getAttribute('TEXCOORD_0').getArray(),idx=sp.getIndices().getArray();
      const out=doc.createPrimitive().setMaterial(material)
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(idx)).setBuffer(buffer))
        .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer));
      if(normals)out.setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(nrm)).setBuffer(buffer));
      if(variant==='full')out.setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setArray(new Float32Array(uv)).setBuffer(buffer));
      if(variant==='parked'&&bakeColours){
        const c=new Float32Array(pos.length/3*4);
        for(let i=0;i<pos.length/3;i++){const [r,g,bb]=shaded(uv[i*2],uv[i*2+1]);c[i*4]=Math.pow(r/255,2.2);c[i*4+1]=Math.pow(g/255,2.2);c[i*4+2]=Math.pow(bb/255,2.2);c[i*4+3]=1}
        out.setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(c).setBuffer(buffer));
      }
      return out;
    };
    // A wheel for the traffic model: its points joined by place alone (the wheel's many texture seams stop a careful
    // simplifier, and a loose one crumples it), simplified within 1.5% of its size, coloured at each point from the
    // atlas (no texture), with normals smoothed across all but its sharp edges.
    const wheelPrim=(d,budget)=>{
      const ids=new Map(),vp=[],vc=[],vcount=[],idx=[];
      for(let v=0;v<d.pos.length/3;v++){
        const k=[0,1,2].map(a=>Math.round(d.pos[v*3+a]*2000)).join(',');
        let id=ids.get(k);
        if(id===undefined){id=vp.length/3;ids.set(k,id);vp.push(d.pos[v*3],d.pos[v*3+1],d.pos[v*3+2]);vc.push(0,0,0);vcount.push(0)}
        const [r,g,b]=shaded(d.uv[v*2],d.uv[v*2+1]);
        vc[id*3]+=Math.pow(r/255,2.2);vc[id*3+1]+=Math.pow(g/255,2.2);vc[id*3+2]+=Math.pow(b/255,2.2);vcount[id]++;
        idx.push(id);
      }
      let tri=[];for(let t=0;t<idx.length;t+=3)if(idx[t]!==idx[t+1]&&idx[t+1]!==idx[t+2]&&idx[t]!==idx[t+2])tri.push(idx[t],idx[t+1],idx[t+2]);
      let indices=new Uint32Array(tri);
      if(indices.length/3>budget)[indices]=MeshoptSimplifier.simplify(indices,new Float32Array(vp),3,budget*3,Number(process.env.WERR??.015),[]);
      const n=indices.length/3,fn=new Float32Array(n*3),at=new Map();
      const P=i=>new THREE.Vector3(vp[i*3],vp[i*3+1],vp[i*3+2]);
      for(let t=0;t<n;t++){
        const [a,b,c]=[indices[t*3],indices[t*3+1],indices[t*3+2]],nn=P(b).sub(P(a)).cross(P(c).sub(P(a)));
        fn.set([nn.x,nn.y,nn.z],t*3);
        for(const i of [a,b,c]){let l=at.get(i);if(!l)at.set(i,l=[]);l.push(t)}
      }
      const pos=[],nrm=[],col=[];
      for(let t=0;t<n;t++){
        const f=new THREE.Vector3(fn[t*3],fn[t*3+1],fn[t*3+2]).normalize();
        for(let k=0;k<3;k++){
          const i=indices[t*3+k],sum=new THREE.Vector3();
          for(const o of at.get(i)){const g=new THREE.Vector3(fn[o*3],fn[o*3+1],fn[o*3+2]);if(g.clone().normalize().dot(f)>.7)sum.add(g)}
          sum.normalize();
          pos.push(vp[i*3],vp[i*3+1],vp[i*3+2]);nrm.push(sum.x,sum.y,sum.z);
          col.push(Math.max(.012,vc[i*3]/vcount[i]),Math.max(.012,vc[i*3+1]/vcount[i]),Math.max(.012,vc[i*3+2]/vcount[i]),1);
        }
      }
      console.log(`  wheel ${d.pos.length/9} -> ${n} triangles`);
      return doc.createPrimitive().setMaterial(mats.wheelFull)
        .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer))
        .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(nrm)).setBuffer(buffer))
        .setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(new Float32Array(col)).setBuffer(buffer))
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(Array.from({length:n*3},(_,i)=>i))).setBuffer(buffer));
    };
    const addMesh=(name,prims,parent,translate)=>{
      const list=prims.filter(Boolean);if(!list.length)return null;
      const mesh=doc.createMesh(name);for(const p of list)mesh.addPrimitive(p);
      const node=doc.createNode(name).setMesh(mesh);if(translate)node.setTranslation(translate);
      parent.addChild(node);return node;
    };
    const bodyPrims=[];
    // Split what is left by what the atlas shows at each face.
    var bodyParts={};
    {
      const r=bodyReduced[kind],tri=r.pos.length/9;
      for(let t=0;t<tri;t++){
        const u=(r.uv[t*6]+r.uv[t*6+2]+r.uv[t*6+4])/3,v=(r.uv[t*6+1]+r.uv[t*6+3]+r.uv[t*6+5])/3,cz=(r.pos[t*9+2]+r.pos[t*9+5]+r.pos[t*9+8])/3;
        let cls=classifyFace(r.uv,t*6,variant==='full'?.5:.3);
        // Tail lamps are at the back (+z: the car faces -z); a red patch on the front is a badge, not a lamp.
        if(cls==='red'&&cz<0)cls='parts';
        if((cls==='parts'||(cls==='paint'&&LAMP?.[5]))&&LAMP){
          const ax=Math.abs(r.pos[t*9]+r.pos[t*9+3]+r.pos[t*9+6])/3,cy=(r.pos[t*9+1]+r.pos[t*9+4]+r.pos[t*9+7])/3,nz=(r.nrm[t*9+2]+r.nrm[t*9+5]+r.nrm[t*9+8])/3;
          const ex=(ax-(LAMP[0]+LAMP[1])/2)/((LAMP[1]-LAMP[0])/2),ey=(cy-(LAMP[2]+LAMP[3])/2)/((LAMP[3]-LAMP[2])/2);
          if(cz<-size.z/2+.65&&nz<.35&&Math.abs(ex)<=1&&Math.abs(ey)<=1&&(!LAMP[4]||ex*ex+ey*ey<=1))cls='light';
        }
        const o=bodyParts[cls]??={pos:[],nrm:[],uv:[]};
        o.pos.push(...r.pos.slice(t*9,t*9+9));o.nrm.push(...r.nrm.slice(t*9,t*9+9));o.uv.push(...r.uv.slice(t*6,t*6+6));
      }
    }
    for(const [cls,d] of Object.entries(bodyParts))bodyPrims.push(await prim(d,mats[cls],Infinity,{bakeColours:cls!=='paint'&&cls!=='light'}));
    addMesh('Body',bodyPrims,car);
    if(vi!==1)addMesh('Interior',await Promise.all(interior.map(d=>prim(d,mats.interior,BUDGET.interior[vi]))),car);
    addMesh('Glass',await Promise.all(glass.map(d=>prim(d,mats.glass,BUDGET.glass[vi],{bakeColours:false}))),car);

    // Wheels: each its own node at its centre, spinning about its axle (x) in the full model.
    const spin=doc.createAnimation('WheelSpin');
    const times=doc.createAccessor().setType('SCALAR').setArray(new Float32Array([0,.25,.5,.75,1])).setBuffer(buffer);
    const steps=[0,-1,-2,-3,-4].map(k=>{const a=k*Math.PI/2/2;return [Math.sin(a),0,0,Math.cos(a)]});
    let radius=0;
    for(const w of wheels){
      const c=w.c;
      radius=Math.max(radius,w.r);
      let wp;
      if(variant==='full'){
        const d=dropSmall(Object.values(split(w.g,()=>'x'))[0],.05);
        wp=wheelPrim(d,BUDGET.wheel[vi]);
      }else{
        // Parked: a tyre (dark) with a lighter hub on its outer face, as plain faces (the axle is x).
        const sz=w.size,R=sz.y/2,hw=sz.x/2,out=Math.sign(c.x)||1,N=16,pos=[],col=[];
        const tri=(a,b,cc,rgb)=>{pos.push(...a,...b,...cc);for(let k=0;k<3;k++)col.push(...rgb,1)};
        const ring=(x,r,i)=>[x,Math.cos(i/N*Math.PI*2)*r,Math.sin(i/N*Math.PI*2)*r];
        for(let i=0;i<N;i++){
          const a0=ring(-hw,R,i),a1=ring(-hw,R,i+1),b0=ring(hw,R,i),b1=ring(hw,R,i+1),tyre=[.012,.012,.013];
          tri(a0,a1,b0,tyre);tri(a1,b1,b0,tyre);
          const h0=ring(out*hw*1.02,R*.62,i),h1=ring(out*hw*1.02,R*.62,i+1),hc=[out*hw*1.02,0,0],hub=[.3,.31,.33];
          out>0?tri(hc,h0,h1,hub):tri(hc,h1,h0,hub);
          const s0=ring(out*hw*.99,R,i),s1=ring(out*hw*.99,R,i+1),sw=[.03,.03,.032];
          out>0?tri(hc,s0,s1,sw):tri(hc,s1,s0,sw);
        }
        wp=doc.createPrimitive().setMaterial(mats.wheel)
          .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer))
          .setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(new Float32Array(col)).setBuffer(buffer))
          .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(Array.from({length:pos.length/3},(_,i)=>i))).setBuffer(buffer));
      }
      const node=addMesh(`Wheel ${w.kind.slice(-2)}`,[wp],car,[c.x,c.y,c.z]);
      if(variant==='full'&&node){
        const out=doc.createAccessor().setType('VEC4').setArray(new Float32Array(steps.flat())).setBuffer(buffer);
        const sampler=doc.createAnimationSampler().setInput(times).setOutput(out).setInterpolation('LINEAR');
        spin.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath('rotation').setSampler(sampler));
      }
    }
    if(variant==='parked')spin.dispose();
    if(variant==='full'){doc.createExtension(EXTTextureWebP).setRequired(true)}
    // (Meshes are not shared between nodes: the app's parked-car bake draws each mesh once, so a shared wheel went missing.)
    await doc.transform(weld(),dedup({propertyTypes:[PropertyType.ACCESSOR,PropertyType.MATERIAL,PropertyType.TEXTURE]}),prune());
    const file=path.join(outDir,`traffic-${key}${kind==='full'?'':'-'+kind}.glb`);
    await doc.transform(meshopt({encoder:MeshoptEncoder,level:'medium'}));// (decoded by the app: src/assets/models.ts)
    await io.write(file,doc);
    manifest[key]??={};
    manifest[key][kind]={bytes:fs.statSync(file).size,tris:doc.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((t,p)=>t+(p.getIndices()?.getCount()??0)/3,0),0)};
    manifest[key].length=+size.z.toFixed(2);manifest[key].width=+size.x.toFixed(2);manifest[key].height=+size.y.toFixed(2);manifest[key].wheelLoop=+(2*Math.PI*radius).toFixed(3);
  }
  const classes=Object.fromEntries(Object.entries(bodyParts).map(([k,v])=>[k,v.pos.length/9]));
  console.log(key,JSON.stringify(manifest[key]),'faces',JSON.stringify(classes));
}
fs.writeFileSync(path.join(outDir,'manifest.json'),JSON.stringify(manifest,null,1));
