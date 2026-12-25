import {packed} from './packed';
import {Mesh,Color3,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import type {Location,Vec2} from '../contracts';
import {areaOf,insidePolygon} from './roadGeometry';
import {bayArrows,bayLines,baysOf} from './carParks';
import {CellStream,type StreamRange} from './cellStream';
import type {Sea} from './sea';
import {mapWorldUVs,texture,type SurfaceKind} from './surfaces';
import {clipToSquare,plainer,signedArea,triangulate} from './polygons';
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
  meadow:{on:'grass',tints:[[1.1,1.11,.89],[1.03,1.08,.88],[1.13,1.12,.91]]},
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
  verge:{on:'verge',tints:[[1,1.05,.92]]}
};
const ORDER=Object.keys(LOOK) as Kind[];
/** Which of its kind's colours an area has. */
const tintOf=(a:Location['areas'][number]):RGB=>{const {tints}=LOOK[a.kind],o=a.like??a.polygon[0]!;return tints[Math.abs(Math.round(o.x*7.3+o.z*3.1))%tints.length]!};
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

const sum=(rings:readonly Vec2[][])=>rings.reduce((s,r)=>s+areaOf(r),0);

/** A piece of ground: a polygon with no inside corners, its height and colour. */
interface Piece{ring:readonly Vec2[];y:number;colour:RGB;
  /** Where the colour changes across the piece: what it is at each corner. */
  colours?:RGB[]}

/** The open ground's own green (the photo as it is), and how wide the change to it is along the edge of an area (metres): as wide
 * as `wide` at most, uneven, a new width every `step`; an outline of more corners than `most` is left as it is. */
const OPEN_GROUND:RGB=[1,1,1],EDGE:Partial<Record<Kind,number>>={field:1.4,meadow:3.4,wood:3.4,green:3},STEP=20,MOST=200,FAR=12;
const mixed=(a:RGB,b:RGB,t:number):RGB=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/** The outline drawn in from its edge, and the strip between the two, four corners to a piece; null where it is too thin for one. */
export function softEdge(outline:readonly Vec2[],wide:number):{inside:Vec2[][];strip:Array<readonly [Vec2,Vec2,Vec2,Vec2]>}|null{
  const tidy=plainer(outline,.35);
  if(tidy.length<3||tidy.length>MOST)return null;
  const turn=signedArea(tidy)<0?-1:1,outer=tidy.flatMap((a,i)=>{
    const b=tidy[(i+1)%tidy.length]!,n=Math.max(1,Math.min(12,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/STEP)));
    return Array.from({length:n},(_,k)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}));
  });
  // (Narrower where the far side is near.)
  const room=outer.map((p,i)=>{
    let d=Infinity;
    const n=outer.length;
    for(let k=0;k<n;k++){
      if(k===i||(k+1)%n===i)continue;
      const a=outer[k]!,b=outer[(k+1)%n]!;
      // (Too far off to matter.)
      if(a.x>p.x+FAR&&b.x>p.x+FAR||a.x<p.x-FAR&&b.x<p.x-FAR||a.z>p.z+FAR&&b.z>p.z+FAR||a.z<p.z-FAR&&b.z<p.z-FAR)continue;
      const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
      // (An edge that goes on from this one, round a corner, is no far side.)
      const next=k===(i+1)%n||(k+2)%n===i,e=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
      d=Math.min(d,next?e*1.6:e);
    }
    return d*.34;
  });
  for(const share of [1,.5,.2]){
    const inner=outer.map((p,i)=>{
      const a=outer[(i+outer.length-1)%outer.length]!,b=outer[(i+1)%outer.length]!,la=Math.hypot(p.x-a.x,p.z-a.z)||1,lb=Math.hypot(b.x-p.x,b.z-p.z)||1;
      const n1={x:-(p.z-a.z)/la*turn,z:(p.x-a.x)/la*turn},n2={x:-(b.z-p.z)/lb*turn,z:(b.x-p.x)/lb*turn},over=Math.max(.45,1+n1.x*n2.x+n1.z*n2.z);
      const w=Math.min(room[i]!,wide*(.6+.4*(.5+.5*Math.sin(p.x*.71+p.z*1.13))))*share/over;
      return {x:p.x+(n1.x+n2.x)*w,z:p.z+(n1.z+n2.z)*w};
    });
    const strip=outer.map((a,i)=>{const j=(i+1)%outer.length;return [a,outer[j]!,inner[j]!,inner[i]!] as const});
    // (Whole only where the strip nowhere folds over itself: what it and the inside cover is what the outline does.)
    const all=Math.abs(signedArea(tidy)),in_=signedArea(inner)*turn;
    if(!(in_>0&&strip.every(q=>convex(q,turn))&&inner.every(p=>insidePolygon(p,tidy))))continue;
    const inside=triangles(inner);
    if(Math.abs(sum(inside)+strip.reduce((n,q)=>n+areaOf(q),0)-all)<all*.002+.05)return {inside,strip};
  }
  return null;
}
const convex=(q:readonly Vec2[],turn:number)=>q.every((b,i)=>{const a=q[(i+q.length-1)%q.length]!,c=q[(i+1)%q.length]!;return ((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x))*turn>=-1e-6});
/** The colour in a piece of the strip: the open ground's at the outline, `tint` where the inside begins. */
const across=([a,b,c,d]:readonly [Vec2,Vec2,Vec2,Vec2],tint:RGB)=>{
  const from=(p:Vec2,q:Vec2)=>{const l=Math.hypot(q.x-p.x,q.z-p.z)||1;return (e:Vec2)=>Math.abs((q.x-p.x)*(e.z-p.z)-(q.z-p.z)*(e.x-p.x))/l},out=from(a,b),in_=from(d,c);
  return (p:Vec2)=>{const o=out(p),i=in_(p);return mixed(OPEN_GROUND,tint,o+i>0?o/(o+i):1)};
};
const triangles=(ring:readonly Vec2[])=>{const t=triangulate(ring,true);return t.flatMap((_,i)=>i%3?[]:[[ring[t[i]!]!,ring[t[i+1]!]!,ring[t[i+2]!]!]])};

