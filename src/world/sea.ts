import {packed} from './packed';
import {Color3,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {headingFromDirection,type Block,type Location,type Vec2} from '../contracts';
import {insidePolygon,roadsChanged} from './roadGeometry';
import {GROUND_BEHIND} from './groundAreas';
import type {StreetLayout} from './streetscape';
import {clipToSquare,triangulate} from './polygons';
import {macroTexture,mapWorldUVs,texture} from './surfaces';
import {waterMaterial} from './water';

/**
 * The sea round a place, with its tidal rivers, harbours, beaches and piers (public/sea/, made by tools/centres/real/sea.py,
 * which describes the file). The open ground is cut away there and drops to the water: a wall where people built up to it,
 * rock elsewhere, a slope of sand where there is a beach. What cars drive on stays as it is, on land or on a deck.
 */
export interface SeaPack{
  version:1;cell:number;
  /** The water's height, decimetres below the ground. */
  level:number;
  x0:number;z0:number;cols:number;rows:number;grid:string;
  rings:Array<[number,Top,string,number[]]>;
  sand:Array<[number,number[],number[]]>;
}
type Top='L'|'Q'|'D'|'P';
interface Ring{what:Top;edges:string;ring:Vec2[];
  /** Its triangles, three corners each (worked out in the file's whole numbers, as sea.py checks them). */
  readonly tris:number[]}
const cut=(flat:readonly number[])=>triangulate(Array.from({length:flat.length/2},(_,i)=>({x:flat[i*2]!,z:flat[i*2+1]!})));

export class Sea{
  /** One letter a square: L land, S sea, M some of each. */
  readonly squares:string;
  private readonly at=new Map<number,Ring[]>();
  readonly level:number;

  constructor(readonly pack:SeaPack){
    this.squares=pack.grid.replace(/([LSM])(\d+)/g,(_,c:string,n:string)=>c.repeat(+n));
    if(this.squares.length!==pack.cols*pack.rows)throw new Error('Sea: the squares do not fill the map');
    this.level=-pack.level/10;
    for(const [k,what,edges,p] of pack.rings){
      const c=this.corner(k),ring=edges.split('').map((_,i)=>({x:c.x+p[i*2]!/10,z:c.z+p[i*2+1]!/10}));
      (this.at.get(k)??this.at.set(k,[]).get(k)!).push({what,edges,ring,tris:cut(p)});
    }
  }

  /** The north-west corner of a square. */
  corner(k:number,size=this.pack.cell,cols=this.pack.cols):Vec2{return {x:this.pack.x0+k%cols*size,z:this.pack.z0+Math.floor(k/cols)*size}}
  private squareAt(x:number,z:number):number{
    const {x0,z0,cell,cols,rows}=this.pack,i=Math.floor((x-x0)/cell),j=Math.floor((z-z0)/cell);
    return i<0||j<0||i>=cols||j>=rows?-1:j*cols+i;
  }
  rings():Iterable<[number,Ring[]]>{return this.at}

  /** What is under a point: L land (a quay too), D a road's deck, P a pier; null: water, or a beach. (All land beyond the map.) */
  ground(x:number,z:number):Top|null{
    const k=this.squareAt(x,z),c=k<0?'L':this.squares[k];
    if(c==='L')return 'L';
    return this.at.get(k)?.find(r=>r.what!=='Q'&&insidePolygon({x,z},r.ring))?.what??null;
  }
  readonly land=(p:Vec2):boolean=>this.ground(p.x,p.z)==='L';

  /** The parts of a triangle (or any polygon with no inside corners) that lie on the ground or a deck. */
  dry(ring:readonly Vec2[]):Vec2[][]{
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z),{cell,x0,z0}=this.pack,out:Vec2[][]=[];
    const i0=Math.floor((Math.min(...xs)-x0)/cell),i1=Math.floor((Math.max(...xs)-x0)/cell),j0=Math.floor((Math.min(...zs)-z0)/cell),j1=Math.floor((Math.max(...zs)-z0)/cell);
    let wet=false;
    for(let j=j0;j<=j1&&!wet;j++)for(let i=i0;i<=i1;i++){const k=this.squareAt(x0+(i+.5)*cell,z0+(j+.5)*cell);if(k>=0&&this.squares[k]!=='L'){wet=true;break}}
    if(!wet)return [[...ring]];
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const k=this.squareAt(x0+(i+.5)*cell,z0+(j+.5)*cell),c=k<0?'L':this.squares[k];
      if(c==='S')continue;
      const part=clipToSquare(ring,x0+i*cell,z0+j*cell,cell);
      if(part.length<3)continue;
      if(c==='L'){out.push(part);continue}
      for(const r of this.at.get(k)??[])if(r.what!=='Q')for(let q=0;q<r.tris.length;q+=3){const p=clipToTriangle(part,[r.ring[r.tris[q]!]!,r.ring[r.tris[q+1]!]!,r.ring[r.tris[q+2]!]!]);if(p.length>=3)out.push(p)}
    }
    return out;
  }
}

