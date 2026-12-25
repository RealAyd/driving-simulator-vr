import {Color3,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {Texture} from '@babylonjs/core/Materials/Textures/texture';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {openSealedPack} from '../assets/sealedPack';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import type {Vec2} from '../contracts';
import {loadModel} from '../assets/models';
import {EAVES,framePoint,type House,type StreetLayout} from './streetscape';
import type {TownBuilding} from './townscape';

/**
 * Terraced house models (the owner's bought pack: content/assets/register.json, tools/assets/build-terraces.mjs) in
 * place of the drawn houses, wherever a home's plot is a plain rectangle a house fits: a mapped home (townscape.ts)
 * or a planned row (streetscape.ts). Positions, gardens, paths and colliders are unchanged; the drawn house stays for
 * any other outline, and for every house when the models cannot load.
 *
 * Models are in metres, standing on y=0, centred across their width, front towards +Z, the front door on the +X side
 * (the mirrored copy "house-m" has it on the other).
 */
export interface HouseModelSpec{id:string;width:number;height:number;front:number;back:number}
/** In the order they are used: a phone loads the first six (its copies have smaller pictures). */
export const HOUSE_MODELS:readonly HouseModelSpec[]=[
  {id:'terrace-1a',width:8,height:11.05,front:4.97,back:-4.16},
  {id:'terrace-5b',width:8,height:11.13,front:4.97,back:-4.16},
  {id:'terrace-2b',width:8,height:11.39,front:5.08,back:-4.16},
  {id:'terrace-1c',width:8,height:11.05,front:4.97,back:-4.16},
  {id:'terrace-6a',width:8,height:11.3,front:4.15,back:-4.16},
  {id:'terrace-8b',width:8,height:11.59,front:4.97,back:-4.16},
  {id:'terrace-1b',width:8,height:11.05,front:4.97,back:-4.16},
  {id:'terrace-3c',width:8,height:11.65,front:5.08,back:-4.16},
  {id:'terrace-5a',width:8,height:11.13,front:4.97,back:-4.16},
  {id:'terrace-2c',width:8,height:11.39,front:5.08,back:-4.16},
  {id:'terrace-5c',width:8,height:11.13,front:4.97,back:-4.16},
  {id:'terrace-3b',width:8,height:11.65,front:5.08,back:-4.16}
];
export const HOUSE_MODELS_ON_A_PHONE=6;
/** A house's shape (shared by its finishes: "terrace-1a" is shape "terrace-1") and its picture. */
/** The sealed pack the shapes and pictures come in (a phone's: six finishes, smaller pictures): never plain files. */
export const housePackUrl=(lite:boolean)=>`assets/licensed/terraces/terraces${lite?'-lite':''}.pack`;
/** Their names inside the pack. */
export const houseShapeFile=(id:string)=>`${id.slice(0,-1)}.glb`;
export const housePictureFile=(id:string,lite:boolean)=>`${id}${lite?'-lite':''}.webp`;

/** The models' wall height to the eaves (metres, as made), which a home's own height is matched to. */
const MODEL_EAVES=6.3;
/** How much brighter than its picture a house is drawn. */
const HOUSE_LIFT=1.15;
/** One house's width along the street: a longer front is a row of houses about this wide. */
const HOUSE_WIDTH=5.6;
const FIT={width:[3.9,9.6],depth:[5,13],height:[.72,1]} as const;

/** One house: model `model` (index into the loaded list), drawn at `x,z` turned so its front faces `out`. */
export interface HousePlacement{
  model:number;mirrored:boolean;
  /** Middle of the front wall, on the ground. */
  x:number;y:number;z:number;
  /** Unit vector the front faces. */
  out:Vec2;
  /** Scale across the front, up, and front to back. */
  sx:number;sy:number;sz:number;
}
export interface HousePlan{
  placements:HousePlacement[];
  /** Ids of the houses (streetscape) and buildings (townscape) the models stand in for: not drawn. */
  replaced:Set<string>;
}

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const clamp=(v:number,[lo,hi]:readonly [number,number])=>Math.min(hi,Math.max(lo,v));
const within=(v:number,[lo,hi]:readonly [number,number])=>v>=lo&&v<=hi;

export const hashOf=(s:string)=>hash(s);
/**
 * A mapped building's outline as a rectangle seen from its wall `k` (a home's front wall when not given), or null
 * where it is any other shape.
 */
export function rectangle(t:TownBuilding,k=t.use==='residential'?t.walls.findIndex(w=>w.front):-1):{a:Vec2;b:Vec2;out:Vec2;length:number;depth:number}|null{
  if(t.ring.length!==4||t.walls.length!==4||k<0)return null;
  const len=(i:number)=>{const w=t.walls[(i+4)%4]!;return Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z)};
  const dir=(i:number)=>{const w=t.walls[(i+4)%4]!,l=len(i);return {x:(w.b.x-w.a.x)/l,z:(w.b.z-w.a.z)/l}};
  // Square corners (within about 10 degrees) and opposite sides alike.
  for(let i=0;i<4;i++){const p=dir(i),q=dir(i+1);if(Math.abs(p.x*q.x+p.z*q.z)>.18)return null}
  if(Math.abs(len(k)-len(k+2))>.8||Math.abs(len(k+1)-len(k+3))>.8)return null;
  const w=t.walls[k]!;
  return {a:w.a,b:w.b,out:w.out,length:len(k),depth:(len(k+1)+len(k+3))/2};
}