/**
 * The areas cut into pieces by section and surface. `base`: the open ground's height; `above`: how much higher each kind
 * lies than the one before it. Where the sea is, there is none of them (`sea`: sea.ts).
 */
export function groundPieces(areas:Location['areas'],base:number,above:number,cut=SECTION,sea:Sea|null=null):Map<string,Map<Surface,Piece[]>>{
  const sections=new Map<string,Map<Surface,Piece[]>>();
  const add=(on:Surface,ring:readonly Vec2[],y:number,colour:RGB,at?:(p:Vec2)=>RGB)=>{
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    for(let i=Math.floor(Math.min(...xs)/cut);i*cut<Math.max(...xs);i++)for(let j=Math.floor(Math.min(...zs)/cut);j*cut<Math.max(...zs);j++){
      const part=clipToSquare(ring,i*cut,j*cut,cut);
      if(part.length<3)continue;
      const key=`${Math.floor((i+.5)*cut/SECTION)},${Math.floor((j+.5)*cut/SECTION)}`,here=sections.get(key)??sections.set(key,new Map()).get(key)!;
      (here.get(on)??here.set(on,[]).get(on)!).push({ring:part,y,colour,...(at?{colours:part.map(at)}:{})});
    }
  };
  for(const a of areas){
    const look=LOOK[a.kind],y=base+above*(1+ORDER.indexOf(a.kind)),tint=tintOf(a),wide=EDGE[a.kind],soft=wide?softEdge(a.polygon,wide):null,faces=soft?.inside??triangles(a.polygon);
    for(const q of soft?.strip??[])for(const ring of sea?[q.slice(0,3),[q[0],q[2],q[3]]].flatMap(t=>sea.dry(t)):[q])add(look.on,ring,y,tint,across(q,tint));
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
        for(const [n,q] of p.ring.entries()){positions.push(q.x,p.y,q.z);normals.push(0,1,0);colors.push(...p.colours?.[n]??p.colour,1);uvs.push((q.x*.8-q.z*.6)/TARMAC_REPEAT,(q.x*.6+q.z*.8)/TARMAC_REPEAT)}
        for(let i=1;i+1<p.ring.length;i++)indices.push(k,k+i,k+i+1);
      }
      // (Facing up, whichever way round the outline runs.)
      for(let i=0;i<indices.length;i+=3){
        const [a,b,c]=[indices[i]!*3,indices[i+1]!*3,indices[i+2]!*3];
        if((positions[b]!-positions[a]!)*(positions[c+2]!-positions[a+2]!)-(positions[b+2]!-positions[a+2]!)*(positions[c]!-positions[a]!)<0){const t=indices[i+1]!;indices[i+1]=indices[i+2]!;indices[i+2]=t}
      }
      const data=new VertexData(),mesh=new Mesh(`${NAME(on)}-${key}`,scene);
      data.positions=positions;data.normals=normals;data.colors=colors;data.uvs=uvs;data.indices=indices;
      packed(data).applyToMesh(mesh,true);
      if(on==='grass'||on==='paving'||on==='verge')mapWorldUVs(mesh,PHOTO[on]);
      mesh.material=materials.get(on)!;mesh.parent=parent;mesh.receiveShadows=on!=='water';mesh.isPickable=false;
      meshes.push(mesh);
      yield;
    }
    return meshes;
  },range);
}
