import {DOOR_PORCH,PORCH_FROM,STORE_PORCH,entranceWidth} from './porches';
import {packed} from './packed';
import {Color3,Mesh,StandardMaterial,VertexData,type Scene,type TransformNode} from '../engine/babylon';
import {itemId,lampId,NONE,rewrite,type LeftOut} from './leaveOut';
import type {Vec2} from '../contracts';
import {BAY,EAVES,framePoint,type Frame,type House,type HouseUnit,type StreetItem,type StreetLayout,type Strip} from './streetscape';
import {rollerDoors,type Obelisk,type TownBuilding} from './townscape';
import {brickTexture,detailTexture,REGIONS,roofTexture,type Region} from './sceneryTextures';
import {applyPhoto} from './photoTextures';
import {SHOP_LIGHTS,shopWindows,shopfrontVariant,type ShopWindow} from '../assets/ukShopfronts';
import {CAR_MODELS,parkedSize,type CarModelId} from '../assets/carSpecs';
import {CellStream,type StreamRange} from './cellStream';
import {hashOf,planHouseModels,type HouseModels,type HousePlacement} from './houseModels';
import {isDark} from './nightLight';
import {drawnIn,plainer,signedArea,triangulate} from './polygons';
import {areaOf} from './roadGeometry';
import {churchMesh,structureMesh} from './churchMesh';
import {planStreetKit,type GroundAt,type KitPlacement,type StreetKit} from './streetKit';

/**
 * Geometry for a streetscape layout. Everything static is drawn with three
 * materials (brick, roof, details); vertex colours give each house, door,
 * hedge and fence its colour, so the whole street costs three draw calls
 * (plus the same again in each mirror that is rendering).
 */

export type V3=[number,number,number];
export type RGB=[number,number,number];

export const hex=(h:string):RGB=>{const c=Color3.FromHexString(h);return [c.r,c.g,c.b]};
export const COLOURS={
  'red-brick':[.74,.42,.32],'brown-brick':[.6,.42,.33],'buff-brick':[.8,.7,.56],
  'render-cream':[.92,.88,.79],'render-white':[.95,.95,.92],
  slate:[.46,.48,.53],clay:[.66,.4,.32],
  stone:[.84,.82,.76],hedge:[.42,.58,.33],fence:[.6,.47,.35],
  lawn:[.43,.56,.33],path:[.86,.84,.79],drive:[.7,.66,.62],
  lamp:[.36,.4,.4],lantern:[.88,.88,.84],wallBrick:[.68,.42,.33],grate:[1,1,1],shadow:[.26,.26,.27],
  ashlar:[.8,.77,.7],concrete:[.72,.71,.68],felt:[.3,.31,.33],glass:[.16,.2,.24],opening:[.1,.11,.12],carPark:[.33,.34,.36],
  'sheet-grey':[.62,.65,.67],'sheet-pale':[.8,.81,.79],'sheet-blue':[.38,.47,.57],'sheet-green':[.42,.5,.44],'sheet-dark':[.36,.38,.41],sheetRoof:[.6,.62,.63],rail:[.6,.63,.64],shutter:[.74,.76,.77],
  signWhite:[.93,.93,.9],busRed:[.75,.12,.1],accessPath:[.5,.5,.5],street:[.26,.27,.29]
} satisfies Record<string,RGB>;
const BRICK_TILE=.9,ROOF_TILE=1,STOREY=3.2;

export class Geometry{
  /** Texture coordinate of a plain white texel, for flat-coloured faces. */
  constructor(private readonly flatUV:[number,number]=[(REGIONS.flat.u0+REGIONS.flat.u1)/2,(REGIONS.flat.v0+REGIONS.flat.v1)/2]){}
  readonly positions:number[]=[];
  readonly normals:number[]=[];
  readonly uvs:number[]=[];
  readonly colors:number[]=[];
  readonly indices:number[]=[];

  /**
   * A flat convex polygon facing `outward` (its back is culled). Without `outward`,
   * or with `twoSided`, both faces are drawn (fence panels, canopies seen from below).
   */
  polygon(points:V3[],uvs:Array<[number,number]>,colour:RGB,outward?:V3,twoSided=false):void{
    // Newell's method for the normal.
    let nx=0,ny=0,nz=0;
    for(let i=0;i<points.length;i++){
      const a=points[i]!,b=points[(i+1)%points.length]!;
      nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);
    }
    const l=Math.hypot(nx,ny,nz)||1;
    nx/=l;ny/=l;nz/=l;
    if(outward&&nx*outward[0]+ny*outward[1]+nz*outward[2]<0){nx=-nx;ny=-ny;nz=-nz}
    // Wind every face the same way as seen from its outside (clockwise, Babylon's front face), so back faces can be culled.
    const ccw=(points.length>2)&&((()=>{
      let cx=0,cy=0,cz=0;
      for(let i=0;i<points.length;i++){
        const a=points[i]!,b=points[(i+1)%points.length]!;
        cx+=(a[1]-b[1])*(a[2]+b[2]);cy+=(a[2]-b[2])*(a[0]+b[0]);cz+=(a[0]-b[0])*(a[1]+b[1]);
      }
      return cx*nx+cy*ny+cz*nz>0;
    })());
    if(ccw){points=[...points].reverse();uvs=[...uvs].reverse()}
    const emit=(pts:V3[],uv:Array<[number,number]>,sx:number,sy:number,sz:number)=>{
      const base=this.positions.length/3;
      pts.forEach((p,i)=>{
        this.positions.push(...p);
        this.normals.push(sx,sy,sz);
        this.uvs.push(...uv[i]!);
        this.colors.push(...colour,1);
      });
      for(let i=1;i<pts.length-1;i++)this.indices.push(base,base+i,base+i+1);
    };
    emit(points,uvs,nx,ny,nz);
    if(!outward||twoSided)emit([...points].reverse(),[...uvs].reverse(),-nx,-ny,-nz);
  }

  /** A quad with the whole of an atlas region mapped onto it (corners: bottom-left, bottom-right, top-right, top-left). */
  regionQuad(c:[V3,V3,V3,V3],r:Region,colour:RGB,outward?:V3):void{
    this.polygon(c,[[r.u0,r.v0],[r.u1,r.v0],[r.u1,r.v1],[r.u0,r.v1]],colour,outward);
  }

  /** A flat-coloured polygon (the white texel of the detail sheet). */
  flat(points:V3[],colour:RGB,outward?:V3,twoSided=false):void{
    this.polygon(points,points.map(()=>this.flatUV),colour,outward,twoSided);
  }

  mesh(name:string,scene:Scene,material:StandardMaterial,parent:TransformNode):Mesh|null{
    if(this.indices.length===0)return null;
    const mesh=new Mesh(name,scene);
    const data=new VertexData();
    data.positions=this.positions;data.normals=this.normals;data.uvs=this.uvs;data.colors=this.colors;data.indices=this.indices;
    packed(data).applyToMesh(mesh,false);
    mesh.material=material;
    mesh.parent=parent;
    mesh.isPickable=false;
    mesh.freezeWorldMatrix();
    mesh.doNotSyncBoundingInfo=true;
    return mesh;
  }
}

/** A box on the ground given a centre, a forward direction, size and colour; `uv` maps each face. */
export function box(g:Geometry,c:Vec2,y:number,f:Vec2,width:number,depth:number,height:number,face:(g:Geometry,q:[V3,V3,V3,V3],out:V3,w:number,h:number)=>void,top=true){
  const a={x:-f.z,z:f.x};
  const P=(u:number,v:number,h:number):V3=>[c.x+a.x*u+f.x*v,y+h,c.z+a.z*u+f.z*v];
  const W=width/2,D=depth/2;
  face(g,[P(-W,D,0),P(W,D,0),P(W,D,height),P(-W,D,height)],[f.x,0,f.z],width,height);
  face(g,[P(W,-D,0),P(-W,-D,0),P(-W,-D,height),P(W,-D,height)],[-f.x,0,-f.z],width,height);
  face(g,[P(W,D,0),P(W,-D,0),P(W,-D,height),P(W,D,height)],[a.x,0,a.z],depth,height);
  face(g,[P(-W,-D,0),P(-W,D,0),P(-W,D,height),P(-W,-D,height)],[-a.x,0,-a.z],depth,height);
  if(top)face(g,[P(-W,-D,height),P(W,-D,height),P(W,D,height),P(-W,D,height)],[0,1,0],width,depth);
}
export const flatFace=(colour:RGB)=>(g:Geometry,q:[V3,V3,V3,V3],out:V3)=>g.flat(q,colour,out);
const regionFace=(r:Region,colour:RGB)=>(g:Geometry,q:[V3,V3,V3,V3],out:V3)=>g.regionQuad(q,r,colour,out);
/** Brick faces tiled by their size in metres. */
const brickFace=(colour:RGB)=>(g:Geometry,q:[V3,V3,V3,V3],out:V3,w:number,h:number)=>g.polygon(q,[[0,0],[w/BRICK_TILE,0],[w/BRICK_TILE,h/BRICK_TILE],[0,h/BRICK_TILE]],colour,out);

export interface Builders{brick:Geometry;roof:Geometry;detail:Geometry;
  /** Windows with a light on, drawn after dark only: light added to the window under it. */
  lights:Geometry}
/** The colours of light in a window: table lamps, a bright kitchen, a television. */
const LIT:readonly RGB[]=[[.72,.5,.27],[.8,.61,.37],[.64,.42,.21],[.8,.71,.54],[.72,.5,.27],[.3,.38,.52]],SHOP_LIT:RGB=[.86,.8,.68];
/** The light in a window after dark, or none: about `share` of them, the same ones every time. */
function lit(window:string,share:number):RGB|null{
  const h=hashOf(`${window}-light`);
  return h%1000<share*1000?LIT[(h>>>12)%LIT.length]!:null;
}

