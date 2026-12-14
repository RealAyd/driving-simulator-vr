// London Street Starter (Assets for three.js) -> the app's street kit: one GLB per model, a single mesh coloured per
// point (each material's colour times the average of its small tiling picture), so a whole section of street draws as
// one mesh with one plain material.
//
//   node build-london-starter.mjs "<.../london-street-starter>" <out dir>
//
// Licensed (LICENCE.txt in the pack): may ship inside a finished app; the model files may not be redistributed.
// Needs @gltf-transform/core, /extensions and sharp. Reads the pack's "-uncompressed" copies: medium detail for
// "<id>.glb", low detail for "<id>-lite.glb" (a phone's).
// The full copies keep the pack's tiling pictures (brick, stone, slate, 96 px) on the surfaces that have them, as
// separate meshes ("kit:<tile>") with the pictures beside the models (tile-<name>.png); a phone's are coloured only.
// Output: metres, standing on y=0, centred across its width. A building's front wall is at z=0, facing +Z, and what
// stands on the ground in front of it (railings, a front yard, a cafe table) is left out: the app places those itself,
// where there is room. A prop is centred on its footprint.
import fs from 'node:fs';import path from 'node:path';
import {Document,NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import sharp from 'sharp';
const [,,src,out]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
fs.mkdirSync(out,{recursive:true});
const toLinear=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
const average=new Map();
async function textureColour(t){
  if(!t)return [1,1,1];
  if(!average.has(t)){const {data,info}=await sharp(Buffer.from(t.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const s=[0,0,0];for(let i=0;i<data.length;i+=3)for(let k=0;k<3;k++)s[k]+=toLinear(data[i+k]/255);
    average.set(t,s.map(v=>v/(info.width*info.height)))}
  return average.get(t);
}
/** Glass is drawn solid and dark (see-through glass would show a model's empty inside). */
const GLASS=[.03,.045,.06];
/** The tiling pictures met (name -> PNG bytes): written beside the models as tile-<name>.png. */
const tiles=new Map();
async function soup(file){
  const doc=await io.read(file);const tris=[];
  for(const node of doc.getRoot().listNodes()){
    const mesh=node.getMesh();if(!mesh)continue;const M=node.getWorldMatrix();
    const P=(v)=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12],M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]];
    const flip=(M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]))<0;
    for(const prim of mesh.listPrimitives()){
      const mat=prim.getMaterial(),name=mat?.getName()??'';
      const base=mat?.getBaseColorFactor()??[1,1,1,1],tex=await textureColour(mat?.getBaseColorTexture());
      const glass=/glass|pane/.test(name)||(mat&&(mat.getAlphaMode()!=='OPAQUE'||base[3]<1));
      const colour=glass?GLASS:[base[0]*tex[0],base[1]*tex[1],base[2]*tex[2]];
      // A surface with a tiling picture (brick, stone, slate): the picture is kept (its colour factor in the points).
      const picture=glass?null:mat?.getBaseColorTexture()??null,uvs=prim.getAttribute('TEXCOORD_0');
      const tile=picture&&uvs?picture.getName().replace(/-map$/,''):null;
      if(tile&&!tiles.has(tile))tiles.set(tile,picture.getImage());
      const pos=prim.getAttribute('POSITION'),idx=prim.getIndices(),n=idx?idx.getCount():pos.getCount();
      for(let t=0;t<n;t+=3){
        const at=[0,1,2].map(k=>idx?idx.getScalar(t+k):t+k);
        const v=at.map(i=>P(pos.getElement(i,[]))),uv=tile?at.map(i=>uvs.getElement(i,[])):null;
        if(flip){[v[1],v[2]]=[v[2],v[1]];if(uv)[uv[1],uv[2]]=[uv[2],uv[1]]}
        tris.push({v,colour,name,tile,uv,factor:[base[0],base[1],base[2]]});
      }
    }
  }
  return tris;
}
const normal=t=>{const [a,b,c]=t.v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);return {n:l?n.map(x=>x/l):[0,1,0],area:l/2}};
function settle(tris,building){
  let wall=0;
  if(building){
    // The front wall: where most of the brick that faces forward stands.
    const bins=new Map();
    for(const t of tris){const {n,area}=normal(t);if(n[2]<.9||!/stock/.test(t.name))continue;const z=Math.round(t.v[0][2]*20)/20;bins.set(z,(bins.get(z)??0)+area)}
    // (The walls have an inside face too: the rear wall's faces forward and is as large. The front one is furthest forward.)
    const most=Math.max(...bins.values());
    wall=Math.max(...[...bins].filter(([,area])=>area>=most*.4).map(([z])=>z));
    tris=tris.filter(t=>{const z=(t.v[0][2]+t.v[1][2]+t.v[2][2])/3,y=Math.min(t.v[0][1],t.v[1][1],t.v[2][1]);return !(y<2&&(z>wall+.9||(z>wall+.1&&/soil|paving/.test(t.name))))});
  }
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const t of tris)for(const p of t.v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  const shift=[-(lo[0]+hi[0])/2,-lo[1],building?-wall:-(lo[2]+hi[2])/2];
  for(const t of tris)for(const p of t.v)for(let k=0;k<3;k++)p[k]+=shift[k];
  return {tris,dims:{width:+(hi[0]-lo[0]).toFixed(2),height:+(hi[1]-lo[1]).toFixed(2),front:+(hi[2]+shift[2]).toFixed(2),back:+(lo[2]+shift[2]).toFixed(2)}};
}
/** `textured`: surfaces with a tiling picture go in their own mesh ("kit:<tile>", with texture coordinates); the rest,
 * and everything in a phone's copy, in "kit", coloured per point. */
