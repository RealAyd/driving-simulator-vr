// More Microsoft Rocketbox people (MIT licence), straight from the library, and the cyclists' riding pose.
//   node rocketbox-more.mjs <raw> <textures> <repo> [only files whose name has this]
// <raw>: each avatar's FBX turned into a GLB (FBX2glTF --binary, from the avatar's Export folder); <textures>: its
// colour maps as body.jpg, head.jpg and opacity.png in a folder of its name (the library's are TGA).
// Needs @gltf-transform/core, /extensions, /functions 4.5.1 and meshoptimizer 0.22.0 and sharp (scratch install; run from there).
// Each comes out as the first ones did (rocketbox-people.mjs): bones by plain name, clips Walk and Idle (taken from
// rb-man-1 and rb-woman-1). Riders get a Ride clip too, one turn of the cranks, fitted to the bicycle (cyclist.mjs):
// the model's own frame (facing +z, metres, the ground at y = 0) is then the bicycle's.
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,weld,quantize,prune,dedup,meshopt,compactPrimitive} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';

const [,,RAW,TEX,REPO,ONLY]=process.argv,OUT=join(REPO,'public/assets/models/people');
/** Library name, file, whose clips, and whether they ride. */
export const LOOKS=[
  ['Male_Adult_04','rb-man-4','m',false],['Male_Adult_15','rb-man-5','m',false],['Male_Adult_18','rb-man-6','m',false],
  ['Male_Adult_10','rb-rider-1','m',true],['Male_Adult_17','rb-rider-2','m',true],['Female_Adult_01','rb-rider-3','f',true],
  ['Female_Adult_06','rb-woman-4','f',false],['Female_Adult_10','rb-woman-5','f',false],['Female_Adult_15','rb-woman-6','f',false],
  ['Business_Female_01','rb-woman-7','f',false],
  ['Female_Child_01','rb-girl-1','f',false],['Female_Child_02','rb-girl-2','f',false],['Male_Child_01','rb-boy-1','m',false],['Male_Child_02','rb-boy-2','m',false]
];

// ---- Vectors and quaternions [x,y,z,w] ----
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const inv=q=>[-q[0],-q[1],-q[2],q[3]],turn=(q,v)=>qmul(qmul(q,[...v,0]),inv(q)).slice(0,3);
const about=(axis,a)=>[...mul(axis,Math.sin(a/2)),Math.cos(a/2)],X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const between=(a,b)=>{const c=cross(a,b),q=[...c,1+dot(a,b)];return mul(q,1/len(q))};

/** Where the bicycle is touched (cyclist.mjs prints these): saddle top, grips, the cranks' axle and length, pedals. */
const BIKE={saddle:[0,.959,-.325],grip:[.2375,1.063,.3155],axle:[0,.315,-.1075],crank:.189,pedalX:.1275,pedalTop:.012};
const KEYS=24;

