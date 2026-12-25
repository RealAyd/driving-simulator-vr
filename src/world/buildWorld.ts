import {GROUND_BEHIND} from './groundAreas';
import {
  Color3,CreateBox,CreateCylinder,CreateDisc,CreateGround,CreateRibbon,CreateSphere,DynamicTexture,Mesh,DirectionalLight,HemisphericLight,StandardMaterial,TransformNode,Vector3,
  VertexData,Scene
} from '../engine/babylon';
import {degToRad,type Location,type Road,type Vec2} from '../contracts';
import {rotationYFromHeading} from '../engine/babylonAdapter';
import type {QualityProfile} from '../engine/quality';
import {onOtherCarriageway,pointAtAlong,roadHalfWidth,sampleRoad} from './roadGeometry';
import {RoadGround,type GroundPart,type GroundPieces} from './roadGround';
import {SKIES,beforeTone,buildSky,configureTone,mapWorldUVs,texture,type SurfaceKind} from './surfaces';
import {junctionMouths,mouthLane,mouthLanes,mouthLine,mouthLineBack,mouthPoint,schoolFrontages} from './junctionControls';
import {layoutRoundabouts,splitterOutline} from './roundaboutLayout';
import {bridgeMeshes} from './bridgeMesh';
import type {Terrain} from './terrain';
import {CellStream,type StreamRange} from './cellStream';
import {carParkMarkings} from './carParkMesh';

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

/** A zebra's zigzags end this far before a give way or stop line (metres). */
const ZIGZAG_CLEAR=1;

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

/** Dashed or solid line markings laid along a centreline offset (not yet parented). */
function markings(scene:Scene,road:Road,offset:number,dash:number,gap:number,width:number,y:number):Mesh[]{
  const out:Mesh[]=[];
  const end=road.centreline.at(-1)!;
  const total=sampleRoad(road,end.x,end.z).along;
  // Solid lines are laid in short pieces so they follow curves.
  const piece=gap>0?dash:1,step=gap>0?dash+gap:1;
  for(let s=offset===0?road.markings.centreFrom:0;s<total;s+=step){
    const l=Math.min(piece,total-s);
    const p=pointAtAlong(road,s+l/2);
    const line=CreateGround(`marking-${road.id}-${offset}-${s.toFixed(1)}`,{width,height:l+(gap>0?0:.05)},scene);
    line.position.set(p.x+(-p.direction.z)*offset,y,p.z+p.direction.x*offset);
    line.rotation.y=rotationYFromHeading(Math.atan2(p.direction.x,-p.direction.z));
    out.push(line);
  }
  return out;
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
      data.applyToMesh(mesh);mesh.parent=parent;
      return [part,mesh];
    });
  }
}

