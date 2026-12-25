import {packed} from './packed';
import {GROUND_BEHIND} from './groundAreas';
import {
  Color3,CreateBox,CreateCylinder,CreateDisc,CreateGround,CreateRibbon,CreateSphere,DynamicTexture,Mesh,DirectionalLight,HemisphericLight,StandardMaterial,TransformNode,Vector3,
  VertexData,Scene
} from '../engine/babylon';
import {degToRad,type Location,type Road,type Vec2} from '../contracts';
import {rotationYFromHeading} from '../engine/babylonAdapter';
import type {QualityProfile} from '../engine/quality';
import {ISLAND_KERB,pointAtAlong,roadHalfWidth} from './roadGeometry';
import {RoadGround,type GroundPart,type GroundPieces} from './roadGround';
import {SKIES,beforeTone,buildSky,configureTone,mapWorldUVs,texture,type SurfaceKind} from './surfaces';
import {paintSteps,type Marking} from './roadPaint';
import {layoutRoundabouts,standingBollards} from './roundaboutLayout';
import {bridgeMeshes} from './bridgeMesh';
import {buildSea,seaGround,type Sea} from './sea';
import type {Terrain} from './terrain';
import {CellStream,type StreamRange} from './cellStream';
import {carParkMarkings} from './carParkMesh';
import {roadWords} from './roadWords';
import {all,type Steps} from './steps';

export interface BuiltWorld{
  root:TransformNode;
  /** Meshes that can hide hazards from the driver (used by later stages). */
  occluders:Mesh[];
  /** The sun (casts the shadows near the car, shadows.ts). */
  sun:DirectionalLight;
  /** A large area's roads, built near the car only (null: all built). */
  roads:CellStream|null;
  dispose():void;
}

/** How far the ground reaches beyond the outermost roads (metres): past the haze's end (650 m) and the mirrors' range. */
const GROUND_MARGIN=900;

/** Cell size for a large area's roads (metres). */
const ROAD_CELL=200;

/** The longest piece of road laid on real ground (metres). */
const ON_TERRAIN=2;

/** Where the sun shines (unit vector): from the south-west, about 38 degrees up. */
export const SUN_DIRECTION=new Vector3(.5,-.62,-.6).normalize();

/** Haze at the horizon (also the fog colour). */
const SKY=SKIES.day.horizon;

function material(scene:Scene,name:string,color:Color3,specular=.05):StandardMaterial{
  const m=new StandardMaterial(name,scene);
  m.diffuseColor=color;
  m.specularColor=new Color3(specular,specular,specular);
  return m;
}

/**
 * Paint lies a few millimetres above the road: further off than about 70 m the depth buffer cannot tell them apart and
 * the lines flicker in and out of the tarmac. Drawn nearer by a little more than the surface's own depth slope, they
 * always win (a road seen at a grazing angle, where it matters, has a steep slope; nothing else lies that close).
 */
function paintOnRoad(m:StandardMaterial):void{
  m.zOffset=-1;
  m.zOffsetUnits=-4;
}

/** The roads' ground (roadGround.ts) gathered per material: flat pieces facing up and kerb faces, as one mesh each. */
class GroundMeshes{
  private readonly of=new Map<GroundPart,{positions:number[];normals:number[];indices:number[]}>();
  private part(part:GroundPart){let p=this.of.get(part);if(!p){p={positions:[],normals:[],indices:[]};this.of.set(part,p)}return p}
  add({patches,kerbs}:GroundPieces):void{
    for(const {part,ring,y} of patches){
      const m=this.part(part),n=m.positions.length/3;
      for(const p of ring){m.positions.push(p.x,y,p.z);m.normals.push(0,1,0)}
      for(let k=1;k<ring.length-1;k++)m.indices.push(n,n+k,n+k+1);
    }
    for(const {a,b,out,y0,y1} of kerbs){
      const m=this.part('kerb'),n=m.positions.length/3;
      // (From the left of whoever looks at it.)
      const [p,q]=(b.x-a.x)*out.z-(b.z-a.z)*out.x<0?[a,b]:[b,a];
      m.positions.push(p.x,y0,p.z,q.x,y0,q.z,q.x,y1,q.z,p.x,y1,p.z);
      for(let k=0;k<4;k++)m.normals.push(out.x,0,out.z);
      m.indices.push(n,n+1,n+2,n,n+2,n+3);
    }
  }
  /** The meshes, one a part, named `<name>-<part>`. */
  meshes(scene:Scene,name:string,parent:TransformNode):Array<[GroundPart,Mesh]>{
    return [...this.of].map(([part,d])=>{
      const mesh=new Mesh(`${name}-${part}`,scene),data=new VertexData();
      // (Texture places are given with the others' (mapWorldUVs): meshes merged must all have them.)
      data.positions=d.positions;data.normals=d.normals;data.indices=d.indices;data.uvs=new Array(d.positions.length/3*2).fill(0);
      packed(data).applyToMesh(mesh);mesh.parent=parent;
      return [part,mesh];
    });
  }
}