/** One house: walls, roof, chimneys, windows, doors, sills, bays and porch canopies. */
function house(b:Builders,h:House):void{
  const fr=h.frame,y0=fr.y,H=y0+EAVES,W=h.width,D=h.depth;
  const P=(u:number,v:number,y:number):V3=>{const p=framePoint(fr,u,v);return [p.x,y,p.z]};
  const out=(u:number,v:number):V3=>[fr.ax*u+fr.fx*v,0,fr.az*u+fr.fz*v];
  const rendered=h.palette.startsWith('render');
  const wallColour=COLOURS[h.palette];
  // Wall polygons: brick tiled in metres (u along the wall, v up), or flat render.
  const wall=(points:V3[],uvs:Array<[number,number]>,o:V3)=>rendered?b.detail.flat(points,wallColour,o):b.brick.polygon(points,uvs.map(([u,v])=>[u/BRICK_TILE,v/BRICK_TILE]),wallColour,o);
  const rect=(u0:number,v0:number,u1:number,v1:number,o:V3,uStart=0)=>{
    const len=Math.hypot(u1-u0,v1-v0);
    wall([P(u0,v0,y0),P(u1,v1,y0),P(u1,v1,H),P(u0,v0,H)],[[uStart,0],[uStart+len,0],[uStart+len,EAVES],[uStart,EAVES]],o);
  };
  rect(-W/2,0,W/2,0,out(0,1),-W/2);
  rect(W/2,-D,-W/2,-D,out(0,-1));
  rect(W/2,0,W/2,-D,out(1,0));
  rect(-W/2,-D,-W/2,0,out(-1,0));

  // Roof: terraces have gable ends and a ridge along the street; semis are hipped; detached houses have a front gable.
  const o=.3,eaves=H-.05;
  const roofColour=COLOURS[h.roofColour];
  const roofPlane=(pts:V3[],outV:V3)=>{
    // Tile courses run along the eaves: u along the first edge, v up the slope.
    const [a,bq]=[pts[0]!,pts[1]!];
    const ex=[bq[0]-a[0],bq[1]-a[1],bq[2]-a[2]],el=Math.hypot(...ex) as number;
    const e=ex.map(x=>x/el);
    const uvs=pts.map(p=>{
      const d=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];
      const u=d[0]!*e[0]!+d[1]!*e[1]!+d[2]!*e[2]!;
      const s=Math.hypot(d[0]!-u*e[0]!,d[1]!-u*e[1]!,d[2]!-u*e[2]!);
      return [u/ROOF_TILE,s/ROOF_TILE] as [number,number];
    });
    b.roof.polygon(pts,uvs,roofColour,outV);
  };
  let ridge:number;
  const chimneys:Array<{u:number;v:number;base:number;top:number}>=[];
  if(h.style==='terrace'){
    ridge=H+(D/2+o)*Math.tan(40*Math.PI/180);
    const e=.2;
    roofPlane([P(-W/2-e,o,eaves),P(W/2+e,o,eaves),P(W/2+e,-D/2,ridge),P(-W/2-e,-D/2,ridge)],[fr.fx,1,fr.fz]);
    roofPlane([P(W/2+e,-D-o,eaves),P(-W/2-e,-D-o,eaves),P(-W/2-e,-D/2,ridge),P(W/2+e,-D/2,ridge)],[-fr.fx,1,-fr.fz]);
    for(const s of [-1,1]){
      const u=s*W/2;
      if(rendered)b.detail.flat([P(u,0,H),P(u,-D,H),P(u,-D/2,ridge)],wallColour,out(s,0));
      else b.brick.polygon([P(u,0,H),P(u,-D,H),P(u,-D/2,ridge)],[[0,EAVES/BRICK_TILE],[D/BRICK_TILE,EAVES/BRICK_TILE],[D/2/BRICK_TILE,(ridge-y0)/BRICK_TILE]],wallColour,out(s,0));
    }
    for(let i=0;i<=h.units.length;i++)chimneys.push({u:Math.max(-W/2+.35,Math.min(W/2-.35,-W/2+i*h.units[0]!.width)),v:-D/2,base:ridge-.8,top:ridge+1.1});
  }else if(h.style==='detached'){
    ridge=H+(W/2+o)*Math.tan(38*Math.PI/180);
    roofPlane([P(-W/2-o,-D-o,eaves),P(-W/2-o,o,eaves),P(0,o,ridge),P(0,-D-o,ridge)],[-fr.ax,1,-fr.az]);
    roofPlane([P(W/2+o,o,eaves),P(W/2+o,-D-o,eaves),P(0,-D-o,ridge),P(0,o,ridge)],[fr.ax,1,fr.az]);
    for(const [v,s] of [[0,1],[-D,-1]] as const){
      if(rendered)b.detail.flat([P(-W/2,v,H),P(W/2,v,H),P(0,v,ridge)],wallColour,out(0,s));
      else b.brick.polygon([P(-W/2,v,H),P(W/2,v,H),P(0,v,ridge)],[[-W/2/BRICK_TILE,EAVES/BRICK_TILE],[W/2/BRICK_TILE,EAVES/BRICK_TILE],[0,(ridge-y0)/BRICK_TILE]],wallColour,out(0,s));
    }
    chimneys.push({u:W/2-.45,v:-D*.62,base:H,top:ridge+.4});
  }else{
    ridge=H+(D/2+o)*Math.tan(35*Math.PI/180);
    const r=W/2+o-(D/2+o);
    roofPlane([P(-W/2-o,o,eaves),P(W/2+o,o,eaves),P(r,-D/2,ridge),P(-r,-D/2,ridge)],[fr.fx,1,fr.fz]);
    roofPlane([P(W/2+o,-D-o,eaves),P(-W/2-o,-D-o,eaves),P(-r,-D/2,ridge),P(r,-D/2,ridge)],[-fr.fx,1,-fr.fz]);
    roofPlane([P(W/2+o,o,eaves),P(W/2+o,-D-o,eaves),P(r,-D/2,ridge)],[fr.ax,1,fr.az]);
    roofPlane([P(-W/2-o,-D-o,eaves),P(-W/2-o,o,eaves),P(-r,-D/2,ridge)],[-fr.ax,1,-fr.az]);
    chimneys.push({u:0,v:-D/2,base:ridge-.8,top:ridge+1.1});
  }
  for(const c of chimneys){
    const p=framePoint(fr,c.u,c.v);
    box(b.brick,p,c.base,{x:fr.fx,z:fr.fz},.6,.95,c.top-c.base,brickFace(rendered?COLOURS['red-brick']:wallColour));
    box(b.detail,p,c.top,{x:fr.fx,z:fr.fz},.7,1.05,.08,flatFace(COLOURS.stone));
  }

  // Front openings.
  const front=.015;
  const windowAt=(u:number,sill:number,w:number,hgt:number,v=0)=>{
    b.detail.regionQuad([P(u-w/2,v+front,sill),P(u+w/2,v+front,sill),P(u+w/2,v+front,sill+hgt),P(u-w/2,v+front,sill+hgt)],REGIONS.window,[1,1,1],out(0,1));
    const glow=lit(`${h.id},${u.toFixed(1)},${sill.toFixed(1)}`,.42);
    if(glow)b.lights.flat([P(u-w/2+.05,v+front+.01,sill+.05),P(u+w/2-.05,v+front+.01,sill+.05),P(u+w/2-.05,v+front+.01,sill+hgt-.05),P(u-w/2+.05,v+front+.01,sill+hgt-.05)],glow,out(0,1));
    // Sill: front and top faces only (the rest is never seen).
    const sw=w/2+.08;
    b.detail.flat([P(u-sw,v+.12,sill-.07),P(u+sw,v+.12,sill-.07),P(u+sw,v+.12,sill),P(u-sw,v+.12,sill)],COLOURS.stone,out(0,1));
    b.detail.flat([P(u-sw,v,sill),P(u+sw,v,sill),P(u+sw,v+.12,sill),P(u-sw,v+.12,sill)],COLOURS.stone,[0,1,0]);
    if(!rendered)b.detail.flat([P(u-w/2-.08,v+front,sill+hgt),P(u+w/2+.08,v+front,sill+hgt),P(u+w/2+.08,v+front,sill+hgt+.17),P(u-w/2-.08,v+front,sill+hgt+.17)],COLOURS.stone,out(0,1));
  };
  const door=(unit:HouseUnit,u:number)=>{
    b.detail.regionQuad([P(u-.47,front,y0),P(u+.47,front,y0),P(u+.47,front,y0+2.05),P(u-.47,front,y0+2.05)],REGIONS.door,hex(unit.doorColour),out(0,1));
    // Step: front and top faces.
    b.detail.flat([P(u-.55,.32,y0),P(u+.55,.32,y0),P(u+.55,.32,y0+.1),P(u-.55,.32,y0+.1)],COLOURS.stone,out(0,1));
    b.detail.flat([P(u-.55,0,y0+.1),P(u+.55,0,y0+.1),P(u+.55,.32,y0+.1),P(u-.55,.32,y0+.1)],COLOURS.stone,[0,1,0]);
    if(h.style!=='terrace'){
      // Porch canopy.
      const w=.8;
      b.roof.polygon([P(u-w,.85,y0+2.45),P(u+w,.85,y0+2.45),P(u+w,front,y0+2.75),P(u-w,front,y0+2.75)],[[0,0],[2*w,0],[2*w,.9],[0,.9]],roofColour,[fr.fx,1,fr.fz],true);
    }
  };
  const bay=(u:number)=>{
    const w=BAY.width/2,d=BAY.depth,top=y0+BAY.height;
    const sideWall=(s:number)=>wall([P(u+s*w,0,y0),P(u+s*w,d,y0),P(u+s*w,d,top),P(u+s*w,0,top)],[[0,0],[d,0],[d,BAY.height],[0,BAY.height]],out(s,0));
    wall([P(u-w,d,y0),P(u+w,d,y0),P(u+w,d,top),P(u-w,d,top)],[[u-w,0],[u+w,0],[u+w,BAY.height],[u-w,BAY.height]],out(0,1));
    sideWall(-1);sideWall(1);
    windowAt(u,y0+.85,2*w-.3,1.45,d);
    for(const s of [-1,1])b.detail.regionQuad(s<0
      ?[P(u-w-front,.15,y0+.85),P(u-w-front,d-.1,y0+.85),P(u-w-front,d-.1,y0+2.3),P(u-w-front,.15,y0+2.3)]
      :[P(u+w+front,d-.1,y0+.85),P(u+w+front,.15,y0+.85),P(u+w+front,.15,y0+2.3),P(u+w+front,d-.1,y0+2.3)],REGIONS.window,[1,1,1],out(s,0));
    // Lean-to bay roof with hipped ends.
    const e=.12,low=top+.05,high=top+.45;
    b.roof.polygon([P(u-w-e,d+e,low),P(u+w+e,d+e,low),P(u+w,0,high),P(u-w,0,high)],[[0,0],[2*w,0],[2*w,1],[0,1]],roofColour,[fr.fx,1,fr.fz],true);
    for(const s of [-1,1])b.roof.polygon([P(u+s*(w+e),d+e,low),P(u+s*(w+e),0,low),P(u+s*w,0,high)],[[0,0],[1,0],[1,1]],roofColour,[fr.ax*s,1,fr.az*s]);
  };

  if(h.style==='detached'){
    door(h.units[0]!,0);
    for(const s of [-1,1]){windowAt(s*2.5,y0+.9,1.7,1.3);windowAt(s*2.5,y0+3.5,1.5,1.2)}
    windowAt(0,y0+3.6,.7,1);
    windowAt(0,y0+6.4,.9,.9);
  }else for(const unit of h.units){
    const du=unit.door==='left'?unit.u0+.95:unit.u0+unit.width-.95;
    const wu=unit.door==='left'?unit.u0+unit.width*(h.style==='terrace'?.64:.62):unit.u0+unit.width*(h.style==='terrace'?.36:.38);
    door(unit,du);
    const ww=h.style==='terrace'?1.3:1.8;
    if(h.bays)bay(wu);else windowAt(wu,y0+.9,ww,1.35);
    windowAt(wu,y0+3.5,h.style==='terrace'?1.1:1.5,1.2);
    windowAt(du,y0+3.6,.7,1);
    // A rear window per floor, seen through the gaps between houses.
    const ru=unit.u0+unit.width/2;
    for(const sill of [y0+1,y0+3.6])b.detail.regionQuad([P(ru+.6,-D-front,sill),P(ru-.6,-D-front,sill),P(ru-.6,-D-front,sill+1.1),P(ru+.6,-D-front,sill+1.1)],REGIONS.window,[1,1,1],out(0,-1));
  }
}

