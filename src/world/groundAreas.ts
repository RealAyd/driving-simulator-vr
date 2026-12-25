import {Mesh,Color3,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import type {Location,Vec2} from '../contracts';
import {areaOf} from './roadGeometry';
import {bayArrows,bayLines,baysOf} from './carParks';
import {CellStream,type StreamRange} from './cellStream';
import type {Sea} from './sea';
import {mapWorldUVs,texture,type SurfaceKind} from './surfaces';
import {triangulate} from './polygons';
import type {RGB} from './streetscapeMesh';
import {waterMaterial} from './water';

/**
 * What lies on the ground between the roads and the buildings (location.areas): car parks with their spaces marked out,
 * yards and squares, the paving in front of shops, lawns and playing fields, fields, woods and water; the photos the
 * roads use, coloured for each. Drawn in sections near the car, each surface of a section one draw call.
 */
type Kind=Location['areas'][number]['kind'];
type Surface='grass'|'tarmac'|'paving'|'plain'|'water'|'verge';
/** What each kind is made of and its colour there (times the photo's; for 'plain', the colour itself): one of `tints`, by
 * where it is. In the order they lie, the lowest first. (A ploughed field is a dull brown, stubble a pale straw: with less
 * blue in them they came out as orange as brick, Chester 1.) */
const LOOK:Record<Kind,{on:Surface;tints:readonly RGB[]}>={
  field:{on:'grass',tints:[[1.72,1.5,1.55],[1.16,.92,1.14],[1.08,1.08,.88],[1.5,1.4,1.3]]},
  meadow:{on:'grass',tints:[[1.16,1.14,.88],[1.05,1.1,.86],[1.22,1.15,.9]]},
  wood:{on:'grass',tints:[[.84,.8,.66]]},
  green:{on:'grass',tints:[[1,1.07,.9]]},
  grass:{on:'grass',tints:[[1,1.1,.92]]},
  garden:{on:'grass',tints:[[1.02,1.18,.9],[.95,1.08,.88],[1.12,1.18,.95]]},
  pitch:{on:'grass',tints:[[1.02,1.14,.9]]},
  yard:{on:'tarmac',tints:[[1.22,1.2,1.15],[1.08,1.07,1.05],[1.35,1.31,1.22]]},
  parking:{on:'tarmac',tints:[[1,1,1.01],[1.12,1.1,1.07]]},
  access:{on:'tarmac',tints:[[1.15,1.13,1.1]]},
  street:{on:'tarmac',tints:[[1,1,1]]},
  paved:{on:'paving',tints:[[1,1,1],[1.05,1,.94],[.94,.93,.92]]},
  sand:{on:'plain',tints:[[.78,.69,.5]]},
  water:{on:'water',tints:[[1,1,1]]},
  verge:{on:'verge',tints:[[1,1.07,.9],[1.06,1.1,.9],[.96,1.03,.86]]}
};
const ORDER=Object.keys(LOOK) as Kind[];
/** Which of its kind's colours an area has. */
const tintOf=(a:Location['areas'][number]):RGB=>{const {tints}=LOOK[a.kind],o=a.polygon[0]!;return tints[Math.abs(Math.round(o.x*7.3+o.z*3.1))%tints.length]!};
/** The middle colour of the grass photo (0 to 1), and what a field comes out as: the photo times its colour. */
const GRASS_PHOTO:RGB=[.42,.46,.29];
export const fieldPaint=(a:Location['areas'][number]):RGB=>tintOf(a).map((v,i)=>v*GRASS_PHOTO[i]!) as [number,number,number];
const PHOTO:Record<Exclude<Surface,'plain'|'water'>,SurfaceKind>={grass:'grass',verge:'grass',tarmac:'asphalt',paving:'paving'};
/** How far each surface is pushed back in depth, so that far off, where a centimetre of height no longer tells, the ones
 * above still show over it and the roads over them all. The open ground: buildWorld.ts. */
const BEHIND:Record<Surface,number>={grass:3,tarmac:2,paving:1,plain:1,water:1,verge:1};
export const GROUND_BEHIND=4;

const SECTION=200;
/** On hills: pieces no larger than this follow the ground (metres). */
const ON_HILLS=20;
const LINES:RGB=[.86,.86,.84];
/** A yard is wide open: the road's photo is laid larger there (metres) and turned, or its repeats would show. */
const TARMAC_REPEAT=7.3;

/** The part of a triangle (or any polygon with no inside corners) inside a square. */
export function clipToSquare(ring:readonly Vec2[],x0:number,z0:number,size:number):Vec2[]{
  let p=[...ring];
  for(const [axis,at,keep] of [['x',x0,1],['x',x0+size,-1],['z',z0,1],['z',z0+size,-1]] as const){
    const out:Vec2[]=[];
    p.forEach((a,i)=>{
      const b=p[(i+1)%p.length]!,da=(a[axis]-at)*keep,db=(b[axis]-at)*keep;
      if(da>=0)out.push(a);
      if(da>=0!==db>=0){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})}
    });
    p=out;
    if(p.length<3)return [];
  }
  return p;
}

const sum=(rings:readonly Vec2[][])=>rings.reduce((s,r)=>s+areaOf(r),0);

/** A piece of ground: a polygon with no inside corners, its height and colour. */
interface Piece{ring:readonly Vec2[];y:number;colour:RGB}

