import {Color3,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {Texture} from '@babylonjs/core/Materials/Textures/texture';
import {versioned} from '../assets/versioned';
import type {Vec2} from '../contracts';
import {loadModel} from '../assets/models';
import type {StreetLayout} from './streetscape';
import {insidePolygon} from './roadGeometry';
import type {TownBuilding} from './townscape';
import {hashOf,rectangle} from './houseModels';

/**
 * The owner's London street kit (content/assets/register.json, tools/assets/build-london-starter.mjs): a corner pub
 * and a restaurant on small shop plots, a Victorian house among the homes, and furniture where a street has it: an
 * A-board, planters, a bench, a cafe table and chairs or a market stall outside shops, and a swing and seesaw in a park.
 * Scenery only: the buildings keep the colliders of the outlines they stand on, and the furniture has none.
 *
 * Models are in metres, standing on y=0, centred across their width, coloured per point. A building's front wall is
 * at z=0 and faces +Z; a prop is centred on its footprint.
 */
export const KIT={
  'victorian-house':{width:5.12,depth:10.38,eaves:6.2},
  restaurant:{width:5.1,depth:7.52,eaves:6.4},
  'corner-pub':{width:5.64,depth:7.52,eaves:9.6},
  bench:{width:1.8,depth:.62,eaves:0},
  planter:{width:.88,depth:.4,eaves:0},
  'a-board':{width:.71,depth:.6,eaves:0},
  'cafe-table':{width:.76,depth:.76,eaves:0},
  'cafe-chair':{width:.42,depth:.42,eaves:0},
  'market-stall':{width:2.5,depth:1.45,eaves:0},
  swing:{width:3.4,depth:2.03,eaves:0},
  seesaw:{width:2.92,depth:.4,eaves:0}
} as const;
export type KitId=keyof typeof KIT;
export const kitUrl=(id:KitId,lite:boolean)=>`assets/licensed/london-starter/${id}${lite?'-lite':''}.glb`;

/** One model at `x,z` (a building: the middle of its front wall), its +Z along `out`. */
export interface KitPlacement{model:KitId;x:number;y:number;z:number;out:Vec2;sx:number;sy:number;sz:number}
export interface KitPlan{
  placements:KitPlacement[];
  /** Ids of the buildings (townscape) a kit building stands in for: not drawn, and their drawn signs left out. */
  replaced:Set<string>;
}
/** What the ground is at a point (roadGeometry's surfaceAt): furniture keeps off a carriageway and stands on a footway. */
export type GroundAt=(x:number,z:number)=>{kind:string;height:number}|null;

const FOOD_NAME=/(restaurant|caf[eé]|kitchen|grill|pizza|curry|tandoori|bistro|diner|kebab|brasserie|trattoria)/i;
const PUB_NAME=/\b(arms|inn|tavern|pub|head|crown|bell|lion|swan|plough|anchor|oak)\b/i;
const FIT={house:{width:[4.2,6.6],depth:[7,14]},shop:{width:[4.2,7.6],depth:[6,13]}} as const;
const within=(v:number,[lo,hi]:readonly [number,number])=>v>=lo&&v<=hi;
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
/** One Victorian row in this many home plots (the terraced house models take the rest: houseModels.ts). */
const VICTORIAN_ONE_IN=30;

function polygonArea(ring:readonly Vec2[]):number{
  let a=0;
  for(let i=0;i<ring.length;i++){const p=ring[i]!,q=ring[(i+1)%ring.length]!;a+=p.x*q.z-q.x*p.z}
  return Math.abs(a)/2;
}
const centroid=(ring:readonly Vec2[]):Vec2=>({x:ring.reduce((n,p)=>n+p.x,0)/ring.length,z:ring.reduce((n,p)=>n+p.z,0)/ring.length});

/** Where the kit goes. The same place always gets the same kit (choices come from each building's id). */
/** `lite` (a phone): no Victorian rows, the costliest part of the kit; those plots keep the terraced houses. */
export function planStreetKit(layout:StreetLayout|null,ground:GroundAt=()=>null,lite=false):KitPlan{
  const plan:KitPlan={placements:[],replaced:new Set()};
  const town=layout?.town;
  if(!town)return plan;
  const building=(model:'victorian-house'|'restaurant'|'corner-pub',t:TownBuilding,front:Vec2,out:Vec2,width:number,depth:number)=>
    plan.placements.push({model,x:front.x,y:t.y,z:front.z,out,sx:width/KIT[model].width,sy:clamp(t.height/KIT[model].eaves,.85,1.1),sz:depth/KIT[model].depth});
  /** Furniture `s` metres along a wall from its start and `off` metres in front of it, facing `facing` (default: out). */
  const prop=(model:KitId,t:TownBuilding,wall:{a:Vec2;b:Vec2;out:Vec2},s:number,off:number,facing:Vec2=wall.out)=>{
    const len=Math.hypot(wall.b.x-wall.a.x,wall.b.z-wall.a.z),k=s/len;
    const x=wall.a.x+(wall.b.x-wall.a.x)*k+wall.out.x*off,z=wall.a.z+(wall.b.z-wall.a.z)*k+wall.out.z*off;
    const reach=KIT[model].depth/2+.3;
    // (Its own spot and its outer edge: nothing stands in, or pokes into, a carriageway.)
    const here=ground(x,z),edge=ground(x+wall.out.x*reach,z+wall.out.z*reach);
    if(here?.kind==='carriageway'||edge?.kind==='carriageway')return false;
    plan.placements.push({model,x,y:here?.height??t.y,z,out:facing,sx:1,sy:1,sz:1});
    return true;
  };

  for(const t of town.buildings){
    const h=hashOf(t.id);
    let shop:'restaurant'|'corner-pub'|null=null;
    // Shop walls on the street: a small plain plot becomes the pub (a mapped pub by its name, or one other shop in
    // six) or the restaurant (a mapped place to eat by its name, or two other shops in six). Larger shops, and the
    // rest of the small ones, keep their own fronts and signs.
    const fronts=t.walls.map((w,i)=>({w,i})).filter(({w})=>w.shopfront);
    const pub=!!t.name&&PUB_NAME.test(t.name),food=!!t.name&&FOOD_NAME.test(t.name);
    if(t.use==='shop'||pub){
      // (A phone: half as many of the unnamed ones.)
      const share=lite?12:6;
      const want=pub?'corner-pub':food?'restaurant':h%share===0?'corner-pub':h%share<=2?'restaurant':null;
      const fit=want&&t.levels>=(want==='corner-pub'?2:1)&&t.levels<=(want==='corner-pub'?4:3)
        ?(fronts.length?fronts:t.walls.map((w,i)=>({w,i})).filter(({w})=>w.facesRoad)).map(({i})=>rectangle(t,i)).find(r=>r&&within(r.length,FIT.shop.width)&&within(r.depth,FIT.shop.depth)):null;
      if(fit&&want){
        building(want,t,{x:(fit.a.x+fit.b.x)/2,z:(fit.a.z+fit.b.z)/2},fit.out,fit.length,fit.depth);
        plan.replaced.add(t.id);
        shop=want;
        const along={x:(fit.b.x-fit.a.x)/fit.length,z:(fit.b.z-fit.a.z)/fit.length};
        if(want==='restaurant'){
          // A table and two chairs outside, and its board.
          if(prop('cafe-table',t,fit,fit.length*.72,1.15)){
            prop('cafe-chair',t,fit,fit.length*.72-.62,1.15,along);
            prop('cafe-chair',t,fit,fit.length*.72+.62,1.15,{x:-along.x,z:-along.z});
          }
          prop('a-board',t,fit,fit.length*.2,1.0);
        }else prop('bench',t,fit,fit.length*.75,.5);
      }
    }
    // Outside the other shops: one thing or nothing, by the shop.
    if(!shop&&t.use==='shop'&&fronts.length>0){
      const w=fronts[0]!.w,len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z),pick=hashOf(`${t.id}-kit`)%10;
      if(len>=4){
        if(pick<=2)prop('a-board',t,w,len*.3,.95);
        else if(pick<=4){prop('planter',t,w,.8,.38);prop('planter',t,w,len-.8,.38)}
        else if(pick===5)prop('bench',t,w,len/2,.5);
        else if(pick===6){
          const along={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len};
          if(prop('cafe-table',t,w,len*.7,1.1)){prop('cafe-chair',t,w,len*.7-.62,1.1,along);prop('cafe-chair',t,w,len*.7+.62,1.1,{x:-along.x,z:-along.z})}
        }else if(pick===7&&len>=8)prop('market-stall',t,w,len/2,1.3);
      }
    }
    // Homes: now and then a Victorian row, where the plot suits its deeper plan.
    if(!lite&&t.use==='residential'&&h%VICTORIAN_ONE_IN===0&&t.levels<=3){
      const r=rectangle(t);
      if(r&&within(r.depth,FIT.house.depth)){
        const n=Math.max(1,Math.round(r.length/5.2)),width=r.length/n;
        if(within(width,FIT.house.width)){
          for(let i=0;i<n;i++){const k=(i+.5)/n;building('victorian-house',t,{x:r.a.x+(r.b.x-r.a.x)*k,z:r.a.z+(r.b.z-r.a.z)*k},r.out,width,r.depth)}
          plan.replaced.add(t.id);
        }
      }
    }
  }

  // Parks: a swing and a seesaw in every other one with the room, clear of buildings and roads. Paved squares: stalls.
  const free=(p:Vec2,ring:readonly Vec2[])=>insidePolygon(p,ring)&&ground(p.x,p.z)?.kind!=='carriageway'&&!town.buildings.some(b=>insidePolygon(p,b.ring));
  town.areas.forEach((area,i)=>{
    const size=polygonArea(area.polygon),c=centroid(area.polygon),y=ground(c.x,c.z)?.height??-.02;
    const east={x:1,z:0},south={x:0,z:1};
    if(area.kind==='green'&&size>=400&&i%2===0){
      const spots=[c,{x:c.x+5,z:c.z},{x:c.x-3,z:c.z+4}] as const;
      if(spots.every(p=>free(p,area.polygon))){
        plan.placements.push({model:'swing',x:spots[0].x,y,z:spots[0].z,out:south,sx:1,sy:1,sz:1},
          {model:'seesaw',x:spots[1].x,y,z:spots[1].z,out:east,sx:1,sy:1,sz:1},{model:'bench',x:spots[2].x,y,z:spots[2].z,out:{x:0,z:-1},sx:1,sy:1,sz:1});
      }
    }
    if(area.kind==='street'&&size>=150){
      for(const p of [{x:c.x-1.6,z:c.z},{x:c.x+1.6,z:c.z}])if(free(p,area.polygon))plan.placements.push({model:'market-stall',x:p.x,y,z:p.z,out:south,sx:1,sy:1,sz:1});
    }
  });
  return plan;
}