/** The Ride clip: hands on the grips, feet on the pedals as the cranks turn, leaning forward, looking ahead. */
function ride(doc,nodes){
  const by=n=>nodes.get(n),parent=n=>n.getParentNode?.()??null;
  const rest=new Map([...nodes.values()].map(n=>[n,{t:n.getTranslation(),r:n.getRotation()}]));
  const pose=new Map();
  const world=n=>{
    if(!n)return {p:[0,0,0],q:[0,0,0,1]};
    const P=world(parent(n)),l=pose.get(n)??rest.get(n)??{t:n.getTranslation(),r:n.getRotation()};
    return {p:add(P.p,turn(P.q,l.t)),q:qmul(P.q,l.r)};
  };
  const names=['Bip01','Spine1','Spine2','Neck','Head','L UpperArm','L Forearm','L Hand','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot'];
  const bind=new Map(names.map(n=>[n,world(by(n))]));
  const fingers=[...nodes.keys()].filter(n=>/Finger/.test(n));
  const others=[...new Set(doc.getRoot().listAnimations().flatMap(a=>a.listChannels().map(c=>c.getTargetNode())))].filter(n=>!names.includes(n.getName()));
  const setWorld=(name,q)=>{const n=by(name);pose.set(n,{t:(pose.get(n)??rest.get(n)).t,r:qmul(inv(world(parent(n)).q),q)})};
  const lean=(name,deg)=>setWorld(name,qmul(about(X,deg*Math.PI/180),bind.get(name).q));
  const point=(name,to)=>{// the bone's own x axis is its length
    const b=bind.get(name).q;setWorld(name,qmul(between(turn(b,X),unit(to)),b));
  };
  /** Two bones from where the first is to `target`, the joint between them towards `pole`. */
  const reach=(a,b,end,target,pole)=>{
    const s=world(by(a)).p,L1=len(rest.get(by(b)).t),L2=len(rest.get(by(end)).t),v=sub(target,s),d=Math.min(len(v),(L1+L2)*.998),u=unit(v);
    const along=(L1*L1-L2*L2+d*d)/(2*d),off=Math.sqrt(Math.max(0,L1*L1-along*along)),side=unit(sub(pole,mul(u,dot(pole,u))));
    const joint=add(mul(u,along),mul(side,off));
    point(a,joint);point(b,sub(mul(u,d),joint));
    return len(v)/(L1+L2);
  };
  const ankle=bind.get('L Foot').p,toe=world(by('L Toe0')).p;
  const legs=len(rest.get(by('L Calf')).t)+len(rest.get(by('L Foot')).t);
  const hipsMid=()=>mul(add(world(by('L Thigh')).p,world(by('R Thigh')).p),.5);
  // Hips just above the saddle; lower and further forward for shorter legs, so the feet still reach the pedals.
  const low=add(BIKE.axle,[0,-BIKE.crank+.12,-.1]);
  let hip=[0,BIKE.saddle[1]+.075,BIKE.saddle[2]+.0];
  while(len(sub(hip,low))>legs*.985)hip=add(hip,[0,-.004,.002]);
  const tracks=new Map(),times=[];let leg=0,arm=0,more=0;
  // (Shorter arms: leaning further until the grips are in easy reach, elbows a little bent.)
  for(let k=0;k<=KEYS;k++){
    if(k===0){tracks.clear();times.length=0;leg=arm=0}
    times.push(k/KEYS);pose.clear();
    // (Every bone the walking clips move is set, so none is left where they put it.)
    for(const n of others)pose.set(n,rest.get(n));
    const a=k/KEYS*Math.PI*2;
    const root=by('Bip01');
    lean('Bip01',14+more*.4);
    pose.set(root,{t:add(rest.get(root).t,sub(hip,hipsMid())),r:pose.get(root).r});
    lean('Spine1',22+more*.8);lean('Spine2',30+more);lean('Neck',26+more*.6);lean('Head',6);
    for(const [side,s,phase] of [['L',1,0],['R',-1,Math.PI]]){
      const t=a+phase,pitch=(16-14*Math.cos(t+.4))*Math.PI/180;// toes down most at the bottom and coming up behind
      const pedal=add(BIKE.axle,[s*BIKE.pedalX,BIKE.crank*Math.cos(t)+BIKE.pedalTop,BIKE.crank*Math.sin(t)]);
      const foot=about(X,pitch);
      const target=add(pedal,turn(foot,[0,ankle[1],ankle[2]-toe[2]+.01]));
      target[0]=s*(BIKE.pedalX-.022);
      leg=Math.max(leg,reach(`${side} Thigh`,`${side} Calf`,`${side} Foot`,target,[s*.16,.15,1]));
      setWorld(`${side} Foot`,qmul(foot,bind.get(`${side} Foot`).q));
      const wrist=add([s*BIKE.grip[0],BIKE.grip[1],BIKE.grip[2]],[-s*.008,.045,-.078]);
      arm=Math.max(arm,reach(`${side} UpperArm`,`${side} Forearm`,`${side} Hand`,wrist,[s*.75,-.6,-.2]));
      // The hand: from arms-out to pointing ahead, palm down, over the grip.
      const h=bind.get(`${side} Hand`).q,out=turn(h,X),flat=about(Z,-Math.atan2(out[1],out[0]*s)*s);
      setWorld(`${side} Hand`,qmul(about(X,16*Math.PI/180),qmul(about(Y,-s*82*Math.PI/180),qmul(flat,h))));
    }
    for(const n of fingers){const thumb=/Finger0/.test(n),r=rest.get(by(n));pose.set(by(n),{t:r.t,r:qmul(r.r,about(Z,(thumb?12:55)*Math.PI/180))})}
    for(const [n,l] of pose){if(!tracks.has(n))tracks.set(n,{r:[],t:n===root?[]:null});const T=tracks.get(n);
      const q=l.r,prev=T.r.at(-1);T.r.push(prev&&dot(prev,q)<0?mul(q,-1):q);T.t?.push(l.t)}
    if(k===0&&arm>.93&&more<30){more+=2;k=-1}
  }
  const buffer=doc.getRoot().listBuffers()[0],anim=doc.createAnimation('Ride');
  const acc=(type,rows)=>doc.createAccessor().setType(type).setArray(new Float32Array(rows.flat())).setBuffer(buffer);
  const time=acc('SCALAR',times.map(t=>[t])),still=acc('SCALAR',[[0],[1]]);
  for(const [n,T] of tracks)for(const [path,rows,type] of [['rotation',T.r,'VEC4'],['translation',T.t,'VEC3']]){
    if(!rows)continue;
    const fixed=rows.every(r=>r.every((v,i)=>Math.abs(v-rows[0][i])<1e-5));
    const s=doc.createAnimationSampler().setInput(fixed?still:time).setOutput(acc(type,fixed?[rows[0],rows[0]]:rows)).setInterpolation('LINEAR');
    anim.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(path).setSampler(s));
  }
  return {hip:hip.map(v=>+v.toFixed(3)),leg:+leg.toFixed(3),arm:+arm.toFixed(3),more};
}