/** Strokes of paint gathered per material, a flat rectangle each, as one mesh. (A mesh for each stroke, merged afterwards, was most
 * of the time a town's roads took: it has thousands.) */
export class Strokes{
  private readonly of=new Map<StandardMaterial,{name:string;positions:number[];normals:number[];indices:number[];uvs:number[]}>();
  constructor(private readonly scene:Scene,private readonly parent:TransformNode){}
  add(name:string,{a,b,width}:Marking['strokes'][number],y:number,mat:StandardMaterial):void{
    let m=this.of.get(mat);
    if(!m)this.of.set(mat,m={name,positions:[],normals:[],indices:[],uvs:[]});
    const n=m.positions.length/3,l=Math.hypot(b.x-a.x,b.z-a.z),x=(b.z-a.z)/l*width/2,z=-(b.x-a.x)/l*width/2;
    for(const [p,k,v] of [[a,1,1],[b,1,0]] as const)for(const side of [1,-1]){m.positions.push(p.x+x*side*k,y,p.z+z*side*k);m.normals.push(0,1,0);m.uvs.push((side+1)/2,v)}
    m.indices.push(n+3,n+1,n,n+2,n+3,n);
  }
  /** What there is so far, as meshes for `add`. */
  into(add:(mat:StandardMaterial,...meshes:Mesh[])=>void):void{
    for(const [mat,d] of this.of){
      const mesh=new Mesh(d.name,this.scene),data=new VertexData();
      data.positions=d.positions;data.normals=d.normals;data.indices=d.indices;data.uvs=d.uvs;
      data.applyToMesh(mesh);mesh.parent=this.parent;add(mat,mesh);
    }
    this.of.clear();
  }
}

