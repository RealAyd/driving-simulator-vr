import {Color3,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {Texture} from '@babylonjs/core/Materials/Textures/texture';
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
    const r=skip.has(t.id)||t.use!=='residential'?null:rectangle(t);
    if(!r||t.levels>3||!within(r.depth,FIT.depth))continue;
    const n=Math.max(1,Math.round(r.length/HOUSE_WIDTH)),width=r.length/n;
    if(!within(width,FIT.width))continue;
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

/** A model's triangles as loaded (positions, normals, texture coordinates). */
interface Shape{positions:Float32Array|number[];normals:Float32Array|number[];uvs:Float32Array|number[];indices:ArrayLike<number>}

export class HouseModels{
  private constructor(private readonly scene:Scene,private readonly models:Array<{spec:HouseModelSpec;picture:Texture;shape:Shape;mirrored:Shape}>){}

  /** Loads the models (`lite`: a phone's fewer, smaller copies); any that fail are left out. */
  static async load(scene:Scene,lite:boolean):Promise<HouseModels>{
    const specs=lite?HOUSE_MODELS.slice(0,HOUSE_MODELS_ON_A_PHONE):HOUSE_MODELS;
    const containers=new Map<string,ReturnType<typeof loadModel>>();
    const pack=await openSealedPack(housePackUrl(lite));
    if(!pack)return new HouseModels(scene,[]);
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
      // The picture as plain colours, top row first (as the model's texture coordinates count). Loaded here and not
      // from inside the model: a model's own picture is decoded for a different kind of material and drew too dark.
      const picture=await new Promise<Texture|null>(done=>{
        const t:Texture=new Texture(pictureUrl,scene,false,false,Texture.TRILINEAR_SAMPLINGMODE,()=>done(t),()=>done(null));
        t.anisotropicFilteringLevel=4;
      });
      if(!picture)return null;
      return {spec,picture,shape:a,mirrored:b};
    }));
    // (All or none: the plan picks a model by number, so a gap would shift every house's look between loads.)
    return new HouseModels(scene,loaded.every(m=>m!==null)?loaded as NonNullable<typeof loaded[number]>[]:[]);
  }

  get count():number{return this.models.length}

  /**
   * A material per model, for one place's houses: its own copy of each picture (the same picture in memory), because
   * a place's world is thrown away with its materials and their pictures when another place is opened.
   */
  materials():StandardMaterial[]{
    return this.models.map(model=>{
      const material=new StandardMaterial(`house-${model.spec.id}`,this.scene);
      // The picture is the house's own colours, so no tint; a wall is drawn from outside only.
      material.diffuseTexture=model.picture.clone();
      // (The pictures are photographs taken in dull light: lifted to sit with the scene's drawn brick in sunshine.)
      material.diffuseColor=new Color3(HOUSE_LIFT,HOUSE_LIFT,HOUSE_LIFT);
      material.specularColor=new Color3(.04,.04,.04);
      material.backFaceCulling=true;
      return material;
    });
  }

  /** One mesh per model for these houses (a section of the street), under `parent`, drawn with `materials()`. */
  build(name:string,placements:readonly HousePlacement[],parent:TransformNode,materials:readonly StandardMaterial[]):Mesh[]{
    const meshes:Mesh[]=[];
    this.models.forEach((model,index)=>{
      const mine=placements.filter(p=>p.model===index);
      if(mine.length===0)return;
      // (Sized once and filled: a section can hold hundreds of houses, and growing lists that long stalls a phone.)
      let points=0,corners=0;
      for(const p of mine){const s=p.mirrored?model.mirrored:model.shape;points+=s.positions.length/3;corners+=s.indices.length}
      const positions=new Float32Array(points*3),normals=new Float32Array(points*3),uvs=new Float32Array(points*2),indices=new Uint32Array(corners);
      let base=0,at=0;
      for(const p of mine){
        const s=p.mirrored?model.mirrored:model.shape;
        // The model's +Z along `out`, its +X to the left of that (a turn about the vertical; right-handed).
        const c=p.out.z,sn=p.out.x,front=model.spec.front;
        for(let i=0;i<s.positions.length;i+=3){
          const x=s.positions[i]!*p.sx,y=s.positions[i+1]!*p.sy,z=(s.positions[i+2]!-front)*p.sz,o=base*3+i;
          positions[o]=p.x+x*c+z*sn;positions[o+1]=p.y+y;positions[o+2]=p.z-x*sn+z*c;
          // (Normals of a stretched shape: scaled by the inverse, then to unit length.)
          let nx=s.normals[i]!/p.sx,ny=s.normals[i+1]!/p.sy,nz=s.normals[i+2]!/p.sz;
          const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
          normals[o]=nx*c+nz*sn;normals[o+1]=ny;normals[o+2]=-nx*sn+nz*c;
        }
        uvs.set(s.uvs,base*2);
        // (Each triangle's corners in the opposite order: the scene's own meshes face the other way round from a
        // loaded model's.)
        for(let i=0;i<s.indices.length;i+=3){indices[at++]=base+s.indices[i]!;indices[at++]=base+s.indices[i+2]!;indices[at++]=base+s.indices[i+1]!}
        base+=s.positions.length/3;
      }
      const mesh=new Mesh(`${name}-${model.spec.id}`,this.scene);
      const data=new VertexData();
      data.positions=positions;data.normals=normals;data.uvs=uvs;data.indices=indices;
      data.applyToMesh(mesh,false);
      mesh.material=materials[index]!;
      mesh.parent=parent;
      mesh.isPickable=false;
      mesh.receiveShadows=true;
      mesh.freezeWorldMatrix();
      mesh.doNotSyncBoundingInfo=true;
      meshes.push(mesh);
    });
    return meshes;
  }
}