/** The part of a polygon with no inside corners inside a triangle. */
function clipToTriangle(ring:readonly Vec2[],t:readonly Vec2[]):Vec2[]{
  const turn=Math.sign((t[1]!.x-t[0]!.x)*(t[2]!.z-t[0]!.z)-(t[1]!.z-t[0]!.z)*(t[2]!.x-t[0]!.x));
  let p=[...ring];
  for(let e=0;e<3&&p.length>=3;e++){
    const a=t[e]!,b=t[(e+1)%3]!,side=(q:Vec2)=>turn*((b.x-a.x)*(q.z-a.z)-(b.z-a.z)*(q.x-a.x)),out:Vec2[]=[];
    p.forEach((q,i)=>{
      const r=p[(i+1)%p.length]!,dq=side(q),dr=side(r);
      if(dq>=0)out.push(q);
      if(dq>=0!==dr>=0){const k=dq/(dq-dr);out.push({x:q.x+(r.x-q.x)*k,z:q.z+(r.z-q.z)*k})}
    });
    p=out;
  }
  return p;
}

/** Takes what was only made up, or planted, out of the water: houses that fill gaps in the map, trees, woods, hedges and
 * small things (`location` as the map has it, before its streets are laid out). */
export function clearOfSea(location:Location,sea:Sea):void{
  const {land}=sea;
  location.buildings=location.buildings.filter(b=>b.source!=='approximate'||b.footprint.every(land));
  location.trees=location.trees.filter(land);
  location.woods=location.woods.flatMap(w=>{
    const fits=(r:number)=>land(w)&&[0,1,2,3,4,5,6,7].every(k=>land({x:w.x+Math.cos(k*Math.PI/4)*r,z:w.z+Math.sin(k*Math.PI/4)*r}));
    return fits(w.r)?[w]:fits(w.r/2)&&w.r>=4?[{...w,r:w.r/2}]:[];
  });
  location.items=location.items.filter(i=>sea.ground(i.x,i.z)!==null);
  location.boundaries=location.boundaries.flatMap(b=>{
    const out:typeof location.boundaries=[];
    let line:Vec2[]=[];
    const end=()=>{if(line.length>1)out.push({...b,line});line=[]};
    b.line.forEach((p,i)=>{
      const q=b.line[i-1];
      if(!land(p)||q&&!land({x:(p.x+q.x)/2,z:(p.z+q.z)/2}))end();
      if(land(p))line.push(p);
    });
    end();
    return out;
  });
  roadsChanged(location);
}

/** The same for what the streets' layout adds: parked cars, garden trees, walls and paths, containers. */
export function layoutClearOfSea(layout:StreetLayout,sea:Sea):void{
  const {land}=sea,on=(p:Vec2)=>sea.ground(p.x,p.z)!==null,gone=new Set<string>(),spot=(p:Vec2)=>`${p.x.toFixed(2)},${p.z.toFixed(2)}`;
  const keep=<T extends Vec2>(list:T[],ok:(p:Vec2)=>boolean)=>list.filter(p=>ok(p)||(gone.add(spot(p)),false));
  // (A car with all of it on the quay, not only its middle.)
  layout.cars=keep(layout.cars,p=>[[0,0],[2.3,0],[-2.3,0],[0,2.3],[0,-2.3]].every(([x,z])=>on({x:p.x+x!,z:p.z+z!})));
  layout.trees=keep(layout.trees,land);
  layout.items=keep(layout.items,on);
  layout.bins=keep(layout.bins,on);
  layout.strips=layout.strips.filter(s=>land(s.a)&&land(s.b)||(gone.add(spot({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2})),false));
  layout.pads=layout.pads.filter(p=>p.corners.every(on));
  if(gone.size)layout.colliders=layout.colliders.filter(c=>c.kind==='building'||!gone.has(spot(c.position)));
}

