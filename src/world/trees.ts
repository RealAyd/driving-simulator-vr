import {packed} from './packed';
import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {Color3,Mesh,StandardMaterial,Texture,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {versioned} from '../assets/versioned';
import {NONE,rewrite,treeId,type LeftOut} from './leaveOut';
import {CellStream,type StreamRange} from './cellStream';
import {insidePolygon} from './roadGeometry';
import type {Location} from '../contracts';
import type {Tree} from './streetscape';

/**
 * Trees: photographed leaves (public/assets/textures/trees.webp, made by tools/assets/textures/make_trees.py) on cards
 * hung round a crown, lit as one round mass; two broad-leaved kinds and a conifer, each tree turned, sized and coloured
 * its own way. Near the car all the cards; further off a plain leafy crown of few triangles. Every tree of a kind in a
 * section is one draw call. Where they stand comes from the layout (townscape.ts, streetscape.ts).
 */
type V3=[number,number,number];
export interface TreeShape{positions:number[];normals:number[];uvs:number[];colors:number[];indices:number[]}
export type TreeKind='broad'|'fine'|'conifer';

/** The parts of the picture, a little inside their edges. */
const region=(u:number,v:number,w:number,h:number)=>{const e=.006;return {u0:u+e,v0:v+e,u1:u+w-e,v1:v+h-e}};
type Region=ReturnType<typeof region>;
const LEAVES:Record<TreeKind,Region>={broad:region(0,.5,.5,.5),fine:region(.5,.5,.5,.5),conifer:region(0,0,.5,.5)};
const BARK=region(.5,0,.25,.5),DENSE=region(.75,0,.25,.5);

/** Each kind as modelled (metres): its height, its crown's radius, and where the crown begins. */
const MODEL:Record<TreeKind,{height:number;radius:number;base:number}>={
  broad:{height:8,radius:2.6,base:2.1},fine:{height:8,radius:2.3,base:2.2},conifer:{height:10,radius:2,base:1}};

/** A clump of trees in a wood, as modelled. */
const CLUMP={height:12,radius:7,base:0};

const empty=():TreeShape=>({positions:[],normals:[],uvs:[],colors:[],indices:[]});
const unit=(v:V3):V3=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** The same "random" numbers every time. */
function dice(seed:number):()=>number{
  let s=seed>>>0;
  return ()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
}

function quad(s:TreeShape,p:readonly V3[],n:readonly V3[],r:Region,shade:readonly number[]):void{
  const k=s.positions.length/3;
  p.forEach((q,i)=>{
    s.positions.push(...q);s.normals.push(...unit(n[i]!));
    s.uvs.push(i===0||i===3?r.u0:r.u1,i<2?r.v0:r.v1);
    s.colors.push(shade[i]!,shade[i]!,shade[i]!,1);
  });
  s.indices.push(k,k+1,k+2,k,k+2,k+3);
}

/** A tapering stem of `sides` sides from one point to another. */
function stem(s:TreeShape,a:V3,b:V3,r0:number,r1:number,sides:number):void{
  const along=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),t=unit(cross(along,Math.abs(along[1])>.9?[1,0,0]:[0,1,0])),u=cross(along,t);
  const ring=(c:V3,r:number,k:number):[V3,V3]=>{const w=k/sides*Math.PI*2,d:V3=[t[0]*Math.cos(w)+u[0]*Math.sin(w),t[1]*Math.cos(w)+u[1]*Math.sin(w),t[2]*Math.cos(w)+u[2]*Math.sin(w)];return [[c[0]+d[0]*r,c[1]+d[1]*r,c[2]+d[2]*r],d]};
  for(let k=0;k<sides;k++){
    const [p,m]=ring(a,r0,k),[q,n]=ring(a,r0,k+1),[v]=ring(b,r1,k+1),[w]=ring(b,r1,k);
    quad(s,[p,q,v,w],[m,n,n,m],{...BARK,u0:BARK.u0+(BARK.u1-BARK.u0)*k/sides,u1:BARK.u0+(BARK.u1-BARK.u0)*(k+1)/sides},[.8,.8,.55,.55]);
  }
}

/** Hangs cards of leaves round a crown, lit as one round mass: every corner's normal points out from the crown's middle,
 * a little up; darker low down. */