/** Whether a mapped home is drawn as house models: a plain rectangle, two or three storeys, of a house's proportions. */
function modelled(t:TownBuilding):{r:NonNullable<ReturnType<typeof rectangle>>;n:number;width:number}|null{
  const r=t.use!=='residential'?null:rectangle(t);
  if(!r||t.levels<2||t.levels>3||!within(r.depth,FIT.depth))return null;
  const n=Math.max(1,Math.round(r.length/HOUSE_WIDTH)),width=r.length/n;
  return within(width,FIT.width)?{r,n,width}:null;
}
/** Where the models' front door is, across a house (0 to 1 along the model's own +X). */
const MODEL_DOOR=.856;
/** The houses along a home's front wall (`length` metres): from, to and the middle of the front door, metres along it. */
export function homeUnits(t:TownBuilding,length:number):Array<{from:number;to:number;door:number}>{
  const m=modelled(t);
  if(!m){
    // As drawn (streetscapeMesh.ts): about 5.2 m each, pairs mirrored.
    const n=Math.max(1,Math.round(length/5.2)),w=length/n;
    return Array.from({length:n},(_,k)=>({from:k*w,to:(k+1)*w,door:w<3?(k+.5)*w:k%2===0?k*w+.95:(k+1)*w-.95}));
  }
  const {r,n,width}=m,flip=hash(`${t.id}-m`)%2,same=((r.b.x-r.a.x)*r.out.z-(r.b.z-r.a.z)*r.out.x)>0;
  return Array.from({length:n},(_,k)=>{const x=((k+flip)%2===1)===same?1-MODEL_DOOR:MODEL_DOOR;return {from:k*width,to:(k+1)*width,door:(k+x)*width}});
}

/**
 * Which houses the models stand in for, and where each goes. `models` is how many loaded (none: nothing replaced);
 * `skip` are buildings something else already stands in for (streetKit.ts).
 * A row's houses share one model (as a real terrace does), in mirrored pairs so the doors sit side by side.
 */