/** Something solid along the water's edge: a car stops there, as at any wall. */
export function seaColliders(sea:Sea):Block[]{
  const out:Block[]=[];
  for(const [k,list] of sea.rings())for(const {edges,ring} of list)ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(edges[i]==='0'||l<.02)return;
    const d={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
    // (Just beyond the edge, so that it takes nothing from the ground. Not a 'wall': a short one of those is street furniture.)
    out.push({id:`sea-edge-${k}-${out.length}`,kind:'building',position:{x:(a.x+b.x)/2+d.z*.2,z:(a.z+b.z)/2-d.x*.2},headingDeg:headingFromDirection(d)*180/Math.PI,
      size:{width:.4,depth:l,height:.3},occludes:false,shape:'box'});
  });
  return out;
}

type V3=readonly [number,number,number];
/** Colours of the edge, times a photo of tarmac (its grain does for stone, rock and sand alike). */
const STONE:V3=[1.35,1.29,1.18],COPING:V3=[1.75,1.7,1.6],ROCK:V3=[.95,.9,.82],WEED:V3=[.5,.55,.42],DECK:V3=[1.45,1.43,1.38],TIMBER:V3=[1.25,1.08,.88],DRY:V3=[2.35,2.05,1.55],DAMP:V3=[1.6,1.36,1.02];
/** How far the rock runs out into the water, and how far a deck's side hangs down (metres). */
const ROCK_OUT=2.6,FASCIA=.7,PARAPET=1;
/** Metres covered by one repeat of the grain. */
const GRAIN=5.3;

/** Open faces in one list, each with its own corners. */
class Faces{
  readonly positions:number[]=[];readonly normals:number[]=[];readonly colors:number[]=[];readonly uvs:number[]=[];readonly indices:number[]=[];
  /** A flat face, seen from the side `n` points to; `colours`: one for all of it, or one a corner. */
  add(corners:readonly V3[],n:V3,colours:V3|readonly V3[]):void{
    const k=this.positions.length/3,l=Math.hypot(...n)||1,each=typeof colours[0]!=='number',up=Math.abs(n[1])/l>.4;
    corners.forEach((p,i)=>{
      this.positions.push(...p);this.normals.push(n[0]/l,n[1]/l,n[2]/l);this.colors.push(...(each?(colours as readonly V3[])[i]!:colours as V3),1);
      if(up)this.uvs.push((p[0]*.8-p[2]*.6)/GRAIN,(p[0]*.6+p[2]*.8)/GRAIN);else this.uvs.push((p[0]+p[2])/GRAIN,p[1]/GRAIN);
    });
    const [a,b,c]=corners as [V3,V3,V3],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]] as const,f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]] as const;
    const facing=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2];
    // (Wound as the areas are: groundAreas.ts.)
    for(let i=1;i+1<corners.length;i++)this.indices.push(k,...(facing<0?[k+i,k+i+1]:[k+i+1,k+i]));
  }
  mesh(name:string,scene:Scene,parent:TransformNode,material:StandardMaterial):Mesh{
    const data=new VertexData(),mesh=new Mesh(name,scene);
    data.positions=this.positions;data.normals=this.normals;data.colors=this.colors;data.uvs=this.uvs;data.indices=this.indices;
    packed(data).applyToMesh(mesh);
    mesh.material=material;mesh.parent=parent;mesh.isPickable=false;mesh.receiveShadows=true;mesh.freezeWorldMatrix();
    return mesh;
  }
}

const mix=(a:V3,b:V3,t:number):V3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/** The open ground of a place by the sea, cut away where the water and the beaches are (in place of the flat plane). */
export function seaGround(scene:Scene,sea:Sea,y:number,material:StandardMaterial,surface:'grass'|'paving'):Mesh{
  const {cell,cols,rows}=sea.pack,positions:number[]=[],indices:number[]=[],corners=new Map<number,number>();
  const corner=(i:number,j:number)=>{
    const key=j*(cols+1)+i;let v=corners.get(key);
    if(v===undefined){v=positions.length/3;corners.set(key,v);positions.push(sea.pack.x0+i*cell,y,sea.pack.z0+j*cell)}
    return v;
  };
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(sea.squares[j*cols+i]==='L'){
    const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1);
    indices.push(a,b,c,a,c,d);
  }
  for(const [,list] of sea.rings())for(const r of list)if(r.what==='L'){
    const k=positions.length/3;
    for(const p of r.ring)positions.push(p.x,y,p.z);
    for(const t of r.tris)indices.push(k+t);
  }
  // (Facing up: as the areas are, groundAreas.ts.)
  for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=[indices[i]!*3,indices[i+1]!*3,indices[i+2]!*3];
    if((positions[b]!-positions[a]!)*(positions[c+2]!-positions[a+2]!)-(positions[b+2]!-positions[a+2]!)*(positions[c]!-positions[a]!)<0){const t=indices[i+1]!;indices[i+1]=indices[i+2]!;indices[i+2]=t}
  }
  const data=new VertexData(),mesh=new Mesh('verge',scene);
  data.positions=positions;data.indices=indices;data.normals=positions.map((_,i)=>i%3===1?1:0);
  data.applyToMesh(mesh);
  mesh.material=material;
  mapWorldUVs(mesh,surface);
  return mesh;
}