function boughs(s:TreeShape,leaves:Region,{height:H,radius:R,base}:{height:number;radius:number;base:number},rand:()=>number){
  const half=(H-base)/2,mid:V3=[0,base+half,0];
  return (c:V3,out:V3,size:number,shade:number):void=>{
    const o=unit(out),t0=unit(cross(o,Math.abs(o[1])>.9?[1,0,0]:[0,1,0])),b0=cross(o,t0),w=rand()*Math.PI*2,h=size/2;
    const t:V3=[t0[0]*Math.cos(w)+b0[0]*Math.sin(w),t0[1]*Math.cos(w)+b0[1]*Math.sin(w),t0[2]*Math.cos(w)+b0[2]*Math.sin(w)],b=cross(o,t);
    const p=([[-1,-1],[1,-1],[1,1],[-1,1]] as const).map(([x,y]):V3=>[c[0]+(t[0]*x+b[0]*y)*h,c[1]+(t[1]*x+b[1]*y)*h,c[2]+(t[2]*x+b[2]*y)*h]);
    quad(s,p,p.map((q):V3=>[(q[0]-mid[0])/R,(q[1]-mid[1])/half+.25,(q[2]-mid[2])/R]),leaves,
      p.map(q=>shade*(.6+.4*Math.min(1,Math.max(0,(q[1]-base)/(H-base))))));
  };
}

/** A tree of one kind near the car: about 90 triangles. */
export function nearShape(kind:TreeKind):TreeShape{
  const {height:H,radius:R,base}=MODEL[kind],s=empty(),rand=dice(kind.length*977+kind.charCodeAt(0)),half=(H-base)/2,mid:V3=[0,base+half,0];
  const card=boughs(s,LEAVES[kind],MODEL[kind],rand);
  if(kind==='conifer'){
    stem(s,[0,0,0],[0,H*.8,0],.16,.05,5);
    // (No bough smaller than `least`: the thin ones near the top left the stem bare between them.)
    const tiers=8;
    for(let i=0;i<tiers;i++){
      const y=base+(H-base)*(i+.3)/(tiers+.7),r=R*(1-i/(tiers+1))**.85,n=i<4?5:3,least=1.85-i*.09;
      card([0,y,0],[rand()*.2-.1,1,rand()*.2-.1],Math.max(r*2.1,least*1.25),.75);
      for(let k=0;k<n;k++){
        const a=(k+rand()*.5)/n*Math.PI*2+i;
        card([Math.cos(a)*r*.5,y+r*.12,Math.sin(a)*r*.5],[Math.cos(a)*.75,.65,Math.sin(a)*.75],Math.max(r*1.25,least),.85+rand()*.2);
      }
    }
    for(const [y,size] of [[H-1.15,.8],[H-.45,.8]] as const){card([0,y,0],[1,.1,0],size,1);card([0,y,0],[0,.1,1],size,1)}
    return s;
  }
  stem(s,[0,0,0],[0,base+half*.9,0],.19,.08,5);
  for(let k=0;k<3;k++){const a=k*2.1+.4;stem(s,[0,base-.35,0],[Math.cos(a)*R*.55,mid[1]+(k-1)*.5,Math.sin(a)*R*.55],.075,.03,3)}
  for(let k=0;k<5;k++){const a=k/5*Math.PI+rand()*.3;card([rand()*.6-.3,mid[1]+rand()*.8-.4,rand()*.6-.3],[Math.cos(a),rand()*.3-.15,Math.sin(a)],R*1.5,.62)}
  // (Lobes: some boughs reach further out than others, so that no crown is a ball.)
  const lobes=Array.from({length:4},(_,k)=>({a:k*1.7+rand(),y:rand()*1.1-.45}));
  const cards=28;
  for(let i=0;i<cards;i++){
    const y=1-2*(i+.5)/cards,flat=Math.sqrt(1-y*y),a=i*2.39996;
    if(y<-.86)continue;
    const d:V3=[Math.cos(a)*flat,y,Math.sin(a)*flat],out=Math.max(...lobes.map(l=>Math.cos(a-l.a)*flat*.8+(1-Math.abs(y-l.y))*.35)),k=.5+Math.max(0,out)*.2+rand()*.08;
    card([d[0]*R*k,mid[1]+d[1]*half*(k+.04),d[2]*R*k],[d[0]+rand()*.7-.35,d[1]+rand()*.7-.35,d[2]+rand()*.7-.35],R*(.95+rand()*.35),.82+rand()*.24);
  }
  return s;
}

