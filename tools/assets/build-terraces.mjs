// Low poly terraced houses pack (FBX + PNG) -> the app's houses: a GLB per house shape, holding the house ("house")
// and its mirror image ("house-m"), and a WebP picture per finish (a, b, c).
//
//   node build-terraces.mjs "<pack dir with Models/ and Textures/>" <out dir>
//
// Licensed, not redistributable. Needs three 0.170, @gltf-transform/core, /extensions, /functions, meshoptimizer, sharp.
// Output is in metres, standing on y=0, centred across its width, front wall face towards +Z.
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
import fs from 'node:fs';import path from 'node:path';
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {Document,NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import {weld} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
const [,,src,out]=process.argv;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
fs.mkdirSync(out,{recursive:true});
const SIZE=Number(process.env.TEX??1024);
/** ONLY=terrace-1a,terrace-5b builds just those; SUFFIX=-lite names the phone copies (TEX=512). */
const ONLY=process.env.ONLY?.split(',');
function soup(file){
  const b=fs.readFileSync(file);const o=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  o.updateMatrixWorld(true);const pos=[],nrm=[],uv=[];
  o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);
    const flip=m.matrixWorld.determinant()<0;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
    for(let t=0;t<P.count;t+=3)for(const k of flip?[0,2,1]:[0,1,2]){const i=t+k;pos.push(P.getX(i)*.01,P.getY(i)*.01,P.getZ(i)*.01);nrm.push(N.getX(i),N.getY(i),N.getZ(i));uv.push(U.getX(i),1-U.getY(i))}});
  return {pos,nrm,uv};
}
function settle(d){
  let x0=1e9,x1=-1e9,y0=1e9,z1=-1e9,z0=1e9,y1=-1e9;for(let i=0;i<d.pos.length;i+=3){x0=Math.min(x0,d.pos[i]);x1=Math.max(x1,d.pos[i]);y0=Math.min(y0,d.pos[i+1]);y1=Math.max(y1,d.pos[i+1]);z0=Math.min(z0,d.pos[i+2]);z1=Math.max(z1,d.pos[i+2])}
  const cx=(x0+x1)/2;for(let i=0;i<d.pos.length;i+=3){d.pos[i]-=cx;d.pos[i+1]-=y0}
  return {width:x1-x0,height:y1-y0,z0,z1};
}
/** The white house's window surrounds are painted a glaring green in the pack, and look torn against the wall: pale stone. */
async function stoneTrim(file){
  const {data,info}=await sharp(fs.readFileSync(file)).raw().toBuffer({resolveWithObject:true});
  const {width:w,height:h,channels:c}=info,strip=[];
  for(let y=Math.round(h*.452);y<h*.531;y++)for(let x=0;x<w*.69;x++){const i=(y*w+x)*c,l=Math.max(data[i],data[i+1],data[i+2]);if(l>12)strip.push([i,(data[i]+data[i+1]+data[i+2])/3])}
  const low=Math.min(...strip.map(p=>p[1]).slice(0,5000)),high=Math.max(...strip.map(p=>p[1]).slice(0,5000))||1;
  for(const [i,l] of strip){const k=Math.max(0,Math.min(1,(l-low)/(high-low||1)));data[i]=176+k*34;data[i+1]=172+k*33;data[i+2]=160+k*32}
  await sharp(data,{raw:info}).webp({quality:88}).toFile(file);
}
const manifest={};
// One GLB per house shape (the house and its mirror image, no picture: the finishes share it), and one picture per
// finish. The app loads the picture itself, as plain colours.
const shapes=new Set();
for(const f of fs.readdirSync(path.join(src,'Models')).sort()){
  const m=/^((?:corner)?terraced?\d)([abc])\.FBX$/.exec(f);if(!m)continue;
  const shape=m[1].replace('terraced','terrace-').replace('cornerterrace','corner-'),key=shape+m[2];
  if(ONLY&&!ONLY.includes(key))continue;
  await sharp(path.join(src,'Textures',m[1]+m[2]+'_d.png')).resize(SIZE,SIZE).removeAlpha().webp({quality:82}).toFile(path.join(out,`${key}${process.env.SUFFIX??''}.webp`));
  if(key==='terrace-6a')await stoneTrim(path.join(out,`${key}${process.env.SUFFIX??''}.webp`));
  if(shapes.has(shape)||process.env.SUFFIX)continue;
  shapes.add(shape);
  const a=soup(path.join(src,'Models',f)),bm=soup(path.join(src,'Models',f.replace('.FBX','m.FBX')));
  const dims=settle(a);settle(bm);
  const doc=new Document();const buf=doc.createBuffer();
  const mat=doc.createMaterial('House').setRoughnessFactor(.9).setMetallicFactor(0);
  const scene=doc.createScene();
  for(const [name,d] of [['house',a],['house-m',bm]]){
    const prim=doc.createPrimitive().setMaterial(mat)
      .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(d.pos)).setBuffer(buf))
      .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(d.nrm)).setBuffer(buf))
      .setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setArray(new Float32Array(d.uv)).setBuffer(buf));
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  }
  // (Plain numbers, not compressed: the app reads the points as they are to draw a street's houses as one mesh,
  // and a house is only a few hundred triangles.)
  await doc.transform(weld());
  await io.write(path.join(out,`${shape}.glb`),doc);
  manifest[shape]={width:+dims.width.toFixed(2),height:+dims.height.toFixed(2),front:+dims.z1.toFixed(2),back:+dims.z0.toFixed(2),triangles:a.pos.length/9};
}
if(!process.env.SUFFIX)fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,1));console.log(JSON.stringify(manifest));