/** A rider's jacket or shirt as a part of its own, its cloth in plain light greys (material Jacket): the app gives it the
 * road user's colour, which is how a cyclist is told apart in the mirrors. The pieces of the body's texture that follow
 * the back and arms, and are not bare skin, are the garment. */
async function jacket(doc,body){
  const node=doc.getRoot().listNodes().find(n=>n.getMesh()&&n.getSkin()),names=node.getSkin().listJoints().map(j=>j.getName());
  const prim=node.getMesh().listPrimitives().find(p=>/body/.test(p.getMaterial().getName()));
  const I=prim.getIndices().getArray(),J=prim.getAttribute('JOINTS_0'),W=prim.getAttribute('WEIGHTS_0'),U=prim.getAttribute('TEXCOORD_0'),N=U.getCount();
  const up=Array.from({length:N},(_,i)=>i),piece=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};
  for(let i=0;i<I.length;i+=3){up[piece(I[i+1])]=piece(I[i]);up[piece(I[i+2])]=piece(I[i])}
  const image=sharp(body),{width:w,height:h}=await image.metadata(),rgb=await image.clone().removeAlpha().raw().toBuffer();
  const pieces=new Map();
  for(let i=0;i<N;i++){
    const e=pieces.get(piece(i))??{n:0,torso:0,c:[0,0,0]};pieces.set(piece(i),e);
    const j=J.getElement(i,[]),k=W.getElement(i,[]),top=names[j[k.indexOf(Math.max(...k))]],[u,v]=U.getElement(i,[]);
    const at=3*(Math.min(h-1,Math.max(0,Math.floor(v*h)))*w+Math.min(w-1,Math.max(0,Math.floor(u*w))));
    e.n++;if(/^(Pelvis|Spine|Neck|[LR] (Clavicle|UpperArm|Forearm))/.test(top))e.torso++;
    for(let c=0;c<3;c++)e.c[c]+=rgb[at+c];
  }
  const skin=c=>c[0]>c[1]*1.12&&c[1]>c[2]*1.1&&c[0]>110;
  const garment=new Set([...pieces].filter(([,e])=>e.torso>e.n*.5&&!skin(e.c.map(v=>v/e.n))).map(([k])=>k));
  const its=[],rest=[];
  for(let i=0;i<I.length;i+=3)(garment.has(piece(I[i]))?its:rest).push(I[i],I[i+1],I[i+2]);
  // Its folds and seams only, evened out: whatever the garment's own colours, it takes the road user's.
  const grey=await image.clone().greyscale().raw().toBuffer(),wide=await image.clone().greyscale().blur(w/60).raw().toBuffer(),ch=grey.length/(w*h);
  const even=Buffer.alloc(w*h);
  for(let i=0;i<w*h;i++)even[i]=Math.max(90,Math.min(255,218*(grey[i*ch]+40)/(wide[i*ch]+40)));
  const cloth=await sharp(even,{raw:{width:w,height:h,channels:1}}).resize(256,256).jpeg({quality:78}).toBuffer();
  const own=prim.clone();
  own.setIndices(prim.getIndices().clone().setArray(new Uint32Array(its)));
  own.setMaterial(doc.createMaterial('Jacket').setMetallicFactor(0).setRoughnessFactor(.82).setBaseColorTexture(doc.createTexture('jacket').setMimeType('image/jpeg').setImage(new Uint8Array(cloth))));
  prim.setIndices(prim.getIndices().clone().setArray(new Uint32Array(rest)));
  node.getMesh().addPrimitive(own);
  compactPrimitive(prim);compactPrimitive(own);
  return its.length/3;
}