async function write(file,tris,textured){
  const groups=new Map();
  for(const t of tris){
    const key=textured&&t.tile?t.tile:'';
    const g=groups.get(key)??groups.set(key,{pos:[],nrm:[],col:[],uv:[]}).get(key);
    const {n}=normal(t);
    t.v.forEach((p,i)=>{g.pos.push(...p);g.nrm.push(...n);g.col.push(...(key?t.factor:t.colour),1);if(key)g.uv.push(...t.uv[i])});
  }
  const doc=new Document(),buf=doc.createBuffer(),scene=doc.createScene(),material=doc.createMaterial('Kit').setRoughnessFactor(.9).setMetallicFactor(0);
  for(const [key,g] of groups){
    const prim=doc.createPrimitive().setMaterial(material)
      .setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.pos)).setBuffer(buf))
      .setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.nrm)).setBuffer(buf))
      .setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(new Float32Array(g.col)).setBuffer(buf));
    if(key)prim.setAttribute('TEXCOORD_0',doc.createAccessor().setType('VEC2').setArray(new Float32Array(g.uv)).setBuffer(buf));
    const name=key?`kit:${key}`:'kit';
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  }
  await io.write(file,doc);
  return [...groups.keys()].filter(Boolean);
}
const NAMES={'london-residential-benchmark':'victorian-house','london-shopfronts-restaurant':'restaurant','london-pubs-corner':'corner-pub',
  'parks-bench-metal':'bench','london-shopfronts-planter-box':'planter','london-shopfronts-a-board':'a-board','london-shopfronts-cafe-table':'cafe-table',
  'london-shopfronts-cafe-chair':'cafe-chair','london-ironwork-market-stall':'market-stall','playgrounds-swing-frame':'swing','playgrounds-seesaw':'seesaw',
  'construction-site-office-cabin':'site-cabin','construction-site-work-light':'work-light','london-residential-gate-spear':'gate','london-residential-railing-spear-short':'railing'};
const manifest={};
for(const kind of ['buildings','props'])for(const id of fs.readdirSync(path.join(src,`${kind}-uncompressed`)).sort()){
  const name=NAMES[id];if(!name)continue;
  for(const [lod,suffix] of [['medium',''],['low','-lite']]){
    const {tris,dims}=settle(await soup(path.join(src,`${kind}-uncompressed`,id,`${lod}-${id}.glb`)),kind==='buildings');
    const used=await write(path.join(out,`${name}${suffix}.glb`),tris,lod==='medium');
    manifest[name+suffix]={...dims,tiles:used,triangles:tris.length,bytes:fs.statSync(path.join(out,`${name}${suffix}.glb`)).size};
  }
}
for(const [name,png] of tiles)fs.writeFileSync(path.join(out,`tile-${name}.png`),png);
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,1));
for(const [k,v] of Object.entries(manifest))console.log(k,JSON.stringify(v));