/** With `stream` (a large area), the roads are built only near the car, in cells (BuiltWorld.roads). */
export const buildWorld=(...of:Parameters<typeof worldSteps>):BuiltWorld=>all(worldSteps(...of));
export function* worldSteps(scene:Scene,location:Location,quality:QualityProfile,terrain:Terrain|null=null,stream:StreamRange|null=null,sea:Sea|null=null):Steps<BuiltWorld>{
  scene.clearColor.set(SKY.r,SKY.g,SKY.b,1);
  // Light haze: distant houses fade into the sky rather than ending against it (mirrors included).
  scene.fogMode=Scene.FOGMODE_LINEAR;
  scene.fogColor=beforeTone(SKY,1.4);
  scene.fogStart=180;
  scene.fogEnd=650;
  scene.ambientColor=new Color3(.3,.3,.3);
  configureTone(scene);
  const root=new TransformNode(`location-${location.id}`,scene);
  buildSky(scene).parent=root;

  // An ordinary dry day, sky fill a little stronger than the sun, so shaded walls stay readable (weather.ts has the same
  // values for the day and changes them with the conditions). The two together just over 1 on level ground: the
  // material clamps the light at 1 before the texture.
  const hemi=new HemisphericLight('sky-light',new Vector3(0,1,0),scene);
  hemi.intensity=.62;
  hemi.diffuse=new Color3(.93,.965,1);
  hemi.groundColor=new Color3(.84,.81,.76);
  // Afternoon sun from the south-west (shining north-east: x east, z south), low enough for shadows to model buildings
  // and cars and to reach across the road.
  const sun=new DirectionalLight('sun',SUN_DIRECTION.clone(),scene);
  sun.intensity=.58;
  sun.diffuse=new Color3(1,.96,.88);

  const tarmac=material(scene,'tarmac',new Color3(.24,.25,.27));
  const pavement=material(scene,'pavement',new Color3(.58,.57,.55));
  const kerb=material(scene,'kerb',new Color3(.7,.7,.68));
  // The ground between roads and buildings: grass verges, or paving in a town centre.
  const grass=material(scene,'grass',location.ground==='paved'?new Color3(.6,.59,.56):new Color3(.33,.47,.27));
  // (Pushed back in depth: far off, the areas and roads lying on it still show over it.)
  grass.zOffset=GROUND_BEHIND;grass.zOffsetUnits=GROUND_BEHIND*2;
  // Textured surfaces (surfaces.ts): the texture carries the colour.
  texture(tarmac,'asphalt');
  texture(pavement,'paving');
  texture(kerb,'kerb');
  texture(grass,location.ground==='paved'?'paving':'grass');
  const surfaceOf=new Map<StandardMaterial,SurfaceKind>([[tarmac,'asphalt'],[pavement,'paving'],[kerb,'kerb'],[grass,location.ground==='paved'?'paving':'grass']]);
  const white=material(scene,'road-white',new Color3(.95,.95,.93));
  white.emissiveColor=new Color3(.25,.25,.25);
  paintOnRoad(white);

  // Subdivided: one huge two-triangle plane loses depth precision where it is clipped near the camera, and the grass
  // 2 cm below then shows through the road (seen in software rendering from some viewpoints).
  // As far as the haze in every direction from any road (a test route's area can be several kilometres across: a plane
  // 2 km square round the middle ended in sky a hundred metres from some of its roads). Squares about 50 m across.
  const xs=location.roads.flatMap(r=>r.centreline.map(p=>p.x)),zs=location.roads.flatMap(r=>r.centreline.map(p=>p.z));
  const [gx0,gx1,gz0,gz1]=xs.length?[Math.min(...xs)-GROUND_MARGIN,Math.max(...xs)+GROUND_MARGIN,Math.min(...zs)-GROUND_MARGIN,Math.max(...zs)+GROUND_MARGIN]:[-1000,1000,-1000,1000];
  const groundY=location.ground==='paved'?-.06:-.02;
  // (By the sea, cut away where the water is: sea.ts.)
  const ground=sea?seaGround(scene,sea,groundY,grass,surfaceOf.get(grass)==='paving'?'paving':'grass'):CreateGround('verge',{width:gx1-gx0,height:gz1-gz0,subdivisionsX:Math.ceil((gx1-gx0)/50),subdivisionsY:Math.ceil((gz1-gz0)/50)},scene);
  // A paved town ground sits a little lower, so the areas drawn on it (gardens, car parks, paths) stay clearly above it.
  if(!sea){
    ground.position.set((gx0+gx1)/2,groundY,(gz0+gz1)/2);
    ground.material=grass;
    mapWorldUVs(ground,surfaceOf.get(grass)!);
  }
  ground.parent=root;
  if(sea)buildSea(scene,sea,root,groundY);
  if(terrain){
    // On real ground: a grid over the terrain (one square per terrain cell) that is laid on it with everything else,
    // a little lower again so it never shows through the road between the road's edges; the flat plane beyond, below it.
    const e=terrain.extent;
    // Large areas (a whole test centre's streets): one square per two cells, a little lower again (gentle London slopes).
    const step=e.cols*e.rows>40_000?2:1;
    const near=CreateGround('verge-terrain',{width:e.width,height:e.depth,subdivisionsX:Math.ceil((e.cols-1)/step),subdivisionsY:Math.ceil((e.rows-1)/step)},scene);
    near.position.set(e.x0+e.width/2,ground.position.y-(step>1?.14:.08),e.z0+e.depth/2);
    near.material=grass;
    near.parent=root;
    near.computeWorldMatrix(true);
    mapWorldUVs(near,surfaceOf.get(grass)!);
    ground.position.y=terrain.lowest-1;
    ground.name='verge-beyond';
  }

  // Static meshes are merged per material at the end to keep draw calls low on phones.
  const byMaterial=new Map<StandardMaterial,Mesh[]>();
  const add=(mat:StandardMaterial,...meshes:Mesh[])=>{
    for(const m of meshes)m.material=mat;
    byMaterial.set(mat,[...(byMaterial.get(mat)??[]),...meshes]);
  };
  // All the paint on the roads (roadPaint.ts), a flat piece for each stroke.
  const roadPaint=yield* paintSteps(location);
  yield;
  const strokes=(m:Marking,mat:StandardMaterial,paint:Strokes,inCell:((x:number,z:number)=>boolean)|null=null)=>m.strokes.forEach((s,i)=>{
    if(Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)<.05||inCell&&!inCell((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2))return;
    paint.add(`${m.id}-${i}`,s,m.y,mat);
  });
  // Each road's carriageway, pavements, kerbs and lines (into `add`); in a large area, only what is in one cell.
  // (On real ground, in pieces short enough to follow it.)
  const roadGround=new RoadGround(location),materialOf:Record<GroundPart,StandardMaterial>={tarmac,pavement,kerb,grass},longest=terrain?ON_TERRAIN:undefined;
  const drawRoad=(road:Road,ground:GroundMeshes,paint:Strokes,inCell:((x:number,z:number)=>boolean)|null=null)=>{
    ground.add(roadGround.of(road,inCell,longest));
    strokes(roadPaint.laneLines(road),white,paint,inCell);
  };
  let roads:CellStream|null=null;
  if(!stream){
    const laid=new GroundMeshes(),paint=new Strokes(scene,root);
    for(const road of location.roads){drawRoad(road,laid,paint);yield}
    paint.into(add);
    for(const [part,mesh] of laid.meshes(scene,'roads',root))add(materialOf[part],mesh);
  }
  else{
    // A large area: the roads in 200 m cells, each cell's merged per material, built only near the car.
    const box=(road:Road)=>{
      const m=roadHalfWidth(road)+Math.max(road.pavementWidth,...(road.pavementProfile??[]).flatMap(p=>[p.left,p.right]))+1;
      const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z);
      return {road,i0:Math.floor((Math.min(...xs)-m)/ROAD_CELL),i1:Math.floor((Math.max(...xs)+m)/ROAD_CELL),j0:Math.floor((Math.min(...zs)-m)/ROAD_CELL),j1:Math.floor((Math.max(...zs)+m)/ROAD_CELL)};
    };
    const boxes=location.roads.map(box),keys=new Set<string>();
    for(const b of boxes)for(let i=b.i0;i<=b.i1;i++)for(let j=b.j0;j<=b.j1;j++)keys.add(`${i},${j}`);
    roads=new CellStream(ROAD_CELL,keys,function*(key){
      // (A step for each road in the cell, and one for each material's merged mesh.)
      const [i,j]=key.split(',').map(Number) as [number,number];
      const inCell=(x:number,z:number)=>Math.floor(x/ROAD_CELL)===i&&Math.floor(z/ROAD_CELL)===j;
      const cell=new Map<StandardMaterial,Mesh[]>(),laid=new GroundMeshes(),paint=new Strokes(scene,root);
      const into=(mat:StandardMaterial,...meshes:Mesh[])=>{for(const m of meshes)m.material=mat;cell.set(mat,[...(cell.get(mat)??[]),...meshes])};
      for(const b of boxes)if(i>=b.i0&&i<=b.i1&&j>=b.j0&&j<=b.j1){drawRoad(b.road,laid,paint,inCell);yield}
      paint.into(into);
      for(const [part,mesh] of laid.meshes(scene,`roads-${key}`,root))into(materialOf[part],mesh);
      const out:Mesh[]=[];
      for(const [mat,meshes] of cell){
        const merged=meshes.length>1?Mesh.MergeMeshes(meshes,true,true):meshes[0]??null;
        if(merged){
          merged.name=`road-${mat.name}-${key}`;merged.material=mat;merged.parent=root;merged.isPickable=false;
          const kind=surfaceOf.get(mat);if(kind)mapWorldUVs(merged,kind);
          merged.freezeWorldMatrix();
          out.push(merged);
        }
        yield;
      }
      return out;
    },stream);
  }

  // A car park's bay lines (with the road paint) and the signs painted in blue badge bays.
  {const cp=carParkMarkings(scene,location);for(const m of [...cp.lines,...cp.signs])m.parent=root;add(white,...cp.lines)}

  // Mini-roundabouts: junction surface and the pavement round it, painted disc.
  const laidOnce=new GroundMeshes();
  for(const j of location.junctions){
    laidOnce.add(roadGround.round(j));
    const surface=CreateDisc(`${j.id}-surface`,{radius:j.radius,tessellation:48},scene);
    surface.rotation.x=Math.PI/2;
    surface.position.set(j.position.x,.001,j.position.z);
    surface.parent=root;
    add(tarmac,surface);
    const disc=CreateDisc(`${j.id}-disc`,{radius:j.discDiameter/2,tessellation:32},scene);
    disc.rotation.x=Math.PI/2;
    disc.position.set(j.position.x,.012,j.position.z);
    disc.parent=root;
    add(white,disc);
  }

  // Roundabouts bigger than a mini (roundaboutLayout.ts): the central island, a kerb round grass raised a kerb's height
  // above the road, and a white bollard at the nose of each splitter island (its keep-left sign is in the sign plan).
  const roundabouts=layoutRoundabouts(location);
  for(const i of roundabouts.islands)laidOnce.add(roadGround.island(i,ISLAND_KERB));
  for(const [part,mesh] of laidOnce.meshes(scene,'roundabouts',root))add(materialOf[part],mesh);
  for(const b of standingBollards(location,roundabouts)){
    const bollard=CreateCylinder(b.id,{diameter:.4,height:.75,tessellation:12},scene);
    bollard.position.set(b.at.x,b.y+.375,b.at.z);
    bollard.parent=root;
    add(white,bollard);
  }

  // Zebra crossings: Belisha beacons on each pavement.
  const black=material(scene,'beacon-black',new Color3(.05,.05,.05));
  const amber=material(scene,'beacon-amber',new Color3(1,.6,.1));
  amber.emissiveColor=new Color3(.9,.5,.05);
  for(const crossing of location.crossings){
    if(crossing.kind!=='zebra')continue;
    const road=location.roads.find(r=>r.id===crossing.roadId)!;
    const half=roadHalfWidth(road);
    const at=pointAtAlong(road,crossing.along);
    const heading=Math.atan2(at.direction.x,-at.direction.z);
    const rx=-at.direction.z,rz=at.direction.x; // right of travel
    const place=(mesh:Mesh,lateral:number,alongOffset:number,h:number)=>{
      mesh.position.set(at.x+rx*lateral+at.direction.x*alongOffset,h,at.z+rz*lateral+at.direction.z*alongOffset);
      mesh.rotation.y=rotationYFromHeading(heading);
      mesh.parent=root;
    };
    for(const side of [-1,1]){
      const poleLateral=side*(half+.5);
      const pole=CreateCylinder(`${crossing.id}-beacon-pole-${side}`,{height:2.6,diameter:.1},scene);
      pole.material=black;
      place(pole,poleLateral,-crossing.width/2-.3,road.surfaceHeight+road.kerbHeight+1.3);
      const globe=CreateSphere(`${crossing.id}-beacon-${side}`,{diameter:.32,segments:8},scene);
      globe.material=amber;
      place(globe,poleLateral,-crossing.width/2-.3,road.surfaceHeight+road.kerbHeight+2.7);
    }
  }

  // ---- The paint but the lines along the roads: crossings, junctions, roundabouts, outside schools (yellow) ----
  const yellow=material(scene,'road-yellow',new Color3(.95,.78,.12));
  paintOnRoad(yellow);
  const legends=new Map<string,StandardMaterial>();
  /** Words painted on the road (STOP, SCHOOL KEEP CLEAR), tall and narrow as UK road legends are, read on approach. */
  const legend=(text:string,colour:string,p:{x:number;z:number},heading:number,y:number,w:number,h:number)=>{
    let mat=legends.get(text);
    if(!mat){
      mat=new StandardMaterial(`legend-${text}`,scene);
      const tex=new DynamicTexture(`legend-${text}`,{width:256,height:512},scene,true);
      const ctx=tex.getContext() as unknown as CanvasRenderingContext2D;
      ctx.clearRect(0,0,256,512);
      ctx.fillStyle=colour;ctx.textAlign='center';ctx.textBaseline='middle';
      const lines=text.split(' ');
      lines.forEach((line,i)=>{ctx.save();ctx.translate(128,512*(i+.5)/lines.length);ctx.scale(1,2.2);ctx.font='700 64px Arial,sans-serif';
        let size=64;while(size>16&&ctx.measureText(line).width>240){size-=4;ctx.font=`700 ${size}px Arial,sans-serif`}
        ctx.fillText(line,0,0);ctx.restore()});
      tex.update(true);tex.hasAlpha=true;
      mat.diffuseTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.specularColor=new Color3(0,0,0);mat.emissiveColor=new Color3(.25,.25,.25);
      paintOnRoad(mat);
      mat.freeze();
      legends.set(text,mat);
    }
    const g=roadWords(`legend-${text}-${p.x.toFixed(1)}`,{width:w,height:h},p,heading,y,scene);
    g.parent=root;g.material=mat;
  };
  const paint=new Strokes(scene,root);
  yield;
  for(const m of roadPaint.markings){
    // (The lines at lights are drawn with the lights, but for a crossing's own; the bays' with the car park.)
    if(m.kind==='bay'||m.kind==='lights'&&!m.id.endsWith('-lines'))continue;
    strokes(m,m.kind==='school'?yellow:m.kind==='crossing'?kerb:white,paint);
    if(m.words)legend(m.words.text,m.words.text==='STOP'?'#f4f4f0':'#f2c21e',m.words.at,m.words.heading,m.y,m.words.width,m.words.height);
  }

  paint.into(add);
  yield;

  // Bridges over the road.
  const bridges=bridgeMeshes(scene,location);
  if(bridges.length){
    const of={road:tarmac,grass,concrete:material(scene,'bridge-concrete',Color3.FromHexString('#b9b7b0')),rail:material(scene,'bridge-rail',new Color3(.62,.65,.67),.2)};
    for(const {part,mesh} of bridges){mesh.parent=root;add(of[part],mesh)}
  }

  const occluders:Mesh[]=[];
  const blockColours:Record<string,Color3>={
    building:new Color3(.66,.45,.36),
    wall:new Color3(.55,.5,.45),
    hedge:new Color3(.2,.36,.18),
    'parked-vehicle':new Color3(.85,.86,.88)
  };
  const blockMaterials=new Map<string,StandardMaterial>();
  for(const block of location.blocks){
    // (The edge of the area, and roads closed off at their ends: drawn as hedges with the streets, roadEnds.ts.)
    if(block.id.startsWith('edge-barrier-'))continue;
    if(quality.decorativeDetail==='reduced'&&!block.occludes)continue;
    // Parked vehicles with a model and shaped blocks (memorials) are drawn with the scenery.
    if(block.vehicleModel||block.shape!=='box')continue;
    const key=block.colour??block.kind;
    let mat=blockMaterials.get(key);
    if(!mat){
      mat=material(scene,`block-${key}`,block.colour?Color3.FromHexString(block.colour):blockColours[block.kind]!);
      blockMaterials.set(key,mat);
    }
    const box=CreateBox(block.id,{width:block.size.width,depth:block.size.depth,height:block.size.height},scene);
    box.position.set(block.position.x,block.size.height/2,block.position.z);
    box.rotation.y=rotationYFromHeading(degToRad(block.headingDeg));
    box.material=mat;
    box.parent=root;
    if(block.occludes)occluders.push(box);
  }

  // Buildings, map trees, areas and street furniture are drawn with the scenery (townscape.ts, streetscapeMesh.ts).

  // One draw call per material for everything static.
  for(const [mat,meshes] of byMaterial){
    yield;
    const kind=surfaceOf.get(mat);
    if(meshes.length<2){if(kind)for(const m of meshes)mapWorldUVs(m,kind);continue}
    const merged=Mesh.MergeMeshes(meshes,true,true);
    if(merged){merged.name=`merged-${mat.name}`;merged.material=mat;merged.parent=root;if(kind)mapWorldUVs(merged,kind);merged.freezeWorldMatrix()}
  }

  return {
    root,
    occluders,
    sun,
    roads,
    dispose(){
      roads?.dispose();
      root.dispose(false,true);
      // (Those nothing here is drawn with too.)
      for(const m of [black,amber,yellow])m.dispose();
      hemi.dispose();
      sun.dispose();
    }
  };
}