/** Where the helmet goes (cyclist-helmet.glb): a node on the head, fitted to its size above the eyes (vertices that
 * follow the Head bone) from the front, so hair tied behind does not push it. */
function helmetSeat(doc,nodes){
  const mesh=doc.getRoot().listNodes().find(n=>n.getMesh()&&n.getSkin()),skin=mesh.getSkin(),joints=skin.listJoints(),head=joints.indexOf(nodes.get('Head'));
  const inverse=skin.getInverseBindMatrices(),m=inverse.getElement(head,[]);
  const world=n=>{const p=n.getParentNode?.(),l={t:n.getTranslation(),r:n.getRotation()};if(!p)return {p:l.t,q:l.r};const P=world(p);return {p:add(P.p,turn(P.q,l.t)),q:qmul(P.q,l.r)}};
  const H=world(nodes.get('Head')),lo=[9,9,9],hi=[-9,-9,-9],eye=world(nodes.get('LEye')).p[1];
  for(const prim of mesh.getMesh().listPrimitives()){
    const P=prim.getAttribute('POSITION'),J=prim.getAttribute('JOINTS_0'),W=prim.getAttribute('WEIGHTS_0'),p=[],j=[],w=[];
    for(let i=0;i<P.getCount();i++){
      P.getElement(i,p);J.getElement(i,j);W.getElement(i,w);
      if(j.reduce((n,v,k)=>n+(v===head?w[k]:0),0)<.5)continue;
      const l=[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]),q=add(H.p,turn(H.q,l));
      if(q[1]<eye+.035)continue;
      for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}
    }
  }
  // The helmet's own frame: metres, facing +z, its inside's top at the origin, 0.19 wide and 0.225 long inside.
  const scale=Math.min(1.12,Math.max((hi[0]-lo[0]+.006)/.19,(hi[2]-lo[2]+.006)/.225,.98));
  const at=[(lo[0]+hi[0])/2,hi[1]+.004,hi[2]+.004-.1125*scale];
  const seat=doc.createNode('HelmetSeat').setTranslation(turn(inv(H.q),sub(at,H.p))).setRotation(inv(H.q)).setScale([scale,scale,scale]);
  nodes.get('Head').addChild(seat);
  return {width:+(hi[0]-lo[0]).toFixed(3),length:+(hi[2]-lo[2]).toFixed(3),top:+hi[1].toFixed(3),scale:+scale.toFixed(3)};
}