/** The steel guard rail between a pavement or an island and the road, or the taller fence of a works, or a field's posts and rails: posts, two rails and upright bars, seen through. */
function guardRail(g:Geometry,s:Strip,f:Vec2,len:number):void{
  const at=(d:number,h:number):V3=>[s.a.x+f.x*d,s.y+h,s.a.z+f.z*d],bar=(d0:number,d1:number,h0:number,h1:number)=>g.flat([at(d0,h0),at(d1,h0),at(d1,h1),at(d0,h1)],COLOURS.rail);
  if(s.rail==='timber'){
    const posts=Math.max(1,Math.round(len/2.4));
    for(let i=0;i<=posts;i++){const d=Math.min(len-.05,Math.max(.05,i*len/posts));box(g,{x:s.a.x+f.x*d,z:s.a.z+f.z*d},s.y,f,.1,.1,s.height,flatFace(TIMBER))}
    for(const h of [.3,.62,.94])g.flat([at(0,s.height*h-.05),at(len,s.height*h-.05),at(len,s.height*h+.05),at(0,s.height*h+.05)],TIMBER);
    return;
  }
  const panels=Math.max(1,Math.round(len/2)),tall=s.rail==='steel',bars=Math.max(1,Math.round(len/(tall?.3:.22))),wide=tall?.03:.01;
  for(let i=0;i<=panels;i++){const d=Math.min(len-.03,Math.max(.03,i*len/panels));box(g,{x:s.a.x+f.x*d,z:s.a.z+f.z*d},s.y,f,.05,.05,s.height,flatFace(COLOURS.rail))}
  bar(0,len,s.height-.05,s.height);bar(0,len,.12,.16);
  for(let i=1;i<bars;i++)bar(i*len/bars-wide,i*len/bars+wide,.16,s.height-.05);
}

/** Walls, hedges and fences; long runs are split so fence boards and hedge texture keep their scale. */
function boundary(b:Builders,s:Strip):void{
  const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,len=Math.hypot(dx,dz);
  if(len<.05)return;
  const f={x:dx/len,z:dz/len};
  if(s.rail){guardRail(b.detail,s,f,len);return}
  const piece=s.kind==='wall'?len:s.kind==='hedge'?2.2:1.83;
  const n=Math.max(1,Math.round(len/piece));
  for(let i=0;i<n;i++){
    const c={x:s.a.x+dx*(i+.5)/n,z:s.a.z+dz*(i+.5)/n};
    // Box forward is along the strip: width = thickness, depth = piece length.
    if(s.kind==='wall'){
      box(b.brick,c,s.y,f,s.thickness,len/n,s.height-.06,brickFace(COLOURS.wallBrick));
      box(b.detail,c,s.y+s.height-.06,f,s.thickness+.06,len/n+.02,.06,flatFace(COLOURS.stone));
    }else if(s.kind==='hedge')box(b.detail,c,s.y,f,s.thickness,len/n,s.height,regionFace(REGIONS.hedge,COLOURS.hedge));
    else{
      // Fence panels are thin: one double-sided quad each.
      const h=len/n/2,a={x:c.x-f.x*h,z:c.z-f.z*h},e={x:c.x+f.x*h,z:c.z+f.z*h};
      b.detail.regionQuad([[a.x,s.y,a.z],[e.x,s.y,e.z],[e.x,s.y+s.height,e.z],[a.x,s.y+s.height,a.z]],REGIONS.boards,COLOURS.fence);
    }
  }
}

/** A tapering n-sided prism (tree trunks, lamp columns). */
export function prism(g:Geometry,x:number,z:number,y:number,height:number,r0:number,r1:number,colour:RGB,sides=6){
  for(let i=0;i<sides;i++){
    const a0=i/sides*Math.PI*2,a1=(i+1)/sides*Math.PI*2,am=(a0+a1)/2;
    g.flat([[x+Math.cos(a0)*r0,y,z+Math.sin(a0)*r0],[x+Math.cos(a1)*r0,y,z+Math.sin(a1)*r0],[x+Math.cos(a1)*r1,y+height,z+Math.sin(a1)*r1],[x+Math.cos(a0)*r1,y+height,z+Math.sin(a0)*r1]],colour,[Math.cos(am),0,Math.sin(am)]);
  }
}

/** What lies on a yard: concrete and the joints in it, tarmac mended, paint, a kerb. */
const YARD_TONES={concrete:[.6,.59,.56],joint:[.34,.34,.33],patch:[.37,.37,.38],line:[.82,.82,.79],kerb:[.66,.65,.62]} satisfies Record<Exclude<StreetLayout['pads'][number]['kind'],'path'|'drive'>,RGB>;
const CONTAINERS:readonly RGB[]=[[.2,.33,.5],[.52,.2,.16],[.22,.4,.32],[.6,.6,.58]];
const POST_RED:RGB=[.72,.06,.07],BLACK:RGB=[.1,.1,.11],STEEL:RGB=[.62,.64,.66],TIMBER:RGB=[.5,.35,.22];
/** A post box, bench, litter bin, bollard, cycle stand or pole: plain shapes, a few dozen triangles each. */
function streetItem(g:Geometry,{kind,x,z,y,heading}:StreetItem):void{
  const f={x:Math.sin(heading),z:-Math.cos(heading)},r={x:-f.z,z:f.x},at=(side:number,ahead:number):Vec2=>({x:x+r.x*side+f.x*ahead,z:z+r.z*side+f.z*ahead});
  if(kind==='post-box'){
    prism(g,x,z,y,.22,.25,.25,BLACK,10);prism(g,x,z,y+.22,1.12,.23,.23,POST_RED,10);prism(g,x,z,y+1.34,.1,.27,.27,POST_RED,10);prism(g,x,z,y+1.44,.1,.27,.06,POST_RED,10);
    box(g,at(0,.225),y+1.12,f,.26,.02,.05,flatFace(BLACK));box(g,at(0,.225),y+.82,f,.2,.02,.2,flatFace([.93,.92,.88]));
  }else if(kind==='bench'){
    for(const side of [-.65,.65])box(g,at(side,0),y,f,.07,.42,.42,flatFace(BLACK));
    box(g,at(0,.02),y+.42,f,1.6,.42,.05,flatFace(TIMBER));box(g,at(0,-.2),y+.55,f,1.6,.05,.32,flatFace(TIMBER));
  }else if(kind==='bin'){prism(g,x,z,y,.86,.24,.27,BLACK,8);prism(g,x,z,y+.86,.12,.29,.2,[.2,.2,.21],8);
  }else if(kind==='bollard'){prism(g,x,z,y,.78,.075,.07,BLACK,6);prism(g,x,z,y+.78,.09,.072,.072,[.88,.88,.85],6);prism(g,x,z,y+.87,.12,.075,.03,BLACK,6);
  }else if(kind==='cycle-stand'){
    for(const side of [-.8,0,.8]){for(const ahead of [-.36,.36])box(g,at(side,ahead),y,f,.05,.05,.75,flatFace(STEEL));box(g,at(side,0),y+.75,f,.05,.77,.05,flatFace(STEEL))}
  }else if(kind==='pallets'){
    // (Three or four, not quite square on one another.)
    for(let k=0,n=3+Math.abs(Math.round(x*3+z))%3;k<n;k++){const a=heading+((k*37)%7-3)*.02,d={x:Math.sin(a),z:-Math.cos(a)};box(g,{x,z},y+k*.15,d,1.2,1,.03,flatFace(TIMBER.map(v=>v*.6) as RGB));box(g,{x,z},y+k*.15+.03,d,1.18,.98,.11,flatFace(TIMBER))}
  }else if(kind==='container')box(g,{x,z},y,f,2.44,6.06,2.59,regionFace(REGIONS.cladding,CONTAINERS[Math.abs(Math.round(x*7+z*3))%CONTAINERS.length]!));
  else prism(g,x,z,y,8.4,.14,.1,[.42,.35,.29],6);
}

/** A flat, horizontal polygon (any simple shape) at height y, facing up. */
function flatArea(g:Geometry,ring:readonly Vec2[],y:number,colour:RGB):void{
  // (Without corners mapped twice: they leave holes in it.)
  const line=plainer(ring,.01),tris=triangulate(line,true);
  for(let i=0;i<tris.length;i+=3)g.flat([tris[i]!,tris[i+1]!,tris[i+2]!].map(k=>[line[k]!.x,y,line[k]!.z] as V3),colour,[0,1,0]);
}

/** The bank's picture without the cash machine at one side of it (sceneryTextures.ts). */
const plainPart=(r:Region):Region=>r.u0<r.u1?{...r,u1:r.u0+(r.u1-r.u0)*.64}:{...r,u0:r.u1+(r.u0-r.u1)*.64};

/** The picture as one pane of a front shows it: all of it, the other way round, or without one side of it, so that no two panes next to
 * each other are the same (a shop of four bays had the same three stools in every one). */
const paneView=(picture:Region,i:number):Region=>{
  // (From one way round, whichever way this unit has it.)
  const r=picture.u0<picture.u1?picture:{...picture,u0:picture.u1,u1:picture.u0};
  const w=r.u1-r.u0,back={...r,u0:r.u1,u1:r.u0};
  return [r,back,{...r,u1:r.u0+w*.76},{...back,u1:r.u0+w*.24}][i%4]!;
};

/** The picture in a shop unit's window (the other way round for some), and the light in it. */
function windowOf(t:TownBuilding,k:number):[Region,RGB,ShopWindow['display']]{
  const all=t.windows??shopWindows({id:t.id,name:t.name,units:k+1},[]),{display,flip,light}:ShopWindow=all[k%all.length]!,r=REGIONS[display];
  return [flip?{...r,u0:r.u1,u1:r.u0}:r,[...SHOP_LIGHTS[light]!] as RGB,display];
}

/** How high a shop's doorway is (metres). */
const DOORWAY=2.3;
const GUTTER:RGB=[.17,.17,.18];
/** A shop's doorstep: as high as a pavement, and a little over it (metres). */
const STEP=.16;
/** The doors along a shop front `length` metres long, one to each unit of about 5.5 m: from, to (metres along the wall). */
function shopDoors(id:string,length:number):Array<{from:number;to:number;variant:ReturnType<typeof shopfrontVariant>}>{
  const units=Math.max(1,Math.round(length/5.5)),wide=length/units;
  return Array.from({length:units},(_,k)=>{
    const variant=shopfrontVariant(id,k,wide),from=variant.doorSide==='left'?k*wide+.35:(k+1)*wide-1.35;
    return {variant,from,to:from+1};
  });
}