/** A model's points that share one look: `tile` a tiling picture (brick, stone, slate), or '' for plain colour. */
interface Shape{tile:string;positions:ArrayLike<number>;normals:ArrayLike<number>;colours:ArrayLike<number>;uvs:ArrayLike<number>|null}
/** The pack's tiling pictures, beside the models. */
export const kitTileUrl=(tile:string)=>`assets/licensed/london-starter/tile-${tile}.png`;

export class StreetKit{
  private constructor(private readonly scene:Scene,private readonly shapes:Map<KitId,Shape[]>,private readonly tiles:Map<string,Texture>,readonly lite:boolean){}

  /** Loads the models (`lite`: a phone's simpler copies, plain colours only). All or none, so a place never shows half a kit. */
  static async load(scene:Scene,lite:boolean):Promise<StreetKit|null>{
    const ids=(Object.keys(KIT) as KitId[]).filter(id=>!lite||id!=='victorian-house');
    const loaded=await Promise.all(ids.map(async id=>{
      const container=await loadModel(scene,kitUrl(id,lite));
      const shapes:Shape[]=[];
      for(const mesh of (container?.meshes??[]) as Mesh[]){
        if(mesh.getTotalVertices()===0)continue;
        const tile=/^kit:(.+)$/.exec(mesh.name)?.[1]??'';
        const positions=mesh.getVerticesData(VertexBuffer.PositionKind),normals=mesh.getVerticesData(VertexBuffer.NormalKind),colours=mesh.getVerticesData(VertexBuffer.ColorKind),uvs=tile?mesh.getVerticesData(VertexBuffer.UVKind):null;
        if(!positions||!normals||!colours||(tile&&!uvs))return null;
        shapes.push({tile,positions,normals,colours,uvs});
      }
      return shapes.length?[id,shapes] as const:null;
    }));
    if(!loaded.every(s=>s!==null))return null;
    const shapes=new Map(loaded as Array<readonly [KitId,Shape[]]>);
    // The tiling pictures, loaded as plain colours and not from inside a model (which decodes them for a different
    // kind of material and draws them too dark); top row first, as the models' texture coordinates count.
    const names=[...new Set([...shapes.values()].flat().map(s=>s.tile).filter(Boolean))];
    const tiles=await Promise.all(names.map(name=>new Promise<Texture|null>(done=>{
      const t:Texture=new Texture(versioned(kitTileUrl(name)),scene,false,false,Texture.TRILINEAR_SAMPLINGMODE,()=>done(t),()=>done(null));
      t.anisotropicFilteringLevel=4;
    })));
    if(!tiles.every(t=>t!==null))return null;
    return new StreetKit(scene,shapes,new Map(names.map((n,i)=>[n,tiles[i]!])),lite);
  }