/** The same further off: a leafy crown with no gaps, about 85 triangles; or a clump of trees in a wood (`clump`), leaves
 * on undergrowth between a few stems, about 120. */
export function farShape(kind:TreeKind|'clump'):TreeShape{
  const clump=kind==='clump',{height:H,radius:R,base}=clump?CLUMP:MODEL[kind],s=empty(),rand=dice(kind.length*131+7),half=(H-base)/2,midY=base+half,cone=kind==='conifer';
  if(!clump)stem(s,[0,0,0],[0,base+.6,0],.17,.12,3);
  const rings=5,seg=clump?8:7,lump=Array.from({length:(rings+1)*seg},()=>.88+rand()*.2);
  const point=(i:number,j:number):V3=>{
    const a=(j+i*.5)/seg*Math.PI*2,w=lump[i*seg+j%seg]!;
    if(cone){const k=i/rings,r=R*.92*(1-k)*w*(i===0?.8:1);return [Math.cos(a)*r,base+(H-base)*k,Math.sin(a)*r]}
    // (A clump: straight sides, and tops of several heights.)
    // (Low growth at its foot, a dark gap over that where its stems show, the crowns leaning out above.)
    if(clump){const k=[.86,.84,.6,1,.8,0][i]!,up=lump[(j*3+5)%lump.length]!;return [Math.cos(a)*R*k*w,H*[0,.09,.21,.36,.77,1][i]!*(i>2?.5+up*.5:up),Math.sin(a)*R*k*w]}
    const th=i/rings*Math.PI,r=R*.98*Math.sin(th)*w;
    return [Math.cos(a)*r,midY-Math.cos(th)*half*(.94+.06*w),Math.sin(a)*r];
  };
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){
    const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)],u=rand()*.4,v=rand()*.65,w=DENSE.u1-DENSE.u0,h=DENSE.v1-DENSE.v0;
    quad(s,p,p.map((q):V3=>[q[0]/R,(q[1]-midY)/half*(cone?.5:1)+.25,q[2]/R]),{u0:DENSE.u0+w*u,u1:DENSE.u0+w*(u+.6),v0:DENSE.v0+h*v,v1:DENSE.v0+h*(v+.35)},
      p.map(q=>1.15*(.62+.38*Math.min(1,Math.max(0,(q[1]-base)/(H-base))))*(clump&&q[1]>H*.12&&q[1]<H*.22?.35:1)));
  }
  if(clump)for(const [a,r] of [[.5,.93],[2.7,.9],[4.6,.95]] as const)stem(s,[Math.cos(a)*R*r,0,Math.sin(a)*R*r],[Math.cos(a+.1)*R*r*.86,H*.4,Math.sin(a+.1)*R*r*.86],.3,.2,3);
  // (Boughs that stand out all round: a leafy edge against the sky.)
  if(!cone){
    const n=clump?14:6,card=boughs(s,LEAVES.broad,clump?CLUMP:MODEL[kind],rand);
    for(let k=0;k<n;k++){
      const a=k*2.39996,y=clump?[.5,.74,.9,1][k%4]!:.45+.5*k/n,out=clump?[.97,.9,.62,.25][k%4]!:.8*Math.sqrt(1-(2*y-1)**2);
      card([Math.cos(a)*R*out,base+(H-base)*y*(clump?.92:.96),Math.sin(a)*R*out],[Math.cos(a)*.5-Math.sin(a),.25,Math.sin(a)*.5+Math.cos(a)],R*(clump?.75:.95)*(.85+rand()*.3),1);
    }
  }
  return s;
}