/**
 * A town building from its outline: walls (brick tiled in metres, or render, stone or concrete), a parapet
 * and flat roof, windows on each storey, and shopfronts on the ground floor where the layout says so.
 */
function townBuilding(b:Builders,t:TownBuilding):void{
  if(t.church){churchMesh(b,t);return}
  if(t.structure){structureMesh(b,t);return}
  const y0=t.y,H=y0+t.height;
  const pitched=t.roof==='pitched'&&t.ring.length===4&&t.walls.length===4;
  const hip=t.use==='residential'&&!pitched&&t.levels<=3?hipOf(t.ring):null;
  const brick=t.palette.endsWith('brick'),sheet=t.palette.startsWith('sheet'),plinth=sheet&&hashOf(t.id)%3?Math.min(2,t.height*.3):0;
  const colour:RGB=t.palette==='stone'?COLOURS.ashlar:t.palette==='concrete'?COLOURS.concrete:COLOURS[t.palette];
  let u=0;
  for(const w of t.walls){
    const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z);
    const dir={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len};
    const o:V3=[w.out.x,0,w.out.z];
    // Point `s` metres along the wall, `off` metres in front of it, at height h.
    const P=(s:number,h:number,off=0):V3=>[w.a.x+dir.x*s+w.out.x*off,h,w.a.z+dir.z*s+w.out.z*off];
    const q=(s0:number,s1:number,h0:number,h1:number,off:number):[V3,V3,V3,V3]=>[P(s0,h0,off),P(s1,h0,off),P(s1,h1,off),P(s0,h1,off)];
    // (A shop's doors stand back from the wall: it is left open in front of them.)
    const doors=w.shopfront?shopDoors(t.id,len):[];
    const pieces:Array<[number,number,number,number]>=doors.length?[...[0,...doors.map(d=>d.to)].map((from,i):[number,number,number,number]=>[from,doors[i]?.from??len,y0,y0+DOORWAY]),[0,len,y0+DOORWAY,H]]:[[0,len,y0,H]];
    if(sheet){
      if(plinth)b.brick.polygon(q(0,len,y0,y0+plinth,.05),[[u/BRICK_TILE,0],[(u+len)/BRICK_TILE,0],[(u+len)/BRICK_TILE,plinth/BRICK_TILE],[u/BRICK_TILE,plinth/BRICK_TILE]],COLOURS['buff-brick'],o);
      if(t.detail==='low'&&!w.facesRoad)b.detail.flat(q(0,len,y0+plinth,H,0),colour,o);
      else for(let k=0,n=Math.ceil(len/SHEET_WIDTH);k<n;k++)b.detail.regionQuad(q(k*len/n,(k+1)*len/n,y0+plinth,H,0),REGIONS.cladding,colour,o);
    }else for(const [s0,s1,h0,h1] of pieces){
      const quad=q(s0,s1,h0,h1,0),[u0,u1,v0,v1]=[(u+s0)/BRICK_TILE,(u+s1)/BRICK_TILE,(h0-y0)/BRICK_TILE,(h1-y0)/BRICK_TILE];
      if(brick&&t.use==='residential'&&len>=LONG)for(const [k,c] of rowBricks(t,w,len,colour).entries()){
        // (A long row was built, and mended, a few houses at a time: each stretch has its own brick.)
        const n=rowStretches(len),e0=s0+(s1-s0)*k/n,e1=s0+(s1-s0)*(k+1)/n;
        b.brick.polygon(q(e0,e1,h0,h1,0),[[(u+e0)/BRICK_TILE,v0],[(u+e1)/BRICK_TILE,v0],[(u+e1)/BRICK_TILE,v1],[(u+e0)/BRICK_TILE,v1]],c,o);
      }else if(brick)b.brick.polygon(quad,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],colour,o);
      else b.detail.flat(quad,colour,o);
    }
    u+=len;
    // Parapet coping (flat roofs).
    if(!pitched&&!hip)b.detail.flat(q(0,len,H-.22,H,.04),sheet?COLOURS['sheet-dark']:COLOURS.stone,o);
    // (A row round a corner has front doors along each of its streets.)
    const homes=w.front||!!hip&&w.facesRoad&&len>=LONG;
    if(hip)b.detail.flat(q(0,len,H-.14,H+.02,.13),GUTTER,o);
    // A long row's wall: a course of stone between the floors, and a pipe down from the gutter to every other house.
    if(t.use==='residential'&&len>=LONG&&t.levels<=3&&(t.detail==='full'||w.facesRoad)){
      for(let l=1;l<t.levels;l++)b.detail.flat(q(0,len,y0+l*STOREY+.28,y0+l*STOREY+.46,.06),COLOURS.stone,o);
      // (On the lines between the houses, where no window is.)
      const houses=homes?Math.max(1,Math.round(len/5.2)):Math.floor((len-.8)/2.8);
      for(let k=1,step=homes?2:4;k<houses;k+=step){const s=k*len/houses;b.detail.flat(q(s-.05,s+.05,y0+.1,H-.1,.1),GUTTER,o)}
    }
    if(t.use==='utility'){if(w.facesRoad||w.wayIn)shedDoors(b,t,q,len,o,sheet);continue}
    if(t.store&&len>=LONG)storeWall(b,t,q,len,o,w.front,sheet);
    if((t.store||t.entrance)&&w.front)storeFront(b,t,P,q,len,o,[dir.x,0,dir.z]);
    if(t.store||len<1.6)continue;
    // Far from the centre ('low'), only walls that face a road are detailed: the fronts a driver sees from it.
    // (Not a tall block: it stands clear above what is in front of it.)
    if(t.detail==='low'&&!w.facesRoad&&!w.front&&!w.shopfront&&(t.levels<TALL||isThin(t))){if(w.seen||len>=FAR_LONG&&t.use!=='residential'&&t.use!=='parking')farWindows(b,t,q,len,H,o);continue}
    const f=.02;
    if(t.use==='parking'){
      // Open decks: a dark opening along each level, with the deck edge between.
      for(let l=0;l<t.levels;l++)b.detail.flat(q(.4,len-.4,y0+l*3+1.05,y0+l*3+2.5,f),COLOURS.opening,o);
      continue;
    }
    // (Far from the centre, no stone sills or door surrounds: they are not made out from the road there.)
    const plain=t.detail==='low',long=t.use==='residential'&&len>=LONG&&t.levels<=4;
    const windowAt=(s:number,sill:number,width=1.2,height=1.45)=>{
      b.detail.regionQuad(q(s-width/2,s+width/2,sill,sill+height,f),REGIONS.window,[1,1,1],o);
      const glow=lit(`${t.id},${u.toFixed(1)},${s.toFixed(1)},${sill.toFixed(1)}`,t.use==='residential'?.42:t.use==='shop'||t.use==='office'?.25:.08);
      if(glow)b.lights.flat(q(s-width/2+.05,s+width/2-.05,sill+.05,sill+height-.05,f+.01),glow,o);
      if(!plain)b.detail.flat(q(s-width/2-.08,s+width/2+.08,sill-.08,sill,.06),COLOURS.stone,o);
      if(!plain&&long)b.detail.flat(q(s-width/2-.12,s+width/2+.12,sill+height,sill+height+.17,.04),COLOURS.stone,o);
    };
    if(homes&&!t.entrance){
      // A home's front: per house along it (about 5 m each, pairs mirrored), a front door with a stone surround and a
      // small window over it, and the main windows beside it on each floor.
      const units=Math.max(1,Math.round(len/5.2)),uw=len/units,door=hex(t.doorColour);
      for(let k=0;k<units;k++){
        const s0=k*uw,left=k%2===0;
        const du=uw<3?s0+uw/2:left?s0+.95:s0+uw-.95,wu=left?s0+uw*.64:s0+uw*.36;
        if(!plain)b.detail.flat(q(du-.6,du+.6,y0,y0+2.25,f),COLOURS.stone,o);
        b.detail.regionQuad(q(du-.47,du+.47,y0,y0+2.05,f+.01),REGIONS.door,long?hex(ROW_DOORS[hashOf(`${t.id}-${k}`)%ROW_DOORS.length]!):door,o);
        // (A little roof over it.)
        if(!plain&&long){b.detail.flat([P(du-.8,y0+2.62,f),P(du+.8,y0+2.62,f),P(du+.8,y0+2.36,.75),P(du-.8,y0+2.36,.75)],COLOURS.slate,[o[0],1.6,o[2]],true);b.detail.flat(q(du-.8,du+.8,y0+2.26,y0+2.36,.75),COLOURS.signWhite,o)}
        if(uw>=3)windowAt(wu,y0+.9,Math.min(1.8,uw*.38),1.35);
        for(let level=1;level<t.levels;level++){
          const sill=y0+level*STOREY+.95;
          if(sill+1.4>H-.2)break;
          if(uw>=3)windowAt(wu,sill,Math.min(1.5,uw*.3),1.25);
          windowAt(du,sill+.15,.7,1);
        }
      }
      continue;
    }
    if(w.wayIn)wayIn(b,t,P,q,len,o,[dir.x,0,dir.z]);
    if(!plain&&t.use!=='residential'&&len>=LONG&&!w.shopfront){
      // (Its foot is darker, and brick has a course of stone at each floor.)
      b.detail.flat(q(0,len,y0,y0+.35,.03),colour.map(v=>v*.62) as RGB,o);
      if(brick)for(let l=1;l<t.levels;l++)if(y0+l*STOREY+.5<H-.3)b.detail.flat(q(0,len,y0+l*STOREY+.28,y0+l*STOREY+.46,.04),COLOURS.stone,o);
    }
    // (One window fits a wall of two metres.)
    const bays=Math.max(len>=2?1:0,Math.floor((len-.8)/2.8));
    for(let level=0;bays>0&&level<t.levels;level++){
      const sill=y0+level*STOREY+.95;
      if(sill+1.6>H-.2)break;
      if(level===0&&w.shopfront)continue;
      // (None behind a way in, its canopy and the name over it.)
      const clear=t.entrance&&w.front&&level<2?level?signWidth(len)/2+.8:entranceWidth(len)/2+1.2:w.wayIn&&!level?2.1:0;
      for(let i=0;i<bays;i++){const s=(i+.5)*len/bays;if(Math.abs(s-len/2)>=clear)windowAt(s,sill,Math.min(1.2,len-.7))}
    }
    if(w.shopfront){
      // Shop units about 5.5 m wide: stall riser, glazing with mullions, a door, a fascia and cornice.
      const units=doors.length,uw=len/units;
      const fascia=hex(t.fascia);let paneNo=hashOf(t.id);
      b.detail.flat(q(.1,len-.1,y0+2.85,y0+3.5,.06),fascia,o);
      b.detail.flat(q(.05,len-.05,y0+3.5,y0+3.62,.1),COLOURS.stone,o);
      for(const [k,{variant,from:d0,to:d1}] of doors.entries()){
        const s0=k*uw+.2,s1=(k+1)*uw-.2,doorLeft=variant.doorSide==='left',back=-variant.recess,top=y0+DOORWAY;
        // The doorway: the glazed door at the back of it, its sides and its ceiling.
        // The mapped building footprint and its collider remain unchanged.
        b.detail.flat(q(d0,d1,y0,top,back),fascia,o);
        b.detail.flat(q(d0+.12,d1-.12,y0+.28,top-.12,back+.012),DOOR_GLASS,o);
        b.detail.flat([P(d0,y0),P(d0,y0,back),P(d0,top,back),P(d0,top)],COLOURS.stone,[dir.x,0,dir.z]);
        b.detail.flat([P(d1,y0,back),P(d1,y0),P(d1,top),P(d1,top,back)],COLOURS.stone,[-dir.x,0,-dir.z]);
        b.detail.flat([P(d0,top),P(d1,top),P(d1,top,back),P(d0,top,back)],COLOURS.stone,[0,-1,0]);
        // (And its step: the ground outside, often grass, does not run in.)
        b.detail.flat(q(d0,d1,y0,y0+STEP,0),COLOURS.stone,o);
        b.detail.flat([P(d0,y0+STEP),P(d1,y0+STEP),P(d1,y0+STEP,back),P(d0,y0+STEP,back)],COLOURS.stone,[0,1,0]);
        const g0=doorLeft?d1+.1:s0,g1=doorLeft?s1:d0-.1;
        if(g1-g0<.4)continue;
        b.detail.flat(q(g0,g1,y0,y0+variant.stallHeight,f),fascia,o);
        // Glazing: each pane shows the business's window display (townscape.ts: from its name or trade, unlike the shop's next door).
        const panes=Math.max(1,Math.round((g1-g0)/variant.mullionSpacing));
        const [display,light,known]=windowOf(t,k);
        const open=lit(`${t.id},${k}`,.8),whole=display;
        for(let m=0;m<panes;m++){
          // (One cash machine to a bank: its other panes are the plain part of the picture.)
          const display=known==='bank'?k||m?plainPart(whole):whole:paneView(whole,paneNo++);
          const pane=(off:number)=>q(g0+(g1-g0)*m/panes,g0+(g1-g0)*(m+1)/panes,y0+variant.stallHeight,y0+2.7,off);
          b.detail.regionQuad(pane(f),display,light,o);
          // (Lit from inside after dark: what is shown is bright, not a blank sheet of light.)
          if(open)b.lights.regionQuad(pane(f+.006),display,SHOP_LIT,o);
        }
        for(let m=1;m<panes;m++){
          const s=g0+(g1-g0)*m/panes;
          b.detail.flat(q(s-.04,s+.04,y0+variant.stallHeight,y0+2.7,f+.01),fascia,o);
        }
        if(variant.canopy){
          b.detail.flat(q(s0,s1,y0+2.72,y0+2.82,.4),fascia,o);
          b.detail.flat([P(s0,y0+2.82,.4),P(s1,y0+2.82,.4),P(s1,y0+2.9,f),P(s0,y0+2.9,f)],COLOURS.stone,[0,1,0],true);
        }
      }
      // Pilasters at the ends of each unit.
      for(let k=0;k<=units;k++){const s=Math.min(len-.12,Math.max(.12,k*uw));b.detail.flat(q(s-.12,s+.12,y0,y0+2.85,.05),COLOURS.stone,o)}
    }
  }
  if(pitched){pitchedRoof(b,t,colour,brick,sheet);return}
  if(hip){hippedRoof(b,t,hip,colour,brick);return}
  // Flat roof (seen from above and in distant mirror views).
  flatArea(b.detail,t.ring,H-.25,COLOURS.felt);
}