/** Where the foot of a piece of rock lies at one end of it, and whether no other piece goes on from there. */
export interface RockEnd{foot:Vec2;open:boolean}
/** The foot of the rock along each edge of the land that has it. Two pieces that meet at a corner share theirs, out along
 * the line between them, though each square of the map has its own edges. */
export function rockFeet(sea:Sea):(a:Vec2,b:Vec2)=>{from:RockEnd;to:RockEnd}{
  const key=(p:Vec2)=>`${Math.round(p.x*10)},${Math.round(p.z*10)}`,out=(a:Vec2,b:Vec2):Vec2=>{const l=Math.hypot(b.x-a.x,b.z-a.z);return {x:(b.z-a.z)/l,z:-(b.x-a.x)/l}};
  // Which way the water is from the piece that starts at a point, and from the one that ends there.
  const starts=new Map<string,Vec2>(),ends=new Map<string,Vec2>();
  for(const [,list] of sea.rings())for(const {edges,ring} of list)ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length]!;
    if(edges[i]!=='2'||Math.hypot(b.x-a.x,b.z-a.z)<.02)return;
    starts.set(key(a),out(a,b));ends.set(key(b),out(a,b));
  });
  const end=(p:Vec2,o:Vec2,next:Vec2|undefined):RockEnd=>{
    const square={x:p.x+o.x*ROCK_OUT,z:p.z+o.z*ROCK_OUT};
    if(!next)return {foot:square,open:true};
    const m={x:o.x+next.x,z:o.z+next.z},l=Math.hypot(m.x,m.z);
    // (Rock that doubles back on itself: no line between.)
    if(l<.2)return {foot:square,open:true};
    // As far out as either piece's own foot, but no long spike off a sharp point.
    const r=Math.min(ROCK_OUT*2/l,ROCK_OUT*1.6);
    return {foot:{x:p.x+m.x/l*r,z:p.z+m.z/l*r},open:false};
  };
  return (a,b)=>{const o=out(a,b);return {from:end(a,o,ends.get(key(a))),to:end(b,o,starts.get(key(b)))}};
}