/**
 * The areas cut into pieces by section and surface. `base`: the open ground's height; `above`: how much higher each kind
 * lies than the one before it. Where the sea is, there is none of them (`sea`: sea.ts).
 */
export function groundPieces(areas:Location['areas'],base:number,above:number,cut=SECTION,sea:Sea|null=null):Map<string,Map<Surface,Piece[]>>{
  const sections=new Map<string,Map<Surface,Piece[]>>();
  const add=(on:Surface,ring:readonly Vec2[],y:number,colour:RGB)=>{
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    for(let i=Math.floor(Math.min(...xs)/cut);i*cut<Math.max(...xs);i++)for(let j=Math.floor(Math.min(...zs)/cut);j*cut<Math.max(...zs);j++){
      const part=clipToSquare(ring,i*cut,j*cut,cut);
      if(part.length<3)continue;
      const key=`${Math.floor((i+.5)*cut/SECTION)},${Math.floor((j+.5)*cut/SECTION)}`,here=sections.get(key)??sections.set(key,new Map()).get(key)!;
      (here.get(on)??here.set(on,[]).get(on)!).push({ring:part,y,colour});
    }
  };
  for(const a of areas){
    const look=LOOK[a.kind],y=base+above*(1+ORDER.indexOf(a.kind)),tint=tintOf(a),tris=triangulate(a.polygon);
    const faces=tris.flatMap((_,i)=>i%3?[]:[[a.polygon[tris[i]!]!,a.polygon[tris[i+1]!]!,a.polygon[tris[i+2]!]!]]);
    if(!sea)for(const t of faces)add(look.on,t,y,tint);
    else{
      const parts=faces.flatMap(t=>sea.dry(t));
      // (A river that runs into the sea, or a beach by it, is the sea's own: not a strip of it left along the bank.)
      if((a.kind==='water'||a.kind==='sand')&&sum(parts)<.6*sum(faces))continue;
      for(const p of parts)add(look.on,p,y,tint);
    }
    if(a.kind==='parking'){const bays=baysOf(a.polygon);for(const line of [...bayLines(bays),...bayArrows(a.polygon,bays)])add('plain',line,y+above*4,LINES)}
  }
  return sections;
}

const NAME=(on:Surface)=>`ground-${on}`;
function materialFor(scene:Scene,on:Surface):StandardMaterial{
  const m=on==='water'?waterMaterial(scene,NAME(on)):new StandardMaterial(NAME(on),scene),shine=on==='plain'?.12:.05;
  if(on!=='water')m.specularColor=new Color3(shine,shine,shine);
  if(on!=='plain'&&on!=='water')texture(m,PHOTO[on]);
  m.zOffset=BEHIND[on];m.zOffsetUnits=BEHIND[on]*2;
  return m;
}

/** Lays a place's areas under `parent`. `paved`: its open ground is paving, a little lower; `hills`: it is draped over
 * real ground heights; `range`: only the sections near the car. */
export function layAreas(scene:Scene,areas:Location['areas'],parent:TransformNode,{paved,hills,sea=null}:{paved:boolean;hills:boolean;sea?:Sea|null},range:StreamRange|null):CellStream{
  const sections=groundPieces(areas,paved?-.06:-.02,paved?.0035:.001,hills?ON_HILLS:SECTION,sea),materials=new Map<Surface,StandardMaterial>();
  // (All at once, not with the first section to need one: the rain and the night darken what is there when they come.)
  for(const here of sections.values())for(const on of here.keys())if(!materials.has(on))materials.set(on,materialFor(scene,on));
  parent.onDisposeObservable.addOnce(()=>{for(const m of materials.values())m.dispose()});
  return new CellStream(SECTION,sections.keys(),function*(key){
    const meshes:Mesh[]=[];
    for(const [on,pieces] of sections.get(key)!){
      const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[],indices:number[]=[];
      for(const p of pieces){
        const k=positions.length/3;
        for(const q of p.ring){positions.push(q.x,p.y,q.z);normals.push(0,1,0);colors.push(...p.colour,1);uvs.push((q.x*.8-q.z*.6)/TARMAC_REPEAT,(q.x*.6+q.z*.8)/TARMAC_REPEAT)}
        for(let i=1;i+1<p.ring.length;i++)indices.push(k,k+i,k+i+1);
      }
      // (Facing up, whichever way round the outline runs.)
      for(let i=0;i<indices.length;i+=3){
        const [a,b,c]=[indices[i]!*3,indices[i+1]!*3,indices[i+2]!*3];
        if((positions[b]!-positions[a]!)*(positions[c+2]!-positions[a+2]!)-(positions[b+2]!-positions[a+2]!)*(positions[c]!-positions[a]!)<0){const t=indices[i+1]!;indices[i+1]=indices[i+2]!;indices[i+2]=t}
      }
      const data=new VertexData(),mesh=new Mesh(`${NAME(on)}-${key}`,scene);
      data.positions=positions;data.normals=normals;data.colors=colors;data.uvs=uvs;data.indices=indices;
      data.applyToMesh(mesh,true);
      if(on==='grass'||on==='paving'||on==='verge')mapWorldUVs(mesh,PHOTO[on]);
      mesh.material=materials.get(on)!;mesh.parent=parent;mesh.receiveShadows=on!=='water';mesh.isPickable=false;
      meshes.push(mesh);
      yield;
    }
    return meshes;
  },range);
}