/** One wall's, hedge's, fence's or rail's faces by themselves (tests). */
export function boundaryGeometry(s:Strip):Builders{
  const b:Builders={brick:new Geometry(),roof:new Geometry(),detail:new Geometry(),lights:new Geometry()};
  boundary(b,s);
  return b;
}
/** One building's faces by themselves, with nothing drawn (tests). */
export function buildingGeometry(t:TownBuilding):Builders{
  const b:Builders={brick:new Geometry(),roof:new Geometry(),detail:new Geometry(),lights:new Geometry()};
  townBuilding(b,t);
  return b;
}

/** A building with this many storeys keeps its windows wherever it stands; not a thin one (a chimney, a monument). */
const TALL=3;
const isThin=(t:TownBuilding)=>t.height>=12&&t.height>1.5*Math.sqrt(areaOf(t.ring));
/** How wide a way in is along a wall, and the name board over it (signage.ts), metres. */
export const signWidth=(len:number)=>Math.min(len-1,len>12?Math.min(10,len*.5):4.5);

/** A store's way in (a supermarket, a retail shed): the middle of the wall glazed, sliding doors in it, a canopy over it.
 * Its name goes above that (signage.ts). */
function storeFront(b:Builders,t:TownBuilding,P:(s:number,h:number,off?:number)=>V3,q:(s0:number,s1:number,h0:number,h1:number,off:number)=>[V3,V3,V3,V3],len:number,o:V3,along:V3):void{
  const y0=t.y,wide=entranceWidth(len),s0=(len-wide)/2,s1=s0+wide,top=y0+3.1;
  const panes=Math.max(3,Math.round(wide/1.6)),pane=wide/panes,door=Math.floor((panes-1)/2),frame=COLOURS['sheet-dark'],[shows,light]=windowOf(t,0);
  b.detail.flat(q(s0-.12,s1+.12,y0,top+.12,.05),frame,o);
  for(let i=0;i<panes;i++){
    const a=s0+i*pane+.05,c=a+pane-.1;
    // (The doors: clear dark glass, down to the ground, a rail across each.)
    if(i===door||i===door+1){b.detail.flat(q(a,c,y0+.03,y0+2.35,.07),DOOR_GLASS,o);b.detail.flat(q(a,c,y0+1,y0+1.07,.08),COLOURS.stone,o);b.detail.regionQuad(q(a,c,y0+2.45,top,.07),shows,light,o)}
    else b.detail.regionQuad(q(a,c,y0+.3,top,.07),paneView(shows,i),light,o);
  }
  for(let i=0;i<panes;i++)if(i!==door&&i!==door+1)b.lights.regionQuad(q(s0+i*pane+.05,s0+(i+1)*pane-.05,y0+.3,top,.076),paneView(shows,i),SHOP_LIT,o);
  const c0=s0-STORE_PORCH.past,c1=s1+STORE_PORCH.past,low=y0+STORE_PORCH.low,high=low+STORE_PORCH.thick,out=STORE_PORCH.out,trim=hex(t.fascia);
  b.detail.flat(q(c0,c1,low,high,out),trim,o);
  b.detail.flat([P(c0,high,.05),P(c1,high,.05),P(c1,high,out),P(c0,high,out)],COLOURS.felt,[0,1,0]);
  b.detail.flat([P(c0,low,.05),P(c1,low,.05),P(c1,low,out),P(c0,low,out)],COLOURS.stone,[0,-1,0]);
  for(const [s,k] of [[c0,-1],[c1,1]] as const)b.detail.flat([P(s,low,.05),P(s,low,out),P(s,high,out),P(s,high,.05)],trim,[along[0]*k,0,along[2]*k]);
}
const DOOR_GLASS:RGB=[.17,.2,.23];
/** The way into offices, a school or a hall: a pair of glass doors in a frame, a flat canopy over them. */
function wayIn(b:Builders,t:TownBuilding,P:(s:number,h:number,off?:number)=>V3,q:(s0:number,s1:number,h0:number,h1:number,off:number)=>[V3,V3,V3,V3],len:number,o:V3,along:V3):void{
  const y0=t.y,m=len/2,trim=hex(t.fascia),low=y0+DOOR_PORCH.low,high=low+DOOR_PORCH.thick,out=DOOR_PORCH.out,c0=m-DOOR_PORCH.half,c1=m+DOOR_PORCH.half;
  if(t.height<PORCH_FROM)return;
  b.detail.flat(q(m-1.05,m+1.05,y0,y0+2.4,.05),COLOURS['sheet-dark'],o);
  for(const s of [m-.96,m+.04])b.detail.flat(q(s,s+.92,y0+.05,y0+2.3,.07),DOOR_GLASS,o);
  b.detail.flat(q(m-.96,m+.96,y0+1,y0+1.06,.08),COLOURS.stone,o);
  b.detail.flat(q(c0,c1,low,high,out),trim,o);
  b.detail.flat([P(c0,high,.03),P(c1,high,.03),P(c1,high,out),P(c0,high,out)],COLOURS.felt,[0,1,0]);
  b.detail.flat([P(c0,low,.03),P(c1,low,.03),P(c1,low,out),P(c0,low,out)],COLOURS.stone,[0,-1,0]);
  for(const [s,k] of [[c0,-1],[c1,1]] as const)b.detail.flat([P(s,low,.03),P(s,low,out),P(s,high,out),P(s,high,.03)],trim,[along[0]*k,0,along[2]*k]);
}

/** The front doors along a row, each house's its own. */
const ROW_DOORS=['#7a1f1f','#1f3a5f','#2d5a3d','#e8e6df','#2b2b2e','#5a3d28','#3f6472'] as const;
/** A row's stretches of one brick: about two houses each. */
const rowStretches=(len:number)=>Math.max(2,Math.round(len/10.4));
function rowBricks(t:TownBuilding,w:TownBuilding['walls'][number],len:number,colour:RGB):RGB[]{
  const other=COLOURS[t.palette==='red-brick'?'brown-brick':'red-brick'];
  return Array.from({length:rowStretches(len)},(_,k)=>{
    const h=hashOf(`${t.id}-${w.a.x.toFixed(0)}-${k}`),light=.88+(h%24)/100,c=(h>>>6)%6===0?other:colour;
    return [c[0]*light,c[1]*light,c[2]*light];
  });
}

/** A wall this long (metres) is not left bare, whichever way it faces. */
const LONG=14;
/** Nor one this long far from the roads: it shows between the houses. */
const FAR_LONG=45;
/** Metres between the columns of a store's wall, and between the ways out along it. */
const COLUMNS=6.5,WAYS_OUT=27;
/** A store's long wall: columns down it, a band in the store's colour along the top, steel over the brick, and here and there a way
 * out; not across its glazed front, nor over the name there. */