export function planHouseModels(layout:StreetLayout|null,models:number,skip:ReadonlySet<string>=new Set()):HousePlan{
  const plan:HousePlan={placements:[],replaced:new Set()};
  if(!layout||models<=0)return plan;
  const place=(model:HouseModelSpec,index:number,mirrored:boolean,front:Vec2,y:number,out:Vec2,width:number,depth:number,eaves:number)=>
    plan.placements.push({model:index,mirrored,x:front.x,y,z:front.z,out,sx:width/model.width,sy:clamp(eaves/MODEL_EAVES,FIT.height),sz:depth/(model.front-model.back)});

  // Planned rows (the training streets): one model per dwelling, its door where the garden path already leads.
  for(const h of layout.houses){
    if(h.style==='detached')continue;
    const index=hash(h.id)%models,model=HOUSE_MODELS[index]!;
    for(const u of h.units)
      // (The model's +X is the frame's −u: its own door is on the low-u side, the "left" door.)
      place(model,index,u.door==='right',framePoint(h.frame,u.u0+u.width/2,0),h.frame.y,{x:h.frame.fx,z:h.frame.fz},u.width,h.depth,EAVES);
    plan.replaced.add(h.id);
  }

  // Mapped homes (real places): a rectangle's front is one house, or a row of them.
  for(const t of layout.town?.buildings??[]){
    const fit=skip.has(t.id)?null:modelled(t);
    if(!fit)continue;
    const {r,n,width}=fit;
    const index=hash(t.id)%models,model=HOUSE_MODELS[index]!;
    const flip=hash(`${t.id}-m`)%2;
    for(let i=0;i<n;i++){
      const k=(i+.5)/n;
      place(model,index,(i+flip)%2===1,{x:r.a.x+(r.b.x-r.a.x)*k,z:r.a.z+(r.b.z-r.a.z)*k},t.y,r.out,width,r.depth,t.height);
    }
    plan.replaced.add(t.id);
  }
  return plan;
}

/** Each shape's front windows (metres, as the model stands: left, right, bottom, top): those with a light on after dark
 * glow (`lights`). */
const WINDOWS:Readonly<Record<string,ReadonlyArray<readonly [number,number,number,number]>>>={
  'terrace-1':[[-3.36,.69,.86,3.17],[-3,.14,4.89,6.6],[2.31,3.43,4.89,6.6]],
  'terrace-2':[[-3.4,.71,1,3.07],[-3.11,.21,4.93,6.64]],
  'terrace-3':[[-3.97,.86,1.07,3.07],[-3.17,.17,4.74,6.46]],
  'terrace-5':[[-3.36,.69,.89,3.17],[-3.36,.69,4.5,6]],
  'terrace-6':[[-2.54,.57,1.36,2.93],[-2.54,.31,4.74,6.14]],
  'terrace-8':[[-3.4,.71,.93,3.21],[-3.07,.17,4.69,6.4],[2.11,3.26,4.69,6.4]]
};
type Point3=[number,number,number];
/** The parts of a shape's front inside one of its windows: pieces of its own faces (a bay's too), a little proud of them. */
function windowPanes(shape:Shape,[x0,x1,y0,y1]:readonly [number,number,number,number]):Array<{points:Point3[];out:Point3}>{
  const out:Array<{points:Point3[];out:Point3;area:number}>=[],P=shape.positions;
  const area=(p:readonly Point3[])=>Math.abs(p.reduce((sum,a,k)=>{const b=p[(k+1)%p.length]!;return sum+a[0]*b[1]-b[0]*a[1]},0))/2;
  for(let t=0;t<shape.indices.length;t+=3){
    const i=[0,1,2].map(k=>shape.indices[t+k]!*3);
    let q=i.map(k=>[P[k]!,P[k+1]!,P[k+2]!] as Point3);
    // The face's own direction, from its corners and taken outwards: the stored ones are not to be trusted.
    const [a,b,c]=q as [Point3,Point3,Point3],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]] as const,g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]] as const;
    let n:Point3=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];
    const l=Math.hypot(...n)*(n[2]<0?-1:1);
    if(!l)continue;
    n=[n[0]/l,n[1]/l,n[2]/l];
    if(n[2]<.3||Math.abs(n[1])>.3)continue;
    for(const [axis,limit,sign] of [[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]] as const){
      const cut:Point3[]=[];
      for(let k=0;k<q.length;k++){
        const p=q[k]!,r=q[(k+1)%q.length]!,dp=(p[axis]-limit)*sign,dr=(r[axis]-limit)*sign;
        if(dp>=0)cut.push(p);
        if(dp>=0!==dr>=0){const f=dp/(dp-dr);cut.push([p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f,p[2]+(r[2]-p[2])*f])}
      }
      q=cut;
    }
    if(q.length<3)continue;
    // Pieces of one flat face are joined: drawn apart, their shared edge would show as a seam of light.
    const flat=out.find(f=>f.out[0]*n[0]+f.out[1]*n[1]+f.out[2]*n[2]>.999&&Math.abs(f.points[0]![0]*n[0]+f.points[0]![1]*n[1]+f.points[0]![2]*n[2]-(q[0]![0]*n[0]+q[0]![1]*n[1]+q[0]![2]*n[2]))<.01);
    if(flat){flat.points.push(...q);flat.area+=area(q)}else out.push({points:q,out:n,area:area(q)});
  }
  // (Glass only: a frame's bars, joined, would make a pane that is not there.)
  const faces=out.map(f=>({out:f.out,points:outline(f.points,f.out),area:f.area})).filter(f=>f.area>.1&&f.area>.8*area(f.points));
  // (The wall carries on behind some windows: only the face in front.)
  return faces.filter(f=>!faces.some(o=>o.out[2]>.99&&f.out[2]>.99&&o.points[0]![2]>f.points[0]![2]+.02&&area(o.points)>.8*area(f.points)))
    .map(f=>({out:f.out,points:f.points.map((p):Point3=>[p[0]+f.out[0]*.015,p[1],p[2]+f.out[2]*.015])}));
}
/** The outline round points on one upright face. */
function outline(points:readonly Point3[],n:Point3):Point3[]{
  const l=Math.hypot(n[0],n[2])||1,at=(p:Point3)=>[p[0]*n[2]/l-p[2]*n[0]/l,p[1]] as const;
  const sorted=[...points].sort((a,b)=>at(a)[0]-at(b)[0]||a[1]-b[1]);
  const half=(list:readonly Point3[])=>{
    const h:Point3[]=[];
    for(const p of list){
      while(h.length>1){
        const [ax,ay]=at(h[h.length-2]!),[bx,by]=at(h[h.length-1]!),[px,py]=at(p);
        if((bx-ax)*(py-ay)-(by-ay)*(px-ax)>1e-6)break;
        h.pop();
      }
      h.push(p);
    }
    return h.slice(0,-1);
  };
  return [...half(sorted),...half([...sorted].reverse())];
}