/** The water, and its edge: walls and rock down from the ground (at height `y`), beaches, decks and piers. */
export function buildSea(scene:Scene,sea:Sea,parent:TransformNode,y:number):void{
  const {cell,cols}=sea.pack,water=new Faces(),edge=new Faces(),level=sea.level,foot=level-.35,up:V3=[0,1,0],white:V3=[1,1,1],feet=rockFeet(sea);
  for(let k=0;k<sea.squares.length;k++)if(sea.squares[k]!=='L'){
    const c=sea.corner(k);
    water.add([[c.x,level,c.z],[c.x+cell,level,c.z],[c.x+cell,level,c.z+cell],[c.x,level,c.z+cell]],up,white);
  }
  for(const [,list] of sea.rings())for(const {what,edges,ring,tris:t} of list){
    const top=what==='L'?y:what==='Q'?y+.0005:y-.005;
    if(what!=='L'){
      for(let i=0;i<t.length;i+=3)edge.add([t[i]!,t[i+1]!,t[i+2]!].map((k):V3=>[ring[k]!.x,top,ring[k]!.z]),up,what==='P'?TIMBER:DECK);
    }
    ring.forEach((a,i)=>{
      const kind=edges[i],b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(kind==='0'||l<.02)return;
      // Out over the water: on the right going round (the rings run anticlockwise with z to the south).
      const d={x:(b.x-a.x)/l,z:(b.z-a.z)/l},o={x:d.z,z:-d.x},n:V3=[o.x,0,o.z];
      const side=(p:Vec2,out:number,h:number):V3=>[p.x+o.x*out,h,p.z+o.z*out];
      const wall=(from:number,to:number,colour:V3,low:V3)=>edge.add([side(a,0,from),side(b,0,from),side(b,0,to),side(a,0,to)],n,[colour,colour,low,low]);
      if(kind==='4'){wall(top,top-.4,DRY,DRY);return}
      if(kind==='2'){
        wall(top,foot,ROCK,WEED);
        // (Its foot meets the next piece's round a corner; where no rock follows, its end is closed.)
        const {from,to}=feet(a,b),high=(p:Vec2):V3=>[p.x,top-.12,p.z],low=(p:Vec2):V3=>[p.x,foot,p.z];
        edge.add([high(a),high(b),low(to.foot),low(from.foot)],[o.x*(top-foot),ROCK_OUT,o.z*(top-foot)],[ROCK,ROCK,WEED,WEED]);
        if(from.open)edge.add([high(a),low(from.foot),low(a)],[-d.x,0,-d.z],[ROCK,WEED,WEED]);
        if(to.open)edge.add([high(b),low(to.foot),low(b)],[d.x,0,d.z],[ROCK,WEED,WEED]);
        return;
      }
      if(kind==='3'){
        wall(top+.1,top-FASCIA,what==='D'?STONE:TIMBER,what==='D'?STONE:TIMBER);
        if(what==='D'){
          // A parapet, seen from both sides.
          const h=top+PARAPET;
          wall(h,top,STONE,STONE);
          edge.add([side(a,-.25,h),side(b,-.25,h),side(b,-.25,top),side(a,-.25,top)],[-n[0],0,-n[2]],STONE);
          edge.add([side(a,-.25,h),side(b,-.25,h),side(b,0,h),side(a,0,h)],up,COPING);
        }else for(let s=1;s<l;s+=6){
          // What it stands on.
          const p={x:a.x+d.x*s,z:a.z+d.z*s},q={x:p.x+d.x*.35,z:p.z+d.z*.35};
          edge.add([side(p,-.1,top-FASCIA),side(q,-.1,top-FASCIA),side(q,-.1,foot),side(p,-.1,foot)],n,[TIMBER,TIMBER,WEED,WEED]);
        }
        return;
      }
      // A sea wall, with its coping.
      const raise=top+.14,foot1=kind==='5'?top-1.05:foot;
      wall(raise,foot1,STONE,kind==='5'?STONE:mix(STONE,WEED,.75));
      edge.add([side(a,-.45,raise),side(b,-.45,raise),side(b,0,raise),side(a,0,raise)],up,COPING);
      edge.add([side(a,-.45,raise),side(b,-.45,raise),side(b,-.45,top),side(a,-.45,top)],[-n[0],0,-n[2]],COPING);
    });
  }
  // The beach: damp and dark by the water.
  for(const [k,flat,deep] of sea.pack.sand){
    const c=sea.corner(k,cell/2,cols*2),ring=deep.map((_,i)=>({x:c.x+flat[i*2]!/10,z:c.z+flat[i*2+1]!/10})),t=cut(flat);
    for(let i=0;i<t.length;i+=3){
      const v=[t[i]!,t[i+1]!,t[i+2]!];
      edge.add(v.map((q):V3=>[ring[q]!.x,y-deep[q]!/10,ring[q]!.z]),up,v.map(q=>mix(DRY,DAMP,Math.min(1,Math.max(0,(deep[q]!/sea.pack.level-.55)/.35)))));
    }
  }
  const m=waterMaterial(scene,'ground-sea');
  // (Behind the ground wherever both lie, far off, on the same pixels.)
  m.zOffset=GROUND_BEHIND;m.zOffsetUnits=GROUND_BEHIND*2+2;
  water.mesh('ground-sea',scene,parent,m).receiveShadows=false;
  if(edge.indices.length){
    const s=new StandardMaterial('ground-shore',scene);
    texture(s,'asphalt');
    // (A road's patches do not belong on a beach: the paving's plain light and shade.)
    s.ambientTexture=macroTexture(scene,'paving');
    s.specularColor=new Color3(.05,.05,.05);
    // (Over the ground and under whatever else lies on it: groundAreas.ts BEHIND.)
    s.zOffset=GROUND_BEHIND-.5;s.zOffsetUnits=GROUND_BEHIND*2-1;
    edge.mesh('ground-shore',scene,parent,s);
  }
}