function storeWall(b:Builders,t:TownBuilding,q:(s0:number,s1:number,h0:number,h1:number,off:number)=>[V3,V3,V3,V3],len:number,o:V3,front:boolean,sheet:boolean):void{
  const y0=t.y,H=y0+t.height,half=front?Math.max(entranceWidth(len)/2+.7,signWidth(len)/2+.3):0,clear=(s:number,r:number)=>!front||Math.abs(s-len/2)>half+r;
  const bays=Math.max(2,Math.round(len/COLUMNS)),steel=y0+Math.max(2.6,t.height*.5),trim=hex(t.fascia);
  // (Lighter than the brick under it, as the newer ones are.)
  if(!sheet&&hashOf(t.id)%4)for(let k=0,n=Math.ceil(len/SHEET_WIDTH/1.3);k<n;k++)b.detail.regionQuad(q(k*len/n,(k+1)*len/n,steel,H-.2,.05),REGIONS.cladding,COLOURS['sheet-pale'],o);
  b.detail.flat(q(0,len,H-.95,H-.22,.09),trim,o);
  for(let k=0;k<=bays;k++){
    const s=Math.min(len-.16,Math.max(.16,k*len/bays));
    if(clear(s,.2))b.detail.flat(q(s-.16,s+.16,y0,H-.95,.1),sheet?COLOURS['sheet-dark']:COLOURS['brown-brick'],o);
  }
  for(let k=0,n=Math.max(1,Math.round(len/WAYS_OUT));k<n;k++){
    const s=(Math.floor((k+.5)*bays/n)+.5)*len/bays;
    if(!clear(s,.6))continue;
    b.detail.flat(q(s-.62,s+.62,y0,y0+2.2,.06),COLOURS['sheet-dark'],o);
    b.detail.regionQuad(q(s-.5,s+.5,y0,y0+2.1,.1),REGIONS.shutter,COLOURS['sheet-grey'],o);
  }
}
/** The windows of a long wall away from the roads: fewer and wider than close by, for what can be made out from there. */
function farWindows(b:Builders,t:TownBuilding,q:(s0:number,s1:number,h0:number,h1:number,off:number)=>[V3,V3,V3,V3],len:number,H:number,o:V3):void{
  const bays=Math.max(1,Math.round(len/5)),half=t.use==='residential'?.65:1.2;
  for(let level=0;level<t.levels;level++){
    const sill=t.y+level*STOREY+.95;
    if(sill+1.6>H-.2)break;
    for(let i=0;i<bays;i++){const s=(i+.5)*len/bays;b.detail.regionQuad(q(s-half,s+half,sill,sill+1.45,.02),REGIONS.window,[1,1,1],o)}
  }
}

/** Profiled steel comes in pieces about this wide (metres), 16 ribs to each. */
const SHEET_WIDTH=3.4;
/** The doors on a side of a works building that a road sees: roller doors and a way in beside the first; on a small one,
 * a garage door. */
function shedDoors(b:Builders,t:TownBuilding,q:(s0:number,s1:number,h0:number,h1:number,off:number)=>[V3,V3,V3,V3],len:number,o:V3,sheet:boolean):void{
  const y0=t.y;
  if(!sheet){
    // (A barn, a store: boarded doors in the middle of a wall, and small windows along it.)
    if(len>6.2&&t.height>=3&&areaOf(t.ring)>=BARN){
      const high=Math.min(3.2,t.height-.7),paint=GARAGE_DOORS[2+hashOf(t.id)%4]!;
      b.detail.flat(q(len/2-1.6,len/2+1.6,y0,y0+high+.14,.03),COLOURS.stone,o);
      b.detail.regionQuad(q(len/2-1.45,len/2+1.45,y0,y0+high,.05),REGIONS.shutter,paint,o);
      for(let k=0,n=Math.floor(len/4.5);k<n;k++){const s=(k+.5)*len/n;if(Math.abs(s-len/2)>2.4&&t.height>=3.2)b.detail.regionQuad(q(s-.5,s+.5,y0+1.5,y0+2.3,.03),REGIONS.window,[1,1,1],o)}
      return;
    }
    // (The end of a garage, not its side.)
    if(len<2.3||len>6.2||t.height<2.3)return;
    const wide=Math.min(len-.5,len>4.8?4.3:2.3);
    b.detail.regionQuad(q(len/2-wide/2,len/2+wide/2,y0,y0+2.05,.03),REGIONS.shutter,GARAGE_DOORS[hashOf(t.id)%GARAGE_DOORS.length]!,o);
    return;
  }
  const {at,wide}=rollerDoors(len,t.height),high=Math.min(4.4,t.height-1),paint=hashOf(t.id)%2?COLOURS.shutter:COLOURS['sheet-blue'];
  for(const s of at){
    b.detail.flat(q(s-wide/2-.15,s+wide/2+.15,y0,y0+high+.18,.07),COLOURS['sheet-dark'],o);
    b.detail.regionQuad(q(s-wide/2,s+wide/2,y0,y0+high,.09),REGIONS.shutter,paint,o);
  }
  const s=(at[0]??0)-wide/2-1.1;
  if(s>.7)b.detail.regionQuad(q(s-.5,s+.5,y0,y0+2.1,.08),REGIONS.door,paint,o);
}
/** A brick outbuilding of this many square metres is no garage. */
const BARN=60;
const GARAGE_DOORS:readonly RGB[]=[[.9,.9,.88],[.9,.9,.88],[.32,.36,.4],[.42,.29,.2],[.25,.36,.3],[.72,.74,.75]];

/** One slope of a slate or tiled roof; its first side is the eaves. */
function roofPlane(b:Builders,t:TownBuilding,pts:V3[],out:V3):void{
  const [p0,p1]=[pts[0]!,pts[1]!];
  const e=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],el=Math.hypot(...e)||1;
  const uvs=pts.map(p=>{
    const dd=[p[0]-p0[0],p[1]-p0[1],p[2]-p0[2]];
    const u=(dd[0]!*e[0]!+dd[1]!*e[1]!+dd[2]!*e[2]!)/el;
    const v=Math.hypot(dd[0]!-u*e[0]!/el,dd[1]!-u*e[1]!/el,dd[2]!-u*e[2]!/el);
    return [u/ROOF_TILE,v/ROOF_TILE] as [number,number];
  });
  b.roof.polygon(pts,uvs,COLOURS[t.roofColour],out);
}

/** The roof of a row of homes that is no plain rectangle (an L, a crescent): the line of its eaves (the walls' own, past the
 * small steps in them), how far its slopes run in from there, and the outline of the level top between them. */
interface Hip{eaves:Vec2[];run:number;top:Vec2[]}
function hipOf(ring:readonly Vec2[]):Hip|null{
  const eaves=plainer(ring,SMALL_STEP);
  for(let run=4.4;run>1;run-=.4){const top=drawnIn(eaves,run);if(top)return {eaves,run,top}}
  return null;
}
const SMALL_STEP=.6;
/** How steep it is, and metres between its chimneys. */
const HIP_PITCH=.7,STACKS=10.4;
function hippedRoof(b:Builders,t:TownBuilding,{eaves,run,top}:Hip,colour:RGB,brick:boolean):void{
  const H=t.y+t.height,rise=run*HIP_PITCH,n=eaves.length,turn=signedArea(eaves)<0?-1:1;
  // (What a step in the wall leaves open behind the gutter.)
  if(eaves.length<t.ring.length)flatArea(b.detail,t.ring,H-.05,COLOURS.felt);
  eaves.forEach((p,i)=>{
    const q=eaves[(i+1)%n]!,a=top[i]!,c=top[(i+1)%n]!,l=Math.hypot(q.x-p.x,q.z-p.z),d={x:(q.x-p.x)/l,z:(q.z-p.z)/l},out={x:d.z*turn,z:-d.x*turn};
    roofPlane(b,t,[[p.x,H,p.z],[q.x,H,q.z],[c.x,H+rise,c.z],[a.x,H+rise,a.z]],[out.x,1,out.z]);
    if(t.detail!=='full'||l<8)return;
    // Chimneys along the houses' fronts and backs, just over the top of the slope.
    const k=Math.max(1,Math.round(l/STACKS)),length=Math.hypot(c.x-a.x,c.z-a.z);
    if(length>2&&i%2===0)for(let m=0;m<k;m++){const s=(m+.5)*length/k;chimney(b,{x:a.x+d.x*s-out.x*.3,z:a.z+d.z*s-out.z*.3},H+rise,d,brick?colour:COLOURS['red-brick'])}
  });
  flatArea(b.detail,top,H+rise,COLOURS.felt);
}
/** A stack with two pots, standing on a ridge at height `y`. */
function chimney(b:Builders,p:Vec2,y:number,along:Vec2,colour:RGB):void{
  box(b.brick,p,y-.7,along,.95,.6,1.75,brickFace(colour),false);
  box(b.detail,p,y+1.05,along,1.05,.7,.1,flatFace(COLOURS.stone));
  for(const k of [-.25,.25])prism(b.detail,p.x-along.z*k,p.z+along.x*k,y+1.15,.32,.11,.09,[.55,.3,.2],5);
}