const hash=(x:number,z:number,k:number)=>{let h=Math.imul(Math.round(x*10)+k*7919,374761393)^Math.imul(Math.round(z*10),668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/** What kind a tree is, from where it stands: mostly broad-leaved, the tall narrow ones conifers more often; no conifer
 * beside a road. */
export const kindOf=(t:Tree):TreeKind=>{const k=hash(t.x,t.z,1);return !t.street&&k<(t.height>4.6*t.radius?.34:.1)?'conifer':k<.6?'broad':'fine'};
/** A tree as it stands in the way of a view, foot to top: its stem, and its crown in slices as wide as it is there (`foot`, `top` as shares of its height,
 * `half` of its radius). A conifer is widest near the ground; a broad crown is narrow at its foot. */
const SLICES:Record<'conifer'|'other',readonly {foot:number;top:number;half:number}[]>={
  conifer:[{foot:.1,top:.35,half:.85},{foot:.35,top:.65,half:.6},{foot:.65,top:1,half:.3}],
  other:[{foot:.27,top:.35,half:.5},{foot:.35,top:.9,half:.8},{foot:.9,top:1,half:.5}]};
export const treeParts=(t:Tree):{half:number;from:number;to:number}[]=>
  [{half:.2,from:0,to:t.height*.35},...SLICES[kindOf(t)==='conifer'?'conifer':'other'].map(c=>({half:t.radius*c.half,from:t.height*c.foot,to:t.height*c.top}))];
/** Its own green: a little lighter, darker, yellower or bluer; now and then a tree on its own is a copper beech. */
function greenOf(t:Tree,alone:boolean):V3{
  if(alone&&hash(t.x,t.z,5)<.012)return [1,.62,.6];
  const light=.84+hash(t.x,t.z,3)*.32,warm=hash(t.x,t.z,4);
  return [light*(.9+warm*.24),light,light*(1.02-warm*.18)];
}

/** A wood's clumps: no two beside one another as tall or as wide. At its edge (fewer others than EDGE.others within EDGE.reach
 * metres) one in four is left out and one in three is only thicket, so that daylight and stems show and it is no wall. */
const EDGE={reach:15,others:5};
type Clump={x:number;z:number};
/** The others within reach of each clump. */
function neighbours(woods:readonly Clump[]):(w:Clump)=>Clump[]{
  const cells=new Map<string,Clump[]>(),cell=(v:number)=>Math.floor(v/EDGE.reach);
  for(const w of woods){const k=`${cell(w.x)},${cell(w.z)}`;(cells.get(k)??cells.set(k,[]).get(k)!).push(w)}
  return w=>{const out:Clump[]=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of cells.get(`${cell(w.x)+i},${cell(w.z)+j}`)??[])if(o!==w&&Math.hypot(o.x-w.x,o.z-w.z)<EDGE.reach)out.push(o);return out};
}
export function woodOf(woods:Location['woods']):Tree[]{
  const near=neighbours(woods);
  return woods.flatMap((w):Tree[]=>{
    const roll=hash(w.x,w.z,8),edge=near(w).length<EDGE.others,low=edge&&roll>.67;
    if(roll<(edge?.25:.05))return [];
    return [{x:w.x,z:w.z,height:low?2.2+hash(w.x,w.z,6)*2.4:w.h*(.74+hash(w.x,w.z,6)*.5),radius:w.r*(low?.62:.8+hash(w.x,w.z,7)*.26),y:-.1}];
  });
}
/** A wood of one or two clumps is no wood: three to six trees by themselves stand there, not one giant bush. The woods without
 * those, and the trees. */
export function loneTrees(woods:Location['woods']):{woods:Location['woods'];trees:Tree[]}{
  const near=neighbours(woods),trees:Tree[]=[];
  const rest=woods.filter(w=>{
    const by=near(w);
    if(by.length>1||by.length===1&&near(by[0]!).length>1)return true;
    const n=(by.length?2:3)+Math.floor(hash(w.x,w.z,9)*(by.length?2:4));
    for(let k=0;k<n;k++){
      const a=(k+hash(w.x,w.z,10+k)*.5)/n*Math.PI*2,d=w.r*(.35+hash(w.x,w.z,20+k)*.4),height=w.h*(.62+hash(w.x,w.z,30+k)*.4);
      trees.push({x:w.x+Math.cos(a)*d,z:w.z+Math.sin(a)*d,height,radius:Math.min(3.4,1+height*.17)*(.85+hash(w.x,w.z,40+k)*.3),y:-.02});
    }
    return false;
  });
  return {woods:rest,trees};
}
/** The places mapped as a wood where none is drawn (`woods`: the clumps there are): a lawn with a few trees, not the brown floor of a wood
 * lying bare on the green (Luton 1, Stuart Place). */
export function woodFloors(areas:Location['areas'],woods:Location['woods']):Location['areas']{
  return areas.map(a=>{
    if(a.kind!=='wood')return a;
    const xs=a.polygon.map(p=>p.x),zs=a.polygon.map(p=>p.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    return woods.some(w=>w.x>x0&&w.x<x1&&w.z>z0&&w.z<z1&&insidePolygon(w,a.polygon))?a:{...a,kind:'green'};
  });
}
/** The greens of a wood: beech and oak, ash, holly and ivy. */
const WOOD:readonly V3[]=[[1.02,1,.82],[.86,1.02,.86],[.74,.86,.76],[1.12,1.08,.78]];
const woodGreen=(t:Tree):V3=>{const c=WOOD[Math.floor(hash(t.x,t.z,9)*WOOD.length)]!,light=.8+hash(t.x,t.z,3)*.3;return [c[0]*light,c[1]*light,c[2]*light]};

/** Leaves this near the camera (metres) are not drawn: a crown it passes through would fill the picture. */
const CAMERA_CLEAR=2.6;
class NearLeaves extends MaterialPluginBase{
  constructor(material:StandardMaterial){super(material,'NearLeaves',210);this._enable(true)}
  override getClassName():string{return 'NearLeaves'}
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    return shaderType==='fragment'?{CUSTOM_FRAGMENT_MAIN_BEGIN:`if(distance(vEyePosition.xyz,vPositionW)<${CAMERA_CLEAR.toFixed(1)})discard;`}:null;
  }
}

const MATERIAL='trees';
/** One material for every tree, kept for the app's life (each place shares the picture). */
function treeMaterial(scene:Scene):StandardMaterial{
  const had=scene.getMaterialByName(MATERIAL);
  if(had)return had as StandardMaterial;
  const m=new StandardMaterial(MATERIAL,scene),t=new Texture(versioned('assets/textures/trees.webp'),scene,false,true,Texture.TRILINEAR_SAMPLINGMODE);
  t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;t.hasAlpha=true;t.anisotropicFilteringLevel=4;
  m.diffuseTexture=t;m.specularColor=Color3.Black();
  m.transparencyMode=StandardMaterial.MATERIAL_ALPHATEST;m.useAlphaFromDiffuseTexture=true;m.alphaCutOff=.38;m.backFaceCulling=false;m.twoSidedLighting=false;
  new NearLeaves(m);
  return m;
}

/** Trees by square (metres): drawn with all their cards in squares this near the car, plain beyond (and back again only
 * once a little further, so one at the edge does not change to and fro). */
const CELL=80,NEAR=42,BACK=52;
const KINDS:readonly TreeKind[]=['broad','fine','conifer'];

const bySquare=(trees:readonly Tree[])=>{
  const out=new Map<string,Tree[]>();
  for(const t of trees){const k=`${Math.floor(t.x/CELL)},${Math.floor(t.z/CELL)}`;(out.get(k)??out.set(k,[]).get(k)!).push(t)}
  return out;
};

/** A copy with no size, under the ground. */
const NOWHERE=new Float32Array([0,0,0,0, 0,0,0,0, 0,0,0,0, 0,-50,0,1]);
export interface Woodland{
  update(x:number,z:number,until?:number):number;
  readonly timing:{cells:number;ms:number;slowestStep:number};
  /** Not drawn until told otherwise: those trees (`treeId`). */
  leaveOut(out:LeftOut):void;
  /** Diagnostics: the trees, and the squares drawn in full and plainly now. */
  readonly stats:{trees:number;near:number;far:number};
}

/** A shape's lists as the graphics card takes them. */
const packedShape=(s:TreeShape)=>{const d=new VertexData();d.positions=s.positions;d.normals=s.normals;d.uvs=s.uvs;d.colors=s.colors;d.indices=s.indices;return packed(d)};
/** Draws `trees` under `parent` and, further off, the `woods` (clumps); `ground` lifts each to the height of the ground
 * there; `range`: only those near the car. */
export function plantTrees(scene:Scene,trees:readonly Tree[],woods:Location['woods'],parent:TransformNode,ground:((x:number,z:number)=>number)|null,range:StreamRange|null):Woodland{
  const squares=bySquare(trees),clumps=bySquare(woodOf(woods));
  // (Where each tree's copies stand: the mesh, the copy, and its place.)
  const number=new Map(trees.map((t,i)=>[t,treeId(i)])),copies=new Map<Mesh,Map<string,{at:number;place:Float32Array}>>();
  let out=NONE;
  const hide=(mesh:Mesh,id:string,hidden:boolean)=>{const c=copies.get(mesh)?.get(id);if(c)rewrite(mesh,'world0',c.at,hidden?NOWHERE:c.place)};
  const material=treeMaterial(scene),shapes=new Map<string,VertexData>();
  const drawn=new Map<string,{near:Mesh[];far:Mesh[];full:boolean;x:number;z:number}>();
  /** One mesh with a copy for each tree of `list`. */
  const stand=(key:string,size:'near'|'far',kind:TreeKind|'clump',list:readonly Tree[]):Mesh=>{
    const name=`trees-${size}-${kind}`,shape=shapes.get(name)??shapes.set(name,packedShape(size==='near'?nearShape(kind as TreeKind):farShape(kind))).get(name)!,data=new VertexData();
    // (One copy of the shape for all the meshes that have it.)
    data.positions=shape.positions;data.normals=shape.normals;data.uvs=shape.uvs;data.colors=shape.colors;data.indices=shape.indices;
    // (Its own geometry: Babylon keeps where the copies stand with the geometry, not the mesh.)
    const mesh=new Mesh(`${name}-${key}`,scene);
    data.applyToMesh(mesh,false);
    const at=new Float32Array(list.length*16),colour=new Float32Array(list.length*4),model=kind==='clump'?CLUMP:MODEL[kind];
    list.forEach((t,i)=>{
      const turn=hash(t.x,t.z,2)*Math.PI*2,r=t.radius/model.radius,c=Math.cos(turn)*r,s=Math.sin(turn)*r;
      at.set([c,0,-s,0, 0,t.height/model.height,0,0, s,0,c,0, t.x,t.y+(ground?.(t.x,t.z)??0),t.z,1],i*16);
      colour.set([...(kind==='clump'?woodGreen(t):greenOf(t,kind==='broad')),1],i*4);
    });
    mesh.thinInstanceSetBuffer('matrix',at,16,true);
    mesh.thinInstanceSetBuffer('color',colour,4,true);
    mesh.thinInstanceRefreshBoundingInfo(true);
    mesh.parent=parent;mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=size==='far';
    mesh.setEnabled(size==='far');mesh.freezeWorldMatrix();
    if(kind!=='clump'){
      copies.set(mesh,new Map(list.map((t,i)=>[number.get(t)!,{at:i*16,place:at.slice(i*16,i*16+16)}])));
      mesh.onDisposeObservable.add(()=>copies.delete(mesh));
      for(const id of out)hide(mesh,id,true);
    }
    return mesh;
  };
  const cells=new CellStream(CELL,new Set([...squares.keys(),...clumps.keys()]),function*(key){
    const list=squares.get(key)??[],wood=clumps.get(key),[i,j]=key.split(',').map(Number),here={near:[] as Mesh[],far:[] as Mesh[],full:false,x:(i!+.5)*CELL,z:(j!+.5)*CELL},all:Mesh[]=[];
    for(const kind of KINDS){
      const of=list.filter(t=>kindOf(t)===kind);
      if(!of.length)continue;
      here.near.push(stand(key,'near',kind,of));yield;
    }
    for(const kind of ['broad','conifer'] as const){
      const of=list.filter(t=>(kindOf(t)==='conifer')===(kind==='conifer'));
      if(!of.length)continue;
      here.far.push(stand(key,'far',kind,of));yield;
    }
    if(wood){all.push(stand(key,'far','clump',wood));yield}
    drawn.set(key,here);
    return [...all,...here.near,...here.far];
  },range);
  return {
    update(x,z,until){
      const left=cells.update(x,z,until);
      for(const [key,c] of drawn){
        if(!cells.has(key)){drawn.delete(key);continue}
        const d=Math.hypot(Math.max(0,Math.abs(c.x-x)-CELL/2),Math.max(0,Math.abs(c.z-z)-CELL/2)),full=d<(c.full?BACK:NEAR);
        if(full===c.full)continue;
        c.full=full;
        for(const m of c.near)m.setEnabled(full);
        for(const m of c.far)m.setEnabled(!full);
      }
      return left;
    },
    leaveOut(now){
      for(const mesh of copies.keys()){for(const id of out)if(!now.has(id))hide(mesh,id,false);for(const id of now)if(!out.has(id))hide(mesh,id,true)}
      out=now;
    },
    timing:cells.timing,
    get stats(){const all=[...drawn.values()];return {trees:trees.length,near:all.filter(c=>c.full).length,far:all.filter(c=>!c.full).length}}
  };
}