/** A model's triangles as loaded (positions, normals, texture coordinates). */
interface Shape{positions:Float32Array|number[];normals:Float32Array|number[];uvs:Float32Array|number[];indices:ArrayLike<number>}

export class HouseModels{
  private constructor(private readonly scene:Scene,private readonly models:ReadonlyArray<HouseModel>,private readonly sheet:Texture|null){}

  /** Loads the models (`lite`: a phone's fewer, smaller copies); any that fail are left out. */
  static async load(scene:Scene,lite:boolean):Promise<HouseModels>{
    const specs=lite?HOUSE_MODELS.slice(0,HOUSE_MODELS_ON_A_PHONE):HOUSE_MODELS;
    const containers=new Map<string,ReturnType<typeof loadModel>>();
    const pack=await openSealedPack(housePackUrl(lite));
    if(!pack)return new HouseModels(scene,[],null);
    const loaded=await Promise.all(specs.map(async spec=>{
      const url=pack.url(houseShapeFile(spec.id)),pictureUrl=pack.url(housePictureFile(spec.id,lite));
      if(!url||!pictureUrl)return null;
      const container=await (containers.get(url)??containers.set(url,loadModel(scene,url)).get(url)!);
      if(!container)return null;
      const shape=(name:string):Shape|null=>{
        const mesh=container.meshes.find(m=>m.name===name) as Mesh|undefined;
        const positions=mesh?.getVerticesData(VertexBuffer.PositionKind),normals=mesh?.getVerticesData(VertexBuffer.NormalKind),uvs=mesh?.getVerticesData(VertexBuffer.UVKind),indices=mesh?.getIndices();
        return positions&&normals&&uvs&&indices?{positions,normals,uvs,indices}:null;
      };
      const a=shape('house'),b=shape('house-m');
      if(!a||!b)return null;
      // The picture as plain colours. Loaded here and not
      // from inside the model: a model's own picture is decoded for a different kind of material and drew too dark.
      const picture=await new Promise<HTMLImageElement|null>(done=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=pictureUrl});
      if(!picture)return null;
      return {spec,picture,shape:a,mirrored:b};
    }));
    // (All or none: the plan picks a model by number, so a gap would shift every house's look between loads.)
    const models=loaded.every(m=>m!==null)?loaded as Array<HouseModel&{picture:HTMLImageElement}>:[],sheet=models.length?sheetOf(scene,models.map(m=>m.picture)):null;
    return new HouseModels(scene,sheet?models.map(({spec,shape,mirrored})=>({spec,shape,mirrored})):[],sheet);
  }

  get count():number{return this.models.length}

  /**
   * The one material of a place's houses: its own hold on the sheet of pictures (the same in memory), because a place's world
   * is thrown away with its materials and their pictures when another place is opened.
   */
  materials():StandardMaterial[]{
    if(!this.sheet)return [];
    const material=new StandardMaterial('house-terraces',this.scene),own=new Texture(null,this.scene),held=this.sheet.getInternalTexture()!;
    held.incrementReferences();
    own._texture=held;own.name='house-pictures';own.anisotropicFilteringLevel=4;own.wrapU=own.wrapV=Texture.CLAMP_ADDRESSMODE;
    // The pictures are the houses' own colours, so no tint; a wall is drawn from outside only.
    material.diffuseTexture=own;
    // (The pictures are photographs taken in dull light: lifted to sit with the scene's drawn brick in sunshine.)
    material.diffuseColor=new Color3(HOUSE_LIFT,HOUSE_LIFT,HOUSE_LIFT);
    material.specularColor=new Color3(.04,.04,.04);
    material.backFaceCulling=true;
    return [material];
  }

  private readonly panes=new Map<string,ReturnType<typeof windowPanes>[]>();
  /** These houses' front windows, one at a time: `add(points, out, window)` for each piece (`window`: which one it is). */
  lights(placements:readonly HousePlacement[],add:(points:Point3[],out:Point3,window:string)=>void):void{
    for(const p of placements){
      const model=this.models[p.model];
      if(!model)continue;
      const shape=model.spec.id.slice(0,-1),key=`${shape}${p.mirrored?'-m':''}`;
      let windows=this.panes.get(key);
      if(!windows){
        windows=(WINDOWS[shape]??[]).map(w=>windowPanes(model.shape,w));
        if(p.mirrored)windows=windows.map(w=>w.map(f=>({out:[-f.out[0],f.out[1],f.out[2]],points:f.points.map(([x,y,z]):Point3=>[-x,y,z])})));
        this.panes.set(key,windows);
      }
      const c=p.out.z,sn=p.out.x,turn=(x:number,z:number)=>[x*c+z*sn,-x*sn+z*c] as const;
      windows.forEach((w,k)=>{for(const f of w){
        const [ox,oz]=turn(f.out[0],f.out[2]);
        add(f.points.map(([x,y,z])=>{const [a,b]=turn(x*p.sx,(z-model.spec.front)*p.sz);return [p.x+a,p.y+y*p.sy,p.z+b]}),[ox,0,oz],`${p.x.toFixed(1)},${p.z.toFixed(1)},${k}`);
      }});
    }
  }

  /** These houses (a section of the street) as one mesh, whatever their models, under `parent`, drawn with `materials()`. */
  build(name:string,placements:readonly HousePlacement[],parent:TransformNode,materials:readonly StandardMaterial[]):Mesh[]{
    const mine=placements.filter(p=>this.models[p.model]);
    if(mine.length===0||!materials[0])return [];
    const shapeOf=(p:HousePlacement)=>{const m=this.models[p.model]!;return p.mirrored?m.mirrored:m.shape},{across,down}=sheetSize(this.models.length);
    // (Sized once and filled: a section can hold hundreds of houses, and growing lists that long stalls a phone.)
    let points=0,corners=0;
    for(const p of mine){const s=shapeOf(p);points+=s.positions.length/3;corners+=s.indices.length}
    const positions=new Float32Array(points*3),normals=new Float32Array(points*3),uvs=new Float32Array(points*2),indices=new Uint32Array(corners);
    let base=0,at=0;
    for(const p of mine){
      const s=shapeOf(p);
      // The model's +Z along `out`, its +X to the left of that (a turn about the vertical; right-handed).
      const c=p.out.z,sn=p.out.x,front=this.models[p.model]!.spec.front;
      for(let i=0;i<s.positions.length;i+=3){
        const x=s.positions[i]!*p.sx,y=s.positions[i+1]!*p.sy,z=(s.positions[i+2]!-front)*p.sz,o=base*3+i;
        positions[o]=p.x+x*c+z*sn;positions[o+1]=p.y+y;positions[o+2]=p.z-x*sn+z*c;
        // (Normals of a stretched shape: scaled by the inverse, then to unit length.)
        let nx=s.normals[i]!/p.sx,ny=s.normals[i+1]!/p.sy,nz=s.normals[i+2]!/p.sz;
        const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
        normals[o]=nx*c+nz*sn;normals[o+1]=ny;normals[o+2]=-nx*sn+nz*c;
      }
      // (Its picture's place on the sheet.)
      const col=p.model%across,row=Math.floor(p.model/across);
      for(let i=0;i<s.uvs.length;i+=2){uvs[base*2+i]=(col+on(s.uvs[i]!))/across;uvs[base*2+i+1]=(row+on(s.uvs[i+1]!))/down}
      // (Each triangle's corners in the opposite order: the scene's own meshes face the other way round from a
      // loaded model's.)
      for(let i=0;i<s.indices.length;i+=3){indices[at++]=base+s.indices[i]!;indices[at++]=base+s.indices[i+2]!;indices[at++]=base+s.indices[i+1]!}
      base+=s.positions.length/3;
    }
    const mesh=new Mesh(name,this.scene),data=new VertexData();
    data.positions=positions;data.normals=normals;data.uvs=uvs;data.indices=indices;
    data.applyToMesh(mesh,false);
    mesh.material=materials[0];
    mesh.parent=parent;
    mesh.isPickable=false;
    mesh.receiveShadows=true;
    mesh.freezeWorldMatrix();
    mesh.doNotSyncBoundingInfo=true;
    return [mesh];
  }
}
interface HouseModel{spec:HouseModelSpec;shape:Shape;mirrored:Shape}
/** How the models' pictures lie on their one sheet, so that a section's houses are drawn in one go: this many across and down. */
export const sheetSize=(n:number)=>{const across=Math.max(1,Math.ceil(Math.sqrt(n)));return {across,down:Math.max(1,Math.ceil(n/across))}};
/** A place on a picture, kept off its very edge: the next picture begins there. */
const on=(v:number)=>Math.min(.9985,Math.max(.0015,v));
/** The pictures (all of one size) side by side, top row first, as the models' texture coordinates count. */
function sheetOf(scene:Scene,pictures:readonly HTMLImageElement[]):Texture|null{
  const {across,down}=sheetSize(pictures.length),{naturalWidth:w,naturalHeight:h}=pictures[0]!;
  const sheet=new DynamicTexture('house-pictures',{width:w*across,height:h*down},scene,true,Texture.TRILINEAR_SAMPLINGMODE),pen=sheet.getContext() as CanvasRenderingContext2D|null;
  if(!pen){sheet.dispose();return null}
  const paint=()=>{
    pen.canvas.width=w*across;pen.canvas.height=h*down;
    pictures.forEach((p,i)=>pen.drawImage(p,(i%across)*w,Math.floor(i/across)*h,w,h));
    sheet.update(false);
    // (The graphics card has it now: the canvas it was put together on is let go.)
    pen.canvas.width=pen.canvas.height=1;
  };
  paint();
  // (A phone may take the graphics card's memory back: painted again when the app has it again.)
  const engine=scene.getEngine(),again=engine.onContextRestoredObservable.add(paint);
  sheet.onDisposeObservable.addOnce(()=>engine.onContextRestoredObservable.remove(again));
  return sheet;
}