/** A gable roof on a four-sided outline: ridge along the longer sides, gable ends in the wall material. */
function pitchedRoof(b:Builders,t:TownBuilding,colour:RGB,brick:boolean,sheet=false):void{
  const r=t.ring,H=t.y+t.height;
  const len=(i:number)=>Math.hypot(r[(i+1)%4]!.x-r[i]!.x,r[(i+1)%4]!.z-r[i]!.z);
  // The ridge runs along edges k and k+2: along the street where a wall faces one (a terraced house is deeper
  // than it is wide, but its ridge runs along the street, its gable ends against its neighbours); otherwise along
  // the long sides.
  const front=t.walls.findIndex(w=>w.front),facing=front>=0?front:t.walls.findIndex(w=>w.facesRoad||w.shopfront);
  const k=facing>=0?facing%2:len(0)+len(2)>=len(1)+len(3)?0:1;
  const a=r[k]!,bq=r[(k+1)%4]!,c=r[(k+2)%4]!,d=r[(k+3)%4]!;
  const short=Math.min(len(k+1),len((k+3)%4));
  // (A works building's metal roof is nearly flat; a garage's low.)
  const rise=sheet?Math.min(3,Math.max(.6,short*.13)):t.use==='utility'?Math.min(1.8,short*.3):Math.min(3.2,Math.max(1.6,short*.35));
  const m1={x:(bq.x+c.x)/2,z:(bq.z+c.z)/2},m3={x:(d.x+a.x)/2,z:(d.z+a.z)/2};
  const V=(p:{x:number;z:number},h:number):V3=>[p.x,h,p.z];
  const plane=(pts:V3[],outV:V3)=>roofPlane(b,t,pts,outV);
  const outOf=(p:{x:number;z:number},q:{x:number;z:number})=>{
    // Horizontal normal of edge p→q pointing away from the outline's centre.
    const cx=(a.x+bq.x+c.x+d.x)/4,cz=(a.z+bq.z+c.z+d.z)/4;
    let nx=-(q.z-p.z),nz=q.x-p.x;
    const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
    if(nx*((p.x+q.x)/2-cx)+nz*((p.z+q.z)/2-cz)<0){nx=-nx;nz=-nz}
    return [nx,nz] as const;
  };
  const [n0x,n0z]=outOf(a,bq),[n2x,n2z]=outOf(c,d);
  if(sheet){
    const between=(p:V3,s:V3,k:number):V3=>[p[0]+(s[0]-p[0])*k,p[1]+(s[1]-p[1])*k,p[2]+(s[2]-p[2])*k];
    for(const [e0,e1,r1,r0,nx,nz] of [[V(a,H),V(bq,H),V(m1,H+rise),V(m3,H+rise),n0x,n0z],[V(c,H),V(d,H),V(m3,H+rise),V(m1,H+rise),n2x,n2z]] as const)
      for(let i=0,n=Math.ceil(len(k)/SHEET_WIDTH);i<n;i++)
        b.detail.regionQuad([between(e0,e1,i/n),between(e0,e1,(i+1)/n),between(r0,r1,(i+1)/n),between(r0,r1,i/n)],REGIONS.cladding,COLOURS.sheetRoof,[nx,1,nz]);
  }else{
    plane([V(a,H),V(bq,H),V(m1,H+rise),V(m3,H+rise)],[n0x,1,n0z]);
    plane([V(c,H),V(d,H),V(m3,H+rise),V(m1,H+rise)],[n2x,1,n2z]);
  }
  // Chimneys on the ridge, as the houses beside it have: a stack at one end, or at both of a long roof.
  if(!sheet&&t.use!=='utility'&&t.detail==='full'&&t.levels<=3){
    const l=Math.hypot(m3.x-m1.x,m3.z-m1.z),along={x:(m3.x-m1.x)/(l||1),z:(m3.z-m1.z)/(l||1)},first=hashOf(`${t.id}-stack`)%2;
    if(l>4)for(const end of l>13?[0,1]:[first]){
      const p=end?{x:m3.x-along.x*.7,z:m3.z-along.z*.7}:{x:m1.x+along.x*.7,z:m1.z+along.z*.7};
      chimney(b,p,H+rise,along,brick?colour:COLOURS['red-brick']);
    }
  }
  for(const [p,q,m] of [[bq,c,m1],[d,a,m3]] as const){
    const [nx,nz]=outOf(p,q);
    const pts:V3[]=[V(p,H),V(q,H),V(m,H+rise)];
    if(brick){const w=Math.hypot(q.x-p.x,q.z-p.z);b.brick.polygon(pts,[[0,0],[w/BRICK_TILE,0],[w/2/BRICK_TILE,rise/BRICK_TILE]],colour,[nx,0,nz])}
    else b.detail.flat(pts,colour,[nx,0,nz]);
  }
}

function obelisk(g:Geometry,m:Obelisk):void{
  const c=hex(m.colour),w=m.width;
  box(g,m,m.y,{x:0,z:-1},w,w,.4,flatFace(c.map(v=>v*.9) as RGB));
  box(g,m,m.y+.4,{x:0,z:-1},w*.75,w*.75,1.0,flatFace(c));
  // Tapering shaft (square) and a pointed top, within the block's height.
  const shaft=m.height-1.4-.55;
  prism(g,m.x,m.z,m.y+1.4,shaft,w*.3,w*.2,c,4);
  prism(g,m.x,m.z,m.y+1.4+shaft,.55,w*.2,.01,c,4);
}

export interface ParkedFootprint{x:number;z:number;y:number;heading:number;width:number;length:number}
/** The parked cars' outlines as they are drawn (smaller than their models: carSpecs.ts). */
export const parkedFootprints=(cars:ReadonlyArray<{model:CarModelId;x:number;z:number;y:number;heading:number}>):ParkedFootprint[]=>
  cars.map(c=>{const {width,length}=parkedSize(CAR_MODELS[c.model]);return {x:c.x,z:c.z,y:c.y,heading:c.heading,width,length}});
/** The shade under a parked car: inside the body's outline (its width is over the mirrors), with the corners off as the
 * body's are, so it reads as shade and not as a slab the car stands on. */
export const shadeSize=(c:{width:number;length:number})=>({width:c.width-.42,length:c.length-.6,corner:.3});
/** A parked panel van (project-owned geometry), filling its width × length × height box. */
export interface VanFootprint extends ParkedFootprint{height:number;colour:string}

/**
 * A panel van from a side profile extruded across its width: tall load box,
 * sloping windscreen, short bonnet; cab windows, rear door windows, bumpers,
 * lamps and wheels. Everything stays inside the van's box (its collider).
 */
function panelVan(g:Geometry,v:VanFootprint):void{
  const f={x:Math.sin(v.heading),z:-Math.cos(v.heading)},a={x:-f.z,z:f.x};
  const W=v.width/2,L=v.length/2,H=v.height;
  const P=(u:number,along:number,h:number):V3=>[v.x+a.x*u+f.x*along,v.y+h,v.z+a.z*u+f.z*along];
  const body=hex(v.colour),glass:RGB=[.1,.12,.14],trim:RGB=[.16,.16,.17],tyre:RGB=[.07,.07,.07];
  // Side profile (along, height), front at +L: convex, so each side is one polygon.
  const clear=.32;
  const profile:Array<[number,number]>=[[-L,clear],[L,clear],[L,1.02],[L-.38,1.2],[L-1.15,H-.04],[L-1.3,H],[-L,H]];
  for(const side of [-1,1]){
    const pts=profile.map(([s,h])=>P(side*W,s,h));
    g.flat(side>0?pts:[...pts].reverse(),body,[a.x*side,0,a.z*side]);
  }
  for(let i=0;i<profile.length;i++){
    const [s0,h0]=profile[i]!,[s1,h1]=profile[(i+1)%profile.length]!;
    // Outward normal of this edge in the (along, height) plane.
    const ds=s1-s0,dh=h1-h0,l=Math.hypot(ds,dh)||1;
    const ns=dh/l,nh=-ds/l;
    const out:V3=[f.x*ns,nh,f.z*ns];
    const windscreen=i===3;
    g.flat([P(-W,s0,h0),P(W,s0,h0),P(W,s1,h1),P(-W,s1,h1)],i===0?trim:body,out);
    if(windscreen){
      const t0=.08,t1=.9,inset=.12;
      const q=(t:number)=>[s0+ds*t,h0+dh*t] as const;
      const [a0,b0]=q(t0),[a1,b1]=q(t1);
      const o=.012;
      g.flat([P(-W+inset,a0+ns*o,b0+nh*o),P(W-inset,a0+ns*o,b0+nh*o),P(W-inset,a1+ns*o,b1+nh*o),P(-W+inset,a1+ns*o,b1+nh*o)],glass,out);
    }
  }
  // Cab side windows (below the roof, behind the windscreen pillar) and a dark rear-door seam with two small windows.
  for(const side of [-1,1]){
    const u=side*(W+.01),out:V3=[a.x*side,0,a.z*side];
    const win=[P(u,L-1.95,1.38),P(u,L-.62,1.38),P(u,L-1.13,2.06),P(u,L-1.95,2.06)];
    g.flat(side>0?win:[...win].reverse(),glass,out);
    const seam=[P(u,L-2.0,clear+.15),P(u,L-1.97,clear+.15),P(u,L-1.97,H-.1),P(u,L-2.0,H-.1)];
    g.flat(side>0?seam:[...seam].reverse(),trim,out);
  }
  const back:V3=[-f.x,0,-f.z],front:V3=[f.x,0,f.z];
  for(const u of [-.5,.5])g.flat([P(u+.36,-L-.01,1.45),P(u-.36,-L-.01,1.45),P(u-.36,-L-.01,2.05),P(u+.36,-L-.01,2.05)],glass,back);
  g.flat([P(.012,-L-.012,clear+.2),P(-.012,-L-.012,clear+.2),P(-.012,-L-.012,H-.08),P(.012,-L-.012,H-.08)],trim,back);
  // Bumpers and lamps.
  box(g,{x:v.x+f.x*(L-.09),z:v.z+f.z*(L-.09)},v.y+clear-.02,f,v.width,.18,.3,flatFace(trim));
  box(g,{x:v.x-f.x*(L-.09),z:v.z-f.z*(L-.09)},v.y+clear-.02,f,v.width,.18,.3,flatFace(trim));
  for(const side of [-1,1]){
    g.flat([P(side*(W-.08),L+.012,.78),P(side*(W-.42),L+.012,.78),P(side*(W-.42),L+.012,.95),P(side*(W-.08),L+.012,.95)],[.92,.92,.86],front);
    g.flat([P(side*(W-.06),-L-.012,.62),P(side*(W-.26),-L-.012,.62),P(side*(W-.26),-L-.012,1.1),P(side*(W-.06),-L-.012,1.1)],[.62,.08,.07],back);
  }
  // Wheels: dark blocks under the body, flush with its sides.
  for(const s of [L-.95,-L+1.05])for(const side of [-1,1]){
    const c={x:v.x+a.x*side*(W-.13)+f.x*s,z:v.z+a.z*side*(W-.13)+f.z*s};
    box(g,c,v.y,f,.25,.68,.68,flatFace(tyre));
  }
}

export interface BuiltStreetscape{
  /** The meshes built now. */
  readonly meshes:Mesh[];
  /** A large area (built near the car only): builds and frees sections as the car moves (CellStream.update). */
  update(x:number,z:number,until?:number):number;
  /** Diagnostics (CellStream.timing). */
  readonly timing:{cells:number;ms:number;slowestStep:number};
  /** The houses drawn as models (houseModels.ts), in place of drawn ones. */
  readonly modelHouses:readonly HousePlacement[];
  /** The street kit's models (streetKit.ts), and the buildings its pubs, restaurants and Victorian rows stand in for. */
  readonly kit:readonly KitPlacement[];
  readonly kitBuildings:ReadonlySet<string>;
  /** Not drawn until told otherwise: those lamp posts and poles (`lampId`, `itemId`). */
  leaveOut(out:LeftOut):void;
  /** Whether a section (`sectionKey`) is built now. */
  built(key:string):boolean;
  dispose():void;
}

/** Section size for the street's meshes: each view (and each mirror) draws only the sections in front of it. */
const CHUNK=200;
/** The section a point's scenery is built in (a town building's: its outline's first corner). */
export const sectionKey=(x:number,z:number)=>`${Math.floor(x/CHUNK)},${Math.floor(z/CHUNK)}`;

/**
 * Builds the street's meshes under `parent`. `parked` adds a soft ground shadow under each parked car. With `stream`
 * (a large area), each section is built only while the car is near it. `edges` close roads' ends (roadEnds.ts).
 */