  /**
   * The materials one place's kit is drawn with, by look: '' the plain one (the colours are in the points), and one
   * for each tiling picture, with its own copy of the picture (leaving a place frees its materials and pictures).
   */
  materials():Map<string,StandardMaterial>{
    const make=(tile:string)=>{
      const m=new StandardMaterial(`street-kit${tile?`-${tile}`:''}`,this.scene);
      // (The plain colours lifted a little: flat, they read dull beside the photographed brick of the houses around.)
      m.diffuseColor=tile?new Color3(1,1,1):new Color3(1.3,1.3,1.3);
      if(tile)m.diffuseTexture=this.tiles.get(tile)!.clone();
      m.specularColor=new Color3(.04,.04,.04);
      // (Seen from both sides: a restaurant's awning is one sheet, and a driver looks down on it.)
      m.backFaceCulling=false;m.twoSidedLighting=true;
      return m;
    };
    return new Map(['',...this.tiles.keys()].map(tile=>[tile,make(tile)]));
  }

  /** These placements (a section of the street) as one mesh for each look, under `parent`. */
  build(name:string,placements:readonly KitPlacement[],parent:TransformNode,materials:Map<string,StandardMaterial>):Mesh[]{
    const meshes:Mesh[]=[];
    for(const [tile,material] of materials){
      let points=0;
      for(const p of placements)for(const s of this.shapes.get(p.model)!)if(s.tile===tile)points+=s.positions.length/3;
      if(points===0)continue;
      const positions=new Float32Array(points*3),normals=new Float32Array(points*3),colours=new Float32Array(points*4),indices=new Uint32Array(points),uvs=tile?new Float32Array(points*2):null;
      let base=0;
      for(const p of placements)for(const s of this.shapes.get(p.model)!){
        if(s.tile!==tile)continue;
        const n=s.positions.length/3,stride=s.colours.length/n;
        // The model's +Z along `out`, its +X to the left of that (a turn about the vertical; right-handed).
        const c=p.out.z,sn=p.out.x;
        for(let i=0;i<n;i++){
          const x=s.positions[i*3]!*p.sx,y=s.positions[i*3+1]!*p.sy,z=s.positions[i*3+2]!*p.sz,o=(base+i)*3;
          positions[o]=p.x+x*c+z*sn;positions[o+1]=p.y+y;positions[o+2]=p.z-x*sn+z*c;
          let nx=s.normals[i*3]!/p.sx,ny=s.normals[i*3+1]!/p.sy,nz=s.normals[i*3+2]!/p.sz;
          const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
          normals[o]=nx*c+nz*sn;normals[o+1]=ny;normals[o+2]=-nx*sn+nz*c;
          const k=(base+i)*4;
          colours[k]=s.colours[i*stride]!;colours[k+1]=s.colours[i*stride+1]!;colours[k+2]=s.colours[i*stride+2]!;colours[k+3]=1;
          if(uvs){uvs[(base+i)*2]=s.uvs![i*2]!;uvs[(base+i)*2+1]=s.uvs![i*2+1]!}
        }
        // (Triangle by triangle, corners in the opposite order: the scene's own meshes face the other way round from
        // a loaded model's.)
        for(let i=0;i<n;i+=3){indices[base+i]=base+i;indices[base+i+1]=base+i+2;indices[base+i+2]=base+i+1}
        base+=n;
      }
      const mesh=new Mesh(tile?`${name}-${tile}`:name,this.scene);
      const data=new VertexData();
      data.positions=positions;data.normals=normals;data.colors=colours;data.indices=indices;
      if(uvs)data.uvs=uvs;
      data.applyToMesh(mesh,false);
      mesh.material=material;
      mesh.hasVertexAlpha=false;
      mesh.parent=parent;
      mesh.isPickable=false;
      mesh.receiveShadows=true;
      mesh.freezeWorldMatrix();
      mesh.doNotSyncBoundingInfo=true;
      meshes.push(mesh);
    }
    return meshes;
  }
}