/** With `stream` (a large area), the roads are built only near the car, in cells (BuiltWorld.roads). */
export function buildWorld(scene:Scene,location:Location,quality:QualityProfile,terrain:Terrain|null=null,stream:StreamRange|null=null):BuiltWorld{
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
  hemi.intensity=.66;
  hemi.diffuse=new Color3(.93,.965,1);
  hemi.groundColor=new Color3(.74,.72,.68);
  // Afternoon sun from the south-west (shining north-east: x east, z south), low enough for shadows to model buildings
  // and cars and to reach across the road.
  const sun=new DirectionalLight('sun',SUN_DIRECTION.clone(),scene);
  sun.intensity=.56;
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
  const ground=CreateGround('verge',{width:gx1-gx0,height:gz1-gz0,subdivisionsX:Math.ceil((gx1-gx0)/50),subdivisionsY:Math.ceil((gz1-gz0)/50)},scene);
  ground.position.x=(gx0+gx1)/2;ground.position.z=(gz0+gz1)/2;
  // A paved town ground sits a little lower, so the areas drawn on it (gardens, car parks, paths) stay clearly above it.
  ground.position.y=location.ground==='paved'?-.06:-.02;
  ground.material=grass;
  ground.parent=root;
  mapWorldUVs(ground,surfaceOf.get(grass)!);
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
  const inJunction=(x:number,z:number,extra=0)=>location.junctions.some(j=>Math.hypot(x-j.position.x,z-j.position.z)<=j.radius+extra);

  // Each road's carriageway, pavements, kerbs and lines (into `add`); in a large area, only what is in one cell.
  // (On real ground, in pieces short enough to follow it.)
  const roadGround=new RoadGround(location),materialOf:Record<GroundPart,StandardMaterial>={tarmac,pavement,kerb,grass},longest=terrain?ON_TERRAIN:undefined;
  const drawRoad=(road:Road,ground:GroundMeshes,add:(mat:StandardMaterial,...meshes:Mesh[])=>void,inCell:((x:number,z:number)=>boolean)|null=null)=>{
    const half=roadHalfWidth(road);
    const y=road.surfaceHeight;
    ground.add(roadGround.of(road,inCell,longest));
    const lineY=y+.006;
    // The centre zig-zags of a zebra crossing replace the centre line there.
    const zigzagged=(x:number,z:number)=>location.crossings.some(c=>{
      if(c.roadId!==road.id||c.zigzagMarks===0)return false;
      return Math.abs(sampleRoad(road,x,z).along-c.along)<c.width/2+c.giveWayOffset+.3+c.zigzagMarks*2+.5;
    });
    const lines=(offset:number,dash:number,gap:number,width:number)=>{
      for(const line of markings(scene,road,offset,dash,gap,width,lineY))
        if(inJunction(line.position.x,line.position.z,.5)||onOtherCarriageway(location,line.position.x,line.position.z,road.id)
          ||(offset===0&&zigzagged(line.position.x,line.position.z))||(inCell&&!inCell(line.position.x,line.position.z)))line.dispose();
        else{line.parent=root;add(white,line)}
    };
    // A one-way road of two lanes or more (a roundabout's ring, a slip road): lane lines between its lanes (diagram
    // 1005: short dashes, long gaps); no centre line.
    if(road.oneway&&road.lanes.count>=2)for(let k=1;k<road.lanes.count;k++)lines(-half+k*road.lanes.width,2,4,.1);
    else if(road.markings.centre==='dashed')lines(0,3,6,.1);   // UK centre/lane line: short dash, long gap
    else if(road.markings.centre==='hazard')lines(0,6,3,.15);  // hazard warning line
    else if(road.markings.centre==='solid')lines(0,0,0,.1);
    if(road.markings.edges)for(const side of [-1,1])lines(side*(half-.2),0,0,.1);
  };
  let roads:CellStream|null=null;
  if(!stream){
    const laid=new GroundMeshes();
    for(const road of location.roads)drawRoad(road,laid,add);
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
      const cell=new Map<StandardMaterial,Mesh[]>(),laid=new GroundMeshes();
      const into=(mat:StandardMaterial,...meshes:Mesh[])=>{for(const m of meshes)m.material=mat;cell.set(mat,[...(cell.get(mat)??[]),...meshes])};
      for(const b of boxes)if(i>=b.i0&&i<=b.i1&&j>=b.j0&&j<=b.j1){drawRoad(b.road,laid,into,inCell);yield}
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

  // Mini-roundabouts: junction surface, painted disc, give-way lines on each entry.
  for(const j of location.junctions){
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
    for(const roadId of j.entries){
      const road=location.roads.find(r=>r.id===roadId)!;
      const half=roadHalfWidth(road);
      const end=road.centreline.at(-1)!;
      const stop=pointAtAlong(road,sampleRoad(road,end.x,end.z).along-j.radius);
      const heading=Math.atan2(stop.direction.x,-stop.direction.z);
      const rx=-stop.direction.z,rz=stop.direction.x;
      // Two-way roads: only the half carrying traffic into the junction (left of travel).
      const to=road.oneway?half:0;
      for(const row of [-.15,-.55])for(let lateral=-half+.1;lateral<to-.3;lateral+=.9){
        const dash=CreateGround(`${j.id}-${roadId}-giveway-${row}-${lateral.toFixed(1)}`,{width:.6,height:.2},scene);
        dash.position.set(stop.x+rx*(lateral+.3)+stop.direction.x*row,.012,stop.z+rz*(lateral+.3)+stop.direction.z*row);
        dash.rotation.y=rotationYFromHeading(heading);
        dash.parent=root;
        add(white,dash);
      }
    }
  }

  // Roundabouts bigger than a mini (roundaboutLayout.ts): the central island, a kerb round grass raised a kerb's height
  // above the road; splitters painted between the way in and the way out (white edges, diagonal hatching), with a
  // white bollard at the nose of each splitter island (its keep-left sign is in the sign plan).
  const roundabouts=layoutRoundabouts(location);
  for(const island of roundabouts.islands){
    const o=island.outline,c=island.centre,y=island.y,top=y+.12;
    const positions:number[]=[c.x,top,c.z],indices:number[]=[];
    for(const p of o)positions.push(p.x,top,p.z);
    for(let k=0;k<o.length;k++)indices.push(0,1+(k+1)%o.length,1+k);
    const disc=new Mesh(`${island.id}-grass`,scene);
    const data=new VertexData();data.positions=positions;data.indices=indices;
    const normals:number[]=[];VertexData.ComputeNormals(positions,indices,normals);
    // (Facing up whichever way round the outline runs.)
    if(normals[1]!<0)for(let k=0;k<indices.length;k+=3){const t=indices[k+1]!;indices[k+1]=indices[k+2]!;indices[k+2]=t}
    data.normals=[];VertexData.ComputeNormals(positions,indices,data.normals);
    data.applyToMesh(disc);
    disc.parent=root;
    mapWorldUVs(disc,surfaceOf.get(grass)!);
    add(grass,disc);
    const loop=[...o,o[0]!];
    const wall=CreateRibbon(`${island.id}-kerb`,{pathArray:[loop.map(p=>new Vector3(p.x,y,p.z)),loop.map(p=>new Vector3(p.x,top,p.z))],sideOrientation:2},scene);
    wall.parent=root;
    add(kerb,wall);
  }
  const paintLine=(name:string,a:{x:number;z:number},b:{x:number;z:number},width:number,y:number)=>{
    const l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l<.05)return;
    const line=CreateGround(name,{width,height:l},scene);
    line.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);
    line.rotation.y=rotationYFromHeading(Math.atan2(b.x-a.x,-(b.z-a.z)));
    line.parent=root;
    add(white,line);
  };
  for(const sp of roundabouts.splitters){
    const y=sp.y+.007,edge=splitterOutline(sp),n=edge.length/2;
    for(let k=0;k<edge.length-1;k++)paintLine(`${sp.id}-edge-${k}`,edge[k]!,edge[k+1]!,.1,y);
    paintLine(`${sp.id}-nose`,edge.at(-1)!,edge[0]!,.1,y);
    // Hatching: diagonal stripes from one edge to the other, a little nearer the tail on the far side.
    for(let k=1;k<n-1;k++)paintLine(`${sp.id}-hatch-${k}`,edge[k]!,edge[2*n-1-Math.min(n-1,k+1)]!,.15,y);
  }
  for(const b of roundabouts.bollards){
    const bollard=CreateCylinder(b.id,{diameter:.4,height:.75,tessellation:12},scene);
    bollard.position.set(b.at.x,b.y+.375,b.at.z);
    bollard.parent=root;
    add(white,bollard);
  }

  // Zebra crossings: stripes parallel to traffic, broken give-way lines on
  // both approaches and Belisha beacons on each pavement.
  const black=material(scene,'beacon-black',new Color3(.05,.05,.05));
  const amber=material(scene,'beacon-amber',new Color3(1,.6,.1));
  amber.emissiveColor=new Color3(.9,.5,.05);
  const mouths=junctionMouths(location);
  for(const crossing of location.crossings){
    const road=location.roads.find(r=>r.id===crossing.roadId)!;
    const half=roadHalfWidth(road);
    const at=pointAtAlong(road,crossing.along);
    const heading=Math.atan2(at.direction.x,-at.direction.z);
    const rx=-at.direction.z,rz=at.direction.x; // right of travel
    const y=road.surfaceHeight+.008;
    const place=(mesh:Mesh,lateral:number,alongOffset:number,h:number)=>{
      mesh.position.set(at.x+rx*lateral+at.direction.x*alongOffset,h,at.z+rz*lateral+at.direction.z*alongOffset);
      mesh.rotation.y=rotationYFromHeading(heading);
      mesh.parent=root;
    };
    if(crossing.kind==='signal'){
      // Studs along both edges and a stop line on each approach; the lights are not simulated yet.
      for(const edge of [-1,1])for(let lateral=-half+.3;lateral<half;lateral+=.8){
        const stud=CreateGround(`${crossing.id}-stud-${edge}-${lateral.toFixed(1)}`,{width:.12,height:.12},scene);
        place(stud,lateral,edge*crossing.width/2,y);
        add(kerb,stud);
      }
      for(const side of [-1,1]){
        // Traffic towards the crossing from this side drives on its left: side −1 (behind) uses the left half.
        const from=side<0?-half:0,to=side<0?0:half;
        const line=CreateGround(`${crossing.id}-stop-${side}`,{width:to-from-.2,height:.3},scene);
        place(line,(from+to)/2,side*(crossing.width/2+crossing.giveWayOffset),y);
        add(white,line);
      }
      continue;
    }
    for(let lateral=-half+.3;lateral<half;lateral+=1.2){
      const stripe=CreateGround(`${crossing.id}-stripe-${lateral.toFixed(1)}`,{width:.6,height:crossing.width},scene);
      stripe.material=white;
      place(stripe,lateral+.3,0,y);
    }
    for(const side of [-1,1]){
      const offset=side*(crossing.width/2+crossing.giveWayOffset);
      for(let lateral=-half+.25;lateral<half-.2;lateral+=.9){
        const dash=CreateGround(`${crossing.id}-giveway-${side}-${lateral.toFixed(1)}`,{width:.6,height:.2},scene);
        dash.material=white;
        place(dash,lateral+.3,offset,y);
      }
      // Zig-zags: from just beyond the give-way line, along both kerbs and the centre line.
      for(let m=0;m<crossing.zigzagMarks;m++)for(const line of [-half+.25,0,half-.25]){
        const a0=side*(crossing.width/2+crossing.giveWayOffset+.3+m*2),a1=a0+side*2;
        const l0=line+(m%2?.25:-.25)*(line===0?.6:1),l1=line+(m%2?-.25:.25)*(line===0?.6:1);
        // (Along the road, round its bends.)
        const point=(along:number,lateral:number)=>{const p=pointAtAlong(road,crossing.along+along);return {x:p.x-p.direction.z*lateral,z:p.z+p.direction.x*lateral}};
        const p=point(a0,l0),q=point(a1,l1),mx=(p.x+q.x)/2,mz=(p.z+q.z)/2;
        // Interrupted where a side road meets the kerb, and ended before the line where this road gives way.
        if(onOtherCarriageway(location,mx,mz,road.id,.3)||mouths.some(o=>o.road===road&&Math.max(a0*o.dir,a1*o.dir)>(o.lineAlong-crossing.along)*o.dir-Math.max(0,...o.edge??[])-ZIGZAG_CLEAR))continue;
        const mark=CreateGround(`${crossing.id}-zigzag-${side}-${m}-${line.toFixed(1)}`,{width:.1,height:Math.hypot(q.x-p.x,q.z-p.z)},scene);
        mark.position.set(mx,y,mz);
        mark.rotation.y=rotationYFromHeading(Math.atan2(q.x-p.x,-(q.z-p.z)));
        mark.parent=root;
        add(white,mark);
      }
      const poleLateral=side*(half+.5);
      const pole=CreateCylinder(`${crossing.id}-beacon-pole-${side}`,{height:2.6,diameter:.1},scene);
      pole.material=black;
      place(pole,poleLateral,-crossing.width/2-.3,road.surfaceHeight+road.kerbHeight+1.3);
      const globe=CreateSphere(`${crossing.id}-beacon-${side}`,{diameter:.32,segments:8},scene);
      globe.material=amber;
      place(globe,poleLateral,-crossing.width/2-.3,road.surfaceHeight+road.kerbHeight+2.7);
    }
  }

  // ---- Junction mouths: give way lines (and the triangle before them), or a STOP line and STOP on the road;
  // outside schools, yellow zig-zags and SCHOOL KEEP CLEAR (junctionControls.ts) ----
  const yellow=material(scene,'road-yellow',new Color3(.95,.78,.12));
  paintOnRoad(yellow);
  const paint=(name:string,w:number,h:number,p:{x:number;z:number},heading:number,y:number,mat:StandardMaterial)=>{
    const g=CreateGround(name,{width:w,height:h},scene);
    g.position.set(p.x,y,p.z);g.rotation.y=rotationYFromHeading(heading);g.parent=root;add(mat,g);
  };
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
    const g=CreateGround(`legend-${text}-${p.x.toFixed(1)}`,{width:w,height:h},scene);
    g.position.set(p.x,y,p.z);g.rotation.y=rotationYFromHeading(heading);g.parent=root;g.material=mat;
  };
  for(const m of mouths){
    if(m.edge?.length===0)continue;
    const [from,to]=mouthLane(m),y=m.road.surfaceHeight+.013;
    const c0=mouthPoint(m,0,0),heading=Math.atan2(c0.dir.x,-c0.dir.z);
    /** A painted line (a little long, so that the pieces of a bent one meet). */
    const stroke=(name:string,a:Vec2,b:Vec2,width:number)=>paint(name,width,Math.hypot(b.x-a.x,b.z-a.z),{x:(a.x+b.x)/2,z:(a.z+b.z)/2},Math.atan2(b.x-a.x,-(b.z-a.z)),y,white);
    if(m.kind==='stop'){
      mouthLine(m,.15,1,0).forEach(([a,b],i)=>stroke(`${m.id}-stop-line-${i}`,a,b,.3));
      const middle=(from+to)/2;
      legend('STOP','#f4f4f0',mouthPoint(m,4.5+mouthLineBack(m,middle),middle),heading,y+.001,Math.min(2.2,to-from-.4),2.8);
      continue;
    }
    // Two rows of broken lines across the lane, along the edge of the road it gives way to, then in each lane the
    // triangle a few metres back, its point towards the driver approaching (diagrams 1003 and 1023).
    for(const row of [.1,.55])mouthLine(m,row,.6,.3).forEach(([a,b],i)=>stroke(`${m.id}-gw-${row}-${i}`,a,b,.2));
    if(m.short)continue;
    const end=m.road.centreline.at(-1)!,long=sampleRoad(m.road,end.x,end.z).along;
    for(const lane of mouthLanes(m)){
      const back=mouthLineBack(m,lane),tip=m.lineAlong-m.dir*(9.75+back);
      // (No room for it before the road's other end.)
      if(tip<-2||tip>long+2)continue;
      const apex=mouthPoint(m,9.75+back,lane),left=mouthPoint(m,6+back,lane-.7),right=mouthPoint(m,6+back,lane+.7);
      ([[apex,left],[apex,right],[left,right]] as const).forEach(([a,b],i)=>stroke(`${m.id}-tri-${lane.toFixed(1)}-${i}`,a,b,.12));
    }
  }
  for(const f of schoolFrontages(location)){
    const half=roadHalfWidth(f.road),y=f.road.surfaceHeight+.012,off=f.side*(half-.35);
    const at=(along:number,lat:number)=>{const p=pointAtAlong(f.road,along);return {x:p.x-p.direction.z*lat,z:p.z+p.direction.x*lat,h:Math.atan2(p.direction.x,-p.direction.z)}};
    // Zig-zags: 1 m legs, 0.4 m across, along the kerb.
    for(let s=f.along-f.length/2,k=0;s<f.along+f.length/2;s+=1,k++){
      const a=at(s,off+(k%2?.2:-.2)*f.side),b=at(s+1,off+(k%2?-.2:.2)*f.side);
      paint(`${f.id}-zz-${k}`,.1,Math.hypot(b.x-a.x,b.z-a.z),{x:(a.x+b.x)/2,z:(a.z+b.z)/2},Math.atan2(b.x-a.x,-(b.z-a.z)),y,yellow);
    }
    const mid=at(f.along,off-f.side*1.1);
    legend('SCHOOL KEEP CLEAR','#f2c21e',mid,mid.h+(f.side>0?Math.PI:0),y+.001,1.6,6);
  }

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
  for(const mapped of location.blocks){
    // The edge of the area across a road (baked as a red barrier): drawn as a hedge, the road running out into the
    // country, not a road closure (the owner's report: it read as a closed road with traffic queueing into it).
    const block=mapped.id.startsWith('edge-barrier-')&&!mapped.id.startsWith('edge-barrier-hedge')
      ?{...mapped,kind:'hedge' as const,colour:undefined,size:{...mapped.size,height:1.6}}:mapped;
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
      hemi.dispose();
      sun.dispose();
    }
  };
}