export function buildStreetscape(scene:Scene,layout:StreetLayout|null,parent:TransformNode,parked:ParkedFootprint[],vans:VanFootprint[]=[],stream:StreamRange|null=null,
  models:{edges?:readonly Strip[];houses?:HouseModels|null;kit?:StreetKit|null;ground?:GroundAt}={}):BuiltStreetscape{
  const houseModels=models.houses??null,kit=models.kit??null;
  // What goes in each section, drawn when the section is built.
  const work=new Map<string,Array<(b:Builders)=>void>>();
  const at=(x:number,z:number,draw:(b:Builders)=>void)=>{
    const key=sectionKey(x,z);
    (work.get(key)??work.set(key,[]).get(key)!).push(draw);
  };
  const street=layout??{houses:[],strips:[],pads:[],lamps:[],bins:[],drains:[],items:[]};
  // Homes the house models stand in for (houseModels.ts) are not drawn; each section builds its models' meshes.
  // The street kit first (streetKit.ts: a pub, a restaurant, the odd Victorian row, and furniture), then houses.
  const kitPlan=kit?planStreetKit(layout,models.ground,kit.lite):{placements:[],replaced:new Set<string>()};
  const kitPlaced=new Map<string,KitPlacement[]>();
  let kitMaterials:Map<string,StandardMaterial>|null=null;
  const modelled=planHouseModels(layout,houseModels?.count??0,kitPlan.replaced);
  const modelHouses=new Map<string,HousePlacement[]>();
  let houseMaterials:StandardMaterial[]|null=null;
  for(const p of modelled.placements){
    const key=sectionKey(p.x,p.z);
    (modelHouses.get(key)??modelHouses.set(key,[]).get(key)!).push(p);
    if(!work.has(key))work.set(key,[]);
  }
  for(const p of kitPlan.placements){
    const key=sectionKey(p.x,p.z);
    (kitPlaced.get(key)??kitPlaced.set(key,[]).get(key)!).push(p);
    if(!work.has(key))work.set(key,[]);
  }
  for(const id of kitPlan.replaced)modelled.replaced.add(id);
  for(const h of street.houses)if(!modelled.replaced.has(h.id))at(h.frame.ox,h.frame.oz,b=>house(b,h));
  for(const s of [...street.strips,...models.edges??[]])at((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2,b=>boundary(b,s));
  for(const p of street.pads)at(p.corners[0].x,p.corners[0].z,b=>{
    const y=p.y;
    const pts=p.corners.map(c=>[c.x,y,c.z] as V3);
    if(p.kind==='path'||p.kind==='drive')b.detail.regionQuad(pts as [V3,V3,V3,V3],REGIONS.paving,p.kind==='path'?COLOURS.path:COLOURS.drive,[0,1,0]);
    else b.detail.flat(pts,YARD_TONES[p.kind],[0,1,0]);
  });
  // (Where in a section's mesh the numbers of each lamp post and pole are.)
  const parts=new Map<string,Array<{id:string;from:number;to:number}>>(),marked=(id:string,x:number,z:number,draw:(b:Builders)=>void)=>at(x,z,b=>{
    const from=b.detail.positions.length,key=sectionKey(x,z);draw(b);
    (parts.get(key)??parts.set(key,[]).get(key)!).push({id,from,to:b.detail.positions.length});
  });
  street.lamps.forEach((l,i)=>marked(lampId(i),l.x,l.z,b=>{
    prism(b.detail,l.x,l.z,l.y,6,.09,.06,COLOURS.lamp);
    const f={x:Math.sin(l.heading),z:-Math.cos(l.heading)};
    box(b.detail,{x:l.x+f.x*.35,z:l.z+f.z*.35},l.y+5.9,f,.08,.75,.08,flatFace(COLOURS.lamp));
    box(b.detail,{x:l.x+f.x*.8,z:l.z+f.z*.8},l.y+5.78,f,.26,.6,.14,flatFace(COLOURS.lantern));
  }));
  for(const bin of street.bins)at(bin.x,bin.z,b=>{
    const f={x:Math.sin(bin.heading),z:-Math.cos(bin.heading)};
    box(b.detail,bin,bin.y,f,.58,.72,1,flatFace(hex(bin.colour)));
    box(b.detail,bin,bin.y+1,f,.62,.78,.05,flatFace(hex(bin.colour).map(c=>c*.8) as RGB));
  });
  street.items.forEach((m,i)=>m.kind==='pole'?marked(itemId(i),m.x,m.z,b=>streetItem(b.detail,m)):at(m.x,m.z,b=>streetItem(b.detail,m)));
  for(const d of street.drains)at(d.x,d.z,b=>{
    const f={x:Math.sin(d.heading),z:-Math.cos(d.heading)},a={x:-f.z,z:f.x};
    const P=(u:number,v:number):V3=>[d.x+a.x*u+f.x*v,d.y,d.z+a.z*u+f.z*v];
    b.detail.regionQuad([P(-.2,-.25),P(.2,-.25),P(.2,.25),P(-.2,.25)],REGIONS.grate,COLOURS.grate,[0,1,0]);
  });
  for(const v of vans)at(v.x,v.z,b=>panelVan(b.detail,v));
  if(layout?.town){
    for(const t of layout.town.buildings)if(!modelled.replaced.has(t.id))at(t.ring[0]!.x,t.ring[0]!.z,b=>townBuilding(b,t));
    for(const m of layout.town.obelisks)at(m.x,m.z,b=>obelisk(b.detail,m));
  }
  for(const c of [...parked,...vans])at(c.x,c.z,b=>{
    const f={x:Math.sin(c.heading),z:-Math.cos(c.heading)},a={x:-f.z,z:f.x};
    const P=(u:number,v:number):V3=>[c.x+a.x*u+f.x*v,c.y+.004,c.z+a.z*u+f.z*v];
    const shade=shadeSize(c),w=shade.width/2,l=shade.length/2;
    const k=shade.corner;
    b.detail.flat([P(-w+k,-l),P(w-k,-l),P(w,-l+k),P(w,l-k),P(w-k,l),P(-w+k,l),P(-w,l-k),P(-w,-l+k)],COLOURS.shadow,[0,1,0]);
  });

  const material=(name:string,texture:import('../engine/babylon').DynamicTexture|null)=>{
    const m=new StandardMaterial(name,scene);
    m.diffuseTexture=texture;
    m.specularColor=new Color3(.04,.04,.04);
    m.backFaceCulling=true;
    m.freeze();
    return m;
  };
  // (Unlit, added to the window under it: weather.ts shows these after dark.)
  const windowLights=new StandardMaterial('window-lights',scene);
  windowLights.disableLighting=true;windowLights.diffuseColor=Color3.Black();windowLights.specularColor=Color3.Black();windowLights.emissiveColor=Color3.White();
  windowLights.alphaMode=1;windowLights.transparencyMode=2;windowLights.alpha=.999;windowLights.disableDepthWrite=true;windowLights.zOffset=-2;windowLights.zOffsetUnits=-8;
  const detail=detailTexture(scene);
  // (Shop windows are lit with their own picture; the plain ones use its white corner.)
  windowLights.diffuseTexture=detail;
  const materials=[material('scenery-brick',null),material('scenery-roof',null),material('scenery-detail',detail)];
  // (Windows and shop fronts lie on their walls: drawn in front of them however far off; the names over the shops in front
  // of those, signageMesh.ts.)
  materials[2]!.zOffset=-1;materials[2]!.zOffsetUnits=-4;
  // Brick and roof slates: CC0 photos in light grey (photoTextures.ts), the drawn textures until they load. The brick
  // photo has 6 bricks by 20 courses, the drawn brick's 0.9 m repeat 4 by 12; the slates' photo covers 1.5 m, the drawn
  // roof's repeat 1 m.
  applyPhoto(materials[0]!,'brick',[4/6,12/20],()=>brickTexture(scene),{anisotropy:4,ownsFallback:true});
  applyPhoto(materials[1]!,'roof',1/1.5,()=>roofTexture(scene),{anisotropy:4,ownsFallback:true});
  let out=NONE;const places=new Map<Mesh,Map<string,{at:number;place:Float32Array}>>();
  const hide=(mesh:Mesh,id:string,hidden:boolean)=>{const p=places.get(mesh)?.get(id);if(p)rewrite(mesh,'position',p.at,hidden?new Float32Array(p.place.length).fill(-50):p.place)};
  // (Written here, outside a section's own building: in there it kept all of that section's lists alive as long as the mesh.)
  const forget=(m:Mesh)=>{m.onDisposeObservable.add(()=>places.delete(m))};
  const cells=new CellStream(CHUNK,work.keys(),function*(key){
    parts.delete(key);
    // (A step for each house or item, and one for each of the section's three meshes.)
    const b:Builders={brick:new Geometry(),roof:new Geometry(),detail:new Geometry(),lights:new Geometry()};
    for(const draw of work.get(key)!){draw(b);yield}
    const meshes:Mesh[]=[];
    for(const [g,kind,mat] of [[b.brick,'brick',materials[0]!],[b.roof,'roof',materials[1]!],[b.detail,'detail',materials[2]!]] as const){
      const m=g.mesh(`streetscape-${kind}-${key}`,scene,mat,parent);
      // (Receiving from the start: the materials are frozen, so a mesh only takes shadows if it does when first drawn.
      // Harmless without shadows.)
      if(m){m.receiveShadows=true;meshes.push(m)}
      if(m&&kind==='detail'){
        places.set(m,new Map((parts.get(key)??[]).map(p=>[p.id,{at:p.from,place:new Float32Array(g.positions.slice(p.from,p.to))}])));
        forget(m);
        for(const id of out)hide(m,id,true);
      }
      yield;
    }
    const placed=modelHouses.get(key);
    if(placed&&houseModels)houseModels.lights(placed,(points,out,window)=>{const glow=lit(window,.42);if(glow)b.lights.flat(points,glow,out)});
    const lights=b.lights.mesh(`streetscape-lights-${key}`,scene,windowLights,parent);
    if(lights){lights.isVisible=isDark();meshes.push(lights)}
    if(placed&&houseModels)meshes.push(...houseModels.build(`streetscape-houses-${key}`,placed,parent,houseMaterials??=houseModels.materials()));
    const kitHere=kitPlaced.get(key);
    if(kitHere&&kit)meshes.push(...kit.build(`streetscape-kit-${key}`,kitHere,parent,kitMaterials??=kit.materials()));
    return meshes;
  },stream);
  return {
    get meshes(){return cells.meshes()},
    update:(x,z,until)=>cells.update(x,z,until),
    timing:cells.timing,
    modelHouses:modelled.placements,
    kit:kitPlan.placements,
    kitBuildings:kitPlan.replaced,
    leaveOut(now){
      for(const mesh of places.keys()){for(const id of out)if(!now.has(id))hide(mesh,id,false);for(const id of now)if(!out.has(id))hide(mesh,id,true)}
      out=now;
    },
    built:key=>cells.has(key),
    dispose(){
      cells.dispose();
      for(const m of [windowLights,...materials,...houseMaterials??[],...kitMaterials?.values()??[]]){m.diffuseTexture?.dispose();m.bumpTexture?.dispose();m.dispose()}
    }
  };
}