/** The GLB without its images (the library's textures are not read by FBX2glTF), and its bones by plain name. */
function bare(file){
  const b=readFileSync(file),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString()),bin=b.subarray(28+n,28+n+b.readUInt32LE(20+n));
  delete j.images;delete j.textures;delete j.samplers;
  j.materials=j.materials.map(m=>({name:m.name}));
  for(const x of j.nodes)x.name=x.name.replace(/^Bip0\d /,'').replace(/^Bip02$/,'Bip01');
  delete j.buffers[0].uri;
  return {json:j,resources:{'@glb.bin':new Uint8Array(bin)}};
}

await MeshoptSimplifier.ready;await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const clips={m:await io.read(join(OUT,'rb-man-1.glb')),f:await io.read(join(OUT,'rb-woman-1.glb'))};
for(const [source,file,build,rider] of LOOKS.filter(l=>!ONLY||l[1].includes(ONLY))){
  const doc=await io.readJSON(bare(join(RAW,`${source}.glb`))),root=doc.getRoot();
  const nodes=new Map(root.listNodes().filter(n=>!n.getMesh()).map(n=>[n.getName(),n]));
  for(const m of root.listMaterials()){
    const part=/opacity/.test(m.getName())?'opacity':/head/.test(m.getName())?'head':'body',ext=part==='opacity'?'png':'jpg',at=join(TEX,source,`${part}.${ext}`);
    m.setMetallicFactor(0).setRoughnessFactor(.82);
    if(existsSync(at))m.setBaseColorTexture(doc.createTexture(`${source}-${part}`).setMimeType(ext==='png'?'image/png':'image/jpeg').setImage(new Uint8Array(readFileSync(at))));
    if(part==='opacity')m.setAlphaMode('MASK').setAlphaCutoff(.5).setDoubleSided(true);
  }
  const before=root.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
  await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,6000/before),error:.004}));
  // Walk and Idle, from the first man or woman: bones by name, the hips' height in proportion.
  const from=clips[build],buffer=root.listBuffers()[0],tall=nodes.get('Bip01').getTranslation(),was=from.getRoot().listNodes().find(n=>n.getName()==='Bip01').getTranslation();
  const k=len(tall)/len(was);
  for(const a of from.getRoot().listAnimations()){
    if(a.getName()==='Ride')continue;
    const copy=doc.createAnimation(a.getName()),kept=new Map(),take=(x,f)=>{const id=f?x:x;if(!kept.has(id))kept.set(id,doc.createAccessor().setType(x.getType()).setArray(f?x.getArray().map(f):x.getArray().slice()).setNormalized(x.getNormalized()).setBuffer(buffer));return kept.get(id)};
    for(const c of a.listChannels()){
      const n=nodes.get(c.getTargetNode().getName()),s=c.getSampler();
      if(!n)continue;
      const move=c.getTargetPath()==='translation';
      const sampler=doc.createAnimationSampler().setInput(take(s.getInput())).setOutput(take(s.getOutput(),move?v=>v*k:null)).setInterpolation(s.getInterpolation());
      copy.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(c.getTargetPath()).setSampler(sampler));
    }
  }
  const coat=rider?await jacket(doc,readFileSync(join(TEX,source,'body.jpg'))):0;
  const seat=rider?helmetSeat(doc,nodes):null,on=rider?ride(doc,nodes):null;
  await doc.transform(dedup(),prune({keepLeaves:true}),quantize({quantizeWeight:8}),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(join(OUT,`${file}.glb`),doc);
  const tris=root.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
  console.log(file,source,`${before} to ${Math.round(tris)} faces,`,(readFileSync(join(OUT,`${file}.glb`)).length/1024).toFixed(0),'KB',seat?JSON.stringify({coat,seat,on}):'');
}
