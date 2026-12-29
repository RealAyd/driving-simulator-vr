import {packed} from '../world/packed';
import {Color3,CreateBox,Matrix,Mesh,Quaternion,StandardMaterial,TransformNode,Vector3,VertexData,type AbstractMesh,type Scene} from '../engine/babylon';
import {CellStream,type StreamRange} from '../world/cellStream';
import {isStaleImport,reportStaleBuild} from '../app/staleBuild';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import type {FloatArray,IndicesArray} from '@babylonjs/core/types';
import type {AssetContainer} from '@babylonjs/core/assetContainer';
import type {AnimationGroup} from '@babylonjs/core/Animations/animationGroup';
import type {BaseTexture} from '@babylonjs/core/Materials/Textures/baseTexture';

import {CAR_MODELS,PART_LOOK,parkedModelIds,parkedSize,partMaterialName,vehiclePart,type CarModelId,type CarModelSpec,type VehiclePart} from './carSpecs';
import {fetchArriving,whileArriving} from './arriving';
import {parkedShape,type Geometry} from './workShapes';
import {paintBus} from './busPaint';
import type {BusColours} from './busColours';
import type {ParkedVan} from '../world/parkedVans';
import {versioned} from './versioned';
import {ClothPlugin} from './cloth';
import {applyFinish,applyParkedFinish,reflectivity,type FinishKind,cloneSharing} from './vehicleFinish';
// The meshopt decoder for compressed models (EXT_meshopt_compression), shipped with the app: no outside fetch.
import meshoptDecoderUrl from 'meshoptimizer/meshopt_decoder.js?url';
export {CAR_MODEL,CAR_MODELS,type CarModelSpec} from './carSpecs';

/** The glTF PBR material properties we carry over (Babylon's PBRMaterial). */
interface GltfMaterial{
  name:string;
  albedoColor?:Color3;
  albedoTexture?:BaseTexture|null;
  emissiveColor?:Color3;
  emissiveTexture?:BaseTexture|null;
  alpha:number;
  backFaceCulling:boolean;
}

/**
 * Loads a GLB into an asset container, or resolves null (missing file, e.g. a
 * licensed asset that is not deployed). glTF's physically based materials are
 * swapped for StandardMaterial with the same colours and textures: cheaper on
 * phones and lit like the rest of the scene. A vehicle's parts (glass, tyres, rims, lamps: see vehiclePart) are drawn
 * in their shared clean look instead, and `livery` is the colour its baked-in red is drawn in.
 */
export async function loadModel(scene:Scene,url:string,vehicle?:{livery?:string},options:{
  /** Vertex colours stored as sRGB values (the owner's UK pack: tools/assets/uk-pack), not linear: left as they are. */
  srgbColours?:boolean;
  /** A person: their darkest clothes as dark as cloth is, not black (cloth.ts). */
  person?:boolean}={}):Promise<AssetContainer|null>{
  try{
    const [{LoadAssetContainerAsync}]=await Promise.all([
      import('@babylonjs/core/Loading/sceneLoader'),
      import('@babylonjs/loaders/glTF/2.0/glTFLoader'),
      // Our GLBs store quantised vertex data (see tools/assets).
      import('@babylonjs/loaders/glTF/2.0/Extensions/KHR_mesh_quantization'),
      // (The 20-vehicle pack's textures are WebP.)
      import('@babylonjs/loaders/glTF/2.0/Extensions/EXT_texture_webp'),
      // The larger models are meshopt-compressed (tools/assets/compress-models.mjs): a third to a quarter the download.
      import('@babylonjs/loaders/glTF/2.0/Extensions/EXT_meshopt_compression'),
      import('@babylonjs/core/Meshes/Compression/meshoptCompression').then(({MeshoptCompression})=>{MeshoptCompression.Configuration={decoder:{url:meshoptDecoderUrl}}})
    ]);
    return dressed(scene,await whileArriving(more=>LoadAssetContainerAsync(versioned(url),scene,{pluginExtension:'.glb',onProgress:e=>more(e.loaded>=e.total)})),vehicle,options);
  }catch(error){
    console.warn(`[Driving Practice] model not loaded: ${url}`,error);
    if(isStaleImport(error))reportStaleBuild();
    return null;
  }
}

/** A model as it came, in the materials it is drawn with here (loadModel). */
export function dressed(scene:Scene,container:AssetContainer,vehicle:{livery?:string}|undefined,options:{srgbColours?:boolean;person?:boolean}):AssetContainer{
  // Vertex colours (textures baked into them) are linear in glTF; StandardMaterial expects gamma space, as for the
  // material colours below. Converted once here, so moving and parked copies match (moving ones were too dark).
  const done=new Set<unknown>();
  for(const mesh of container.meshes){
    const geometry=(mesh as Mesh).geometry;
    if(!geometry||done.has(geometry))continue;
    done.add(geometry);
    const colours=mesh.getVerticesData(VertexBuffer.ColorKind);
    if(!colours)continue;
    if(!options.srgbColours)for(let i=0;i<colours.length;i++)if(i%4!==3)colours[i]=Math.pow(colours[i]!,1/2.2);
    if(vehicle?.livery)deepenLivery(colours,Color3.FromHexString(vehicle.livery));
    (mesh as Mesh).setVerticesData(VertexBuffer.ColorKind,colours,false,4);
    // (Four-part colours that are all opaque: drawn as solid, not blended and sorted after everything solid, where
    // they covered lamps drawn on the body and sorted wrongly against each other.)
    let opaque=true;
    for(let i=3;i<colours.length;i+=4)if(colours[i]!<.999){opaque=false;break}
    if(opaque)for(const m of container.meshes)if((m as Mesh).geometry===geometry)m.hasVertexAlpha=false;
    // (White all over, as nearly every person's are, they change nothing, and a person with them was drawn by another program than one
    // without: made and first drawn behind the loading screen, the same picture twice.)
    if(options.person&&colours.every(v=>v===1))geometry.removeVerticesData(VertexBuffer.ColorKind);
  }
  const converted=new Map<unknown,StandardMaterial>(),parts=new Map<VehiclePart,StandardMaterial>();
  for(const mesh of container.meshes){
    // (A copy of another mesh draws with that mesh's material.)
    if('sourceMesh' in mesh)continue;
    const pbr=mesh.material as unknown as GltfMaterial|null;
    if(!pbr)continue;
    const part=vehicle?vehiclePart(pbr.name,mesh.name):null;
    if(part){
      let m=parts.get(part);
      if(!m){m=partMaterial(scene,part);parts.set(part,m);container.materials.push(m)}
      mesh.material=m;
      continue;
    }
    let std=converted.get(pbr);
    if(!std){
      std=new StandardMaterial(pbr.name,scene);
      // glTF colours are linear; StandardMaterial expects gamma space.
      std.diffuseColor=(pbr.albedoColor??Color3.Gray()).toGammaSpace();
      if(pbr.albedoTexture)std.diffuseTexture=pbr.albedoTexture;
      if(pbr.emissiveColor)std.emissiveColor=pbr.emissiveColor.toGammaSpace();
      if(pbr.emissiveTexture)std.emissiveTexture=pbr.emissiveTexture;
      std.backFaceCulling=pbr.backFaceCulling;
      std.specularColor=new Color3(.12,.12,.12);
      // Glass is drawn tinted and solid: see-through glass showed the models' bare insides (a bus looked hollow)
      // and sorted badly against the body.
      if(pbr.alpha<1){
        std.diffuseColor=std.diffuseColor.scale(.28);
        std.specularColor=new Color3(.45,.47,.5);
        std.specularPower=48;
        if(vehicle)applyFinish(std,'glass');
      }
      // A bus's destination display: lit after dark (Weather), its own picture glowing.
      if(vehicle&&/destination/i.test(mesh.name)&&std.diffuseTexture){
        std.name='vehicle-destination';std.emissiveTexture=std.diffuseTexture;std.emissiveColor=Color3.Black();
      }
      if(options.person)new ClothPlugin(std);
      converted.set(pbr,std);
      container.materials.push(std);
    }
    mesh.material=std;
  }
  return container;
}

/** A vehicle part's shared look (PART_LOOK). */
function partMaterial(scene:Scene,part:VehiclePart):StandardMaterial{
  const look=PART_LOOK[part],m=new StandardMaterial(partMaterialName(part),scene);
  m.diffuseColor=new Color3(...look.colour);
  m.specularColor=new Color3(look.specular,look.specular,look.specular);m.specularPower=look.power;
  // Lamps keep a little of their colour in shadow (a lens catches light), unlit by day.
  if(part==='taillamp')m.emissiveColor=new Color3(.1,0,0);
  if(part==='headlamp')m.emissiveColor=new Color3(.12,.12,.12);
  const finish=PART_FINISH[part];
  if(finish)applyFinish(m,finish);
  return m;
}
/** Each part's finish (vehicleFinish): tyres reflect nothing. */
// (A tail lamp only a sheen: a clear lens's reflection of the sky washed its red out.)
const PART_FINISH:Record<VehiclePart,FinishKind|null>={glass:'glass',tyre:null,sidewall:null,rim:'metal',trim:'trim',metal:'metal',headlamp:'lens',taillamp:'trim'};

/** Baked-in reds (a livery, washed pink by the conversion from linear) drawn in `livery`, shaded as they were. */
function deepenLivery(colours:Float32Array|number[],livery:Color3):void{
  for(let i=0;i<colours.length;i+=4){
    const r=colours[i]!,g=colours[i+1]!,b=colours[i+2]!;
    if(r<.6||r-g<.3||r-b<.25)continue;
    const k=r;// (its brightness: the shaded sides darker)
    colours[i]=livery.r*k;colours[i+1]=livery.g*k;colours[i+2]=livery.b*k;
  }
}

/**
 * One loaded car model, copied for each road user, with the body recoloured
 * and scaled to the collision length.
 */
export class CarModel{
  private count=0;
  /** Each copy's wheel animation, if the model has one (held paused; rolled by distance). */
  private readonly wheels=new WeakMap<TransformNode,{group:AnimationGroup;metresPerLoop:number}>();

  private constructor(private readonly container:AssetContainer,readonly spec:CarModelSpec){}

  /** Loads the model, or resolves null (callers fall back to simple shapes). */
  static async load(scene:Scene,spec:CarModelSpec,variant:'full'|'parked'|'lite'='full'):Promise<CarModel|null>{
    // (lite: the phone's traffic model, where the car has one; otherwise its full model.)
    const url=variant==='parked'?spec.parkedUrl:variant==='lite'?spec.liteUrl??spec.url:spec.url;
    if(!url)return null;
    const container=await loadModel(scene,url,{...(spec.livery?{livery:spec.livery}:{})});
    return container?new CarModel(container,spec):null;
  }

  /** A copy parented to `parent`, scaled to `length` metres, with the body in `colour`. */
  instantiate(parent:TransformNode,id:string,colour:string,length:number):TransformNode{
    const entries=this.container.instantiateModelsToScene(name=>`${id}-${name}`,false,{doNotInstantiate:true});
    const holder=new TransformNode(`${id}-model`,parent.getScene());
    holder.parent=parent;
    holder.rotation.y=this.spec.yawOffset;
    holder.scaling.setAll(length/this.spec.length);
    holder.scaling.x*=this.spec.across??1;
    const loop=this.spec.wheelLoopMetres,group=entries.animationGroups[0];
    if(loop&&group){
      group.start(true);group.pause();
      this.wheels.set(holder,{group,metresPerLoop:loop*length/this.spec.length});
    }else for(const g of entries.animationGroups)g.dispose();
    const paint=new StandardMaterial(`${id}-paint-${++this.count}`,parent.getScene());
    paint.diffuseColor=Color3.FromHexString(colour);
    // A glossy finish: a tighter, brighter highlight than the scenery's.
    paint.specularColor=new Color3(.42,.42,.42);paint.specularPower=72;
    // And clear-coated: the street and sky reflected along it (vehicleFinish).
    applyFinish(paint,'paint');
    let lens:StandardMaterial|null=null;
    for(const root of entries.rootNodes){
      root.parent=holder;
      for(const mesh of root.getChildMeshes(false) as AbstractMesh[])
        if(this.painted(mesh.material?.name)){
          // A body with its detail in a grey texture (the new set's): painted over it.
          const texture=(mesh.material as StandardMaterial).diffuseTexture;
          if(texture&&!paint.diffuseTexture)paint.diffuseTexture=texture;
          mesh.material=paint;
        }else if(mesh.material?.name===partMaterialName('taillamp')&&!('sourceMesh' in mesh)){
          // Its own tail lamp lenses (they light up as this car brakes: see VehicleLights).
          lens??=cloneSharing(mesh.material as StandardMaterial,`${id}-taillamp`);
          mesh.material=lens;
        }
    }
    if(lens)this.lenses.set(holder,lens);
    this.paints.set(holder,paint);
    if(this.spec.glassShell)this.addGlassShell(holder);
    return holder;
  }

  /** Draws its livery in other colours, on every copy. */
  relivery(now:BusColours):void{if(this.spec.livery)paintBus(this.container.meshes,this.spec.livery,now)}

  /** Gives a copy another body colour. */
  repaint(copy:TransformNode,colour:string):void{const p=this.paints.get(copy);if(p)p.diffuseColor=Color3.FromHexString(colour)}

  /** A copy's own tail lamp lens material, if the model has tail lamp lenses. */
  lens(copy:TransformNode):StandardMaterial|null{return this.lenses.get(copy)??null}
  private readonly lenses=new WeakMap<TransformNode,StandardMaterial>();
  private readonly paints=new WeakMap<TransformNode,StandardMaterial>();

  /**
   * Takes a copy away, with what was made for it alone: its paint, its tail lamp lens, its wheels' turning. All else it
   * is drawn with, and every picture, is the model's, and goes on being every other copy's: thrown away with one copy
   * (`dispose(false,true)`), every later one was drawn without (from a visit's second drive on: cars with no body,
   * white windows and wheels).
   */
  release(copy:TransformNode):void{
    this.paints.get(copy)?.dispose();this.lenses.get(copy)?.dispose();this.wheels.get(copy)?.group.dispose();
    copy.dispose(false,false);
  }

  /** The body paint (and the roof, where a model has one of its own). */
  private painted(material:string|undefined):boolean{return material===this.spec.paintMaterial||(!!material&&material===this.spec.roofMaterial)}

  /** A dark tinted box just inside the body (in the copy's own frame): open window frames show it as glass. */
  private addGlassShell(holder:TransformNode):void{
    holder.computeWorldMatrix(true);
    for(const m of holder.getChildMeshes(false))m.computeWorldMatrix(true);
    const {min,max}=holder.getHierarchyBoundingVectors(true);
    const toLocal=Matrix.Invert(holder.getWorldMatrix());
    const corners=[min,max,new Vector3(min.x,min.y,max.z),new Vector3(max.x,max.y,min.z)].map(p=>Vector3.TransformCoordinates(p,toLocal));
    const lo=new Vector3(Math.min(...corners.map(c=>c.x)),Math.min(...corners.map(c=>c.y)),Math.min(...corners.map(c=>c.z)));
    const hi=new Vector3(Math.max(...corners.map(c=>c.x)),Math.max(...corners.map(c=>c.y)),Math.max(...corners.map(c=>c.z)));
    const size=hi.subtract(lo);
    // Inset 7 cm a side (inside the panels, clear of the mirrors' width), from a quarter of the height to just under the roof.
    const inset=.07,width=size.x-(this.spec.width-2.55)-2*inset;
    const y0=lo.y+size.y*.25,y1=hi.y-size.y*.05;
    const shell=CreateBox(`${holder.name}-glass-shell`,{width:Math.max(.5,width),height:y1-y0,depth:size.z-2*inset-.1},holder.getScene());
    shell.parent=holder;
    shell.position.set((lo.x+hi.x)/2,(y0+y1)/2,(lo.z+hi.z)/2);
    this.shellMaterial??=(()=>{
      const m=new StandardMaterial('vehicle-glass-shell',holder.getScene());
      m.diffuseColor=new Color3(.07,.08,.095);m.specularColor=new Color3(.4,.42,.45);m.specularPower=48;
      applyFinish(m,'glass');
      return m;
    })();
    shell.material=this.shellMaterial;
    shell.isPickable=false;
  }
  private shellMaterial:StandardMaterial|null=null;

  /** Turns a copy's wheels to match the distance it has travelled (metres, forwards positive). */
  roll(copy:TransformNode,metres:number):void{
    const w=this.wheels.get(copy);
    if(!w)return;
    const t=((metres/w.metresPerLoop)%1+1)%1;
    w.group.goToFrame(w.group.from+t*(w.group.to-w.group.from));
  }

  /** The model's meshes as they are baked: what each is made of and where it lies in the model, looked up once (a street has hundreds of parked cars). */
  private parts:BakedPart[]|null=null;
  private bakedParts():BakedPart[]{
    const local=(o:TransformNode)=>Matrix.Compose(o.scaling,o.rotationQuaternion??Quaternion.FromEulerVector(o.rotation),o.position);
    return this.parts??=this.container.rootNodes.flatMap(root=>[root,...root.getChildMeshes(false)]).flatMap((mesh):BakedPart[]=>{
      if(!(mesh instanceof Mesh)||mesh.getTotalVertices()===0)return [];
      const lies:Matrix[]=[];
      for(let o:TransformNode|null=mesh;o;o=o.parent as TransformNode|null)lies.unshift(local(o));
      const positions=mesh.getVerticesData(VertexBuffer.PositionKind)!;
      // Glass tinted dark, as the moving cars' is (pale glass on a white or brown car read as one colour). The parts in
      // their shared look are already (vehiclePart).
      const name=mesh.material?.name??'',painted=this.painted(name),tint=GLASS.test(name)&&!name.startsWith('vehicle-part-')?.28:1;
      // Colours baked into the vertices (the new set's parked models, from their textures), where there are some.
      // (Already in gamma space: converted at load.)
      const colours=painted?null:mesh.getVerticesData(VertexBuffer.ColorKind);
      // How much it reflects (the vertex alpha: see applyParkedFinish): each part as its finish.
      const part=/^vehicle-part-(.+)$/.exec(name)?.[1] as VehiclePart|undefined;
      return [{mesh,lies,positions,normals:mesh.getVerticesData(VertexBuffer.NormalKind),indices:mesh.getIndices()!,colours,stride:colours&&positions.length?colours.length/(positions.length/3):4,
        colour:painted?null:()=>((mesh.material as StandardMaterial|null)?.diffuseColor??Color3.Gray()).scale(tint),
        shine:painted?reflectivity('paint'):GLASS.test(name)&&!part?reflectivity('glass'):part?reflectivity(PART_FINISH[part]):.3}];
    });
  }

  /** Adds this model's triangles, posed in the world and with colours baked in (body in `colour`), to `target`. */
  bakeInto(target:BakedGeometry,colour:string,x:number,y:number,z:number,heading:number):void{
    const size=parkedSize(this.spec),centreHeight=size.height*.45;
    const stands=Matrix.Compose(new Vector3(size.scale,size.scale,size.scale),Quaternion.FromEulerAngles(0,-heading+this.spec.yawOffset,0),new Vector3(x,y,z));
    const paint=Color3.FromHexString(colour);
    const p=new Vector3(),n=new Vector3();
    for(const {mesh,lies,positions,normals,indices,colours,stride,colour:own,shine} of this.bakedParts()){
      const world=lies.reduce((to,m)=>m.multiply(to),stands),c=own?.()??paint,base=target.positions.length/3;
      // No normals (simplified parked-car models): made once per model (smoothNormals) in the mesh's own frame.
      const facing=normals??smoothNormals(mesh,Vector3.TransformCoordinates(new Vector3(x,y+centreHeight,z),Matrix.Invert(world)));
      for(let i=0,v=0;i<positions.length;i+=3,v+=stride){
        Vector3.TransformCoordinatesFromFloatsToRef(positions[i]!,positions[i+1]!,positions[i+2]!,world,p);
        Vector3.TransformNormalFromFloatsToRef(facing[i]!,facing[i+1]!,facing[i+2]!,world,n);n.normalize();
        target.positions.push(p.x,p.y,p.z);target.normals.push(n.x,n.y,n.z);
        if(colours)target.colors.push(colours[v]!,colours[v+1]!,colours[v+2]!,shine);else target.colors.push(c.r,c.g,c.b,shine);
      }
      for(const i of indices)target.indices.push(base+i);
    }
  }
}
/** A mesh of a model as it is baked: its own data, how it lies in the model (from the outside in), and its colour (none: the body's paint). */
interface BakedPart{mesh:Mesh;lies:Matrix[];positions:FloatArray;normals:FloatArray|null;indices:IndicesArray;colours:FloatArray|null;stride:number;colour:(()=>Color3)|null;shine:number}

/**
 * Normals for a mesh that has none (the simplified parked-car models), in its own frame, made once per model: each
 * face's normal points out of the car (away from `centre`: their triangles do not all wind the same way, and an inward
 * roof or window was unlit: one colour with a black top), and each corner takes the average of the faces meeting at
 * its point (welded by position: the models' faces do not share corners) that bend less than 50 degrees from its own:
 * smooth panels, not crumpled facets, with their creases kept.
 */
const smoothed=new WeakMap<object,Float32Array>();
function smoothNormals(mesh:Mesh,centre:Vector3):Float32Array{
  const key=mesh.geometry??mesh;
  const done=smoothed.get(key);
  if(done)return done;
  const pos=mesh.getVerticesData(VertexBuffer.PositionKind)!,idx=mesh.getIndices()!;
  const faces=new Float32Array(idx.length*3);// each corner's face normal (area-weighted)
  for(let t=0;t<idx.length;t+=3){
    const a=idx[t]!*3,b=idx[t+1]!*3,c=idx[t+2]!*3;
    const e1x=pos[b]!-pos[a]!,e1y=pos[b+1]!-pos[a+1]!,e1z=pos[b+2]!-pos[a+2]!,e2x=pos[c]!-pos[a]!,e2y=pos[c+1]!-pos[a+1]!,e2z=pos[c+2]!-pos[a+2]!;
    let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
    const ox=(pos[a]!+pos[b]!+pos[c]!)/3-centre.x,oy=(pos[a+1]!+pos[b+1]!+pos[c+1]!)/3-centre.y,oz=(pos[a+2]!+pos[b+2]!+pos[c+2]!)/3-centre.z;
    if(nx*ox+ny*oy+nz*oz<0){nx=-nx;ny=-ny;nz=-nz}
    for(let k=t*3;k<t*3+9;k+=3){faces[k]=nx;faces[k+1]=ny;faces[k+2]=nz}
  }
  // The corners at each point (to a millimetre).
  const at=new Map<string,number[]>();
  for(let k=0;k<idx.length;k++){
    const v=idx[k]!*3,id=`${Math.round(pos[v]!*1000)},${Math.round(pos[v+1]!*1000)},${Math.round(pos[v+2]!*1000)}`;
    (at.get(id)??at.set(id,[]).get(id)!).push(k);
  }
  const out=new Float32Array(pos.length),crease=Math.cos(50*Math.PI/180);
  for(const corners of at.values())for(const k of corners){
    const fx=faces[k*3]!,fy=faces[k*3+1]!,fz=faces[k*3+2]!,fl=Math.hypot(fx,fy,fz)||1;
    let sx=0,sy=0,sz=0;
    for(const j of corners){
      const gx=faces[j*3]!,gy=faces[j*3+1]!,gz=faces[j*3+2]!,gl=Math.hypot(gx,gy,gz)||1;
      if((fx*gx+fy*gy+fz*gz)/(fl*gl)>=crease){sx+=gx;sy+=gy;sz+=gz}
    }
    // (A vertex shared by corners of different faces takes the last; the models' corners are not shared.)
    const v=idx[k]!*3,l=Math.hypot(sx,sy,sz)||1;
    out[v]=sx/l;out[v+1]=sy/l;out[v+2]=sz/l;
  }
  smoothed.set(key,out);
  return out;
}

/** Window glass, by its material's name in the parked models. */
const GLASS=/screen|glass|window/i;

export interface BakedGeometry{positions:number[];normals:number[];colors:number[];indices:number[]}

/** Loads every parked-car model once (null where one cannot load). */
export async function loadCarModels(scene:Scene):Promise<Map<CarModelId,CarModel|null>>{
  const ids=parkedModelIds();
  const models=await Promise.all(ids.map(id=>CarModel.load(scene,CAR_MODELS[id],'parked')));
  return new Map(ids.map((id,i)=>[id,models[i]!]));
}

export interface ParkedCar{model:CarModelId;colour:string;x:number;y:number;z:number;heading:number;/** Drawn as this van, where the car would stand. */van?:ParkedVan}

/**
 * All parked cars of a location as one static mesh with one material (colours
 * baked into the vertices): a single draw call however many cars there are.
 * A car whose model is missing is drawn as a plain box of the same size.
 */
export function bakeParkedCars(scene:Scene,parent:TransformNode,cars:ParkedCar[],models:Map<CarModelId,CarModel|null>,stream:StreamRange|null=null):CellStream&{
  /** Those not standing there for now (roadworks), until told otherwise: the meshes built again for it. */
  without(away:(car:ParkedCar)=>boolean):Mesh[]}{
  const material=new StandardMaterial('parked-cars',scene);
  material.specularColor=new Color3(.22,.22,.22);
  material.backFaceCulling=false;
  applyParkedFinish(material);
  // One mesh per 100 m section, so each view draws only the cars in front of it, and none further than 160 m away
  // (a generated area has hundreds of parked cars). With `stream` (a large area), a section is built only while the
  // car is near it.
  const sections=new Map<string,ParkedCar[]>();
  for(const car of cars){
    const key=`${Math.floor(car.x/100)},${Math.floor(car.z/100)}`;
    (sections.get(key)??sections.set(key,[]).get(key)!).push(car);
  }
  let gone=new Set<ParkedCar>();
  const cells=new CellStream(100,sections.keys(),function*(key){
    const mesh=yield* bakeSection(scene,parent,`parked-cars-${key}`,sections.get(key)!.filter(c=>!gone.has(c)),models,material);
    mesh.addLODLevel(160,null);
    return [mesh];
  },stream);
  return Object.assign(cells,{without(away:(car:ParkedCar)=>boolean){
    const next=new Set(cars.filter(away)),keys=new Set([...gone,...next].filter(c=>gone.has(c)!==next.has(c)).map(c=>`${Math.floor(c.x/100)},${Math.floor(c.z/100)}`));
    gone=next;return cells.again(keys);
  }});
}

/** A shape of our own among them (a van), at its place. */
function bakeShape(g:BakedGeometry,s:Geometry,at:ParkedCar):void{
  const base=g.positions.length/3,cos=Math.cos(at.heading),sin=Math.sin(at.heading);
  for(let i=0;i<s.positions.length;i+=3){
    const x=s.positions[i]!,z=s.positions[i+2]!,nx=s.normals[i]!,nz=s.normals[i+2]!;
    g.positions.push(at.x+x*cos-z*sin,at.y+s.positions[i+1]!,at.z+x*sin+z*cos);g.normals.push(nx*cos-nz*sin,s.normals[i+1]!,nx*sin+nz*cos);
  }
  for(const c of s.colors)g.colors.push(c);
  for(const i of s.indices)g.indices.push(base+i);
}

/** A section's cars as one mesh (a step for each car, and one for the mesh). */
function* bakeSection(scene:Scene,parent:TransformNode,name:string,cars:ParkedCar[],models:Map<CarModelId,CarModel|null>,material:StandardMaterial):Generator<void,Mesh,void>{
  const g:BakedGeometry={positions:[],normals:[],colors:[],indices:[]};
  for(const car of cars){
    yield;
    if(car.van){bakeShape(g,parkedShape(car.van.as,car.van.look),car);continue}
    const model=models.get(car.model);
    if(model){model.bakeInto(g,car.colour,car.x,car.y,car.z,car.heading);continue}
    const spec=parkedSize(CAR_MODELS[car.model]);
    const box=VertexData.CreateBox({width:spec.width,depth:spec.length,height:spec.height*.85});
    const c=Color3.FromHexString(car.colour),base=g.positions.length/3;
    const cos=Math.cos(car.heading),sin=Math.sin(car.heading);
    for(let i=0;i<box.positions!.length;i+=3){
      const [x,y,z]=[box.positions![i]!,box.positions![i+1]!+spec.height*.425,box.positions![i+2]!];
      // Local −Z is the car's forward; turn clockwise by the heading.
      g.positions.push(car.x+x*cos-z*sin,car.y+y,car.z+x*sin+z*cos);
      const [nx,ny,nz]=[box.normals![i]!,box.normals![i+1]!,box.normals![i+2]!];
      g.normals.push(nx*cos-nz*sin,ny,nx*sin+nz*cos);
      g.colors.push(c.r,c.g,c.b,1);
    }
    for(const i of box.indices!)g.indices.push(base+i);
  }
  const mesh=new Mesh(name,scene);
  const data=new VertexData();
  data.positions=g.positions;data.normals=g.normals;data.colors=g.colors;data.indices=g.indices;
  packed(data).applyToMesh(mesh,false);
  mesh.material=material;
  mesh.parent=parent;
  mesh.isPickable=false;
  mesh.freezeWorldMatrix();
  return mesh;
}

/** Static scenery models by asset id (content/assets/register.json). */
export interface PropAsset{
  url:string;
  /**
   * public: shipped in the repository. private: licence does not allow public
   * redistribution (or is unconfirmed); the file exists only where it was
   * built locally or deployed privately, and is skipped when absent.
   */
  storage:'public'|'private';
}

export const PROP_ASSETS:Record<string,PropAsset>={
  'quaternius-downtown-building-small-1':{url:'assets/models/buildings/quaternius-downtown-building-small-1.glb',storage:'public'},
  'a3js-london-terrace-house-low':{url:'assets/licensed/a3js-london-terrace-house-low.glb',storage:'private'},
  'cadmando-traffic-lights':{url:'assets/licensed/cadmando-traffic-lights.glb',storage:'private'},
  supermarket:{url:'assets/licensed/supermarket.glb',storage:'private'}
};

/** Loads each scenery model once and places copies; missing models are skipped. */
export class PropLibrary{
  private readonly loaded=new Map<string,Promise<AssetContainer|null>>();
  /** Asset ids that loaded, for the About panel. */
  readonly available=new Set<string>();

  constructor(private readonly scene:Scene){}

  private container(assetId:string):Promise<AssetContainer|null>{
    const asset=PROP_ASSETS[assetId];
    if(!asset)return Promise.resolve(null);
    if(!this.loaded.has(assetId))this.loaded.set(assetId,(async()=>{
      // A private asset is often simply not deployed: check first so a missing file is quiet.
      if(asset.storage==='private'){
        const head=await fetchArriving(versioned(asset.url),{method:'HEAD'}).catch(()=>null);
        if(!head?.ok||/text\/html/.test(head.headers.get('content-type')??''))return null;
      }
      const c=await loadModel(this.scene,asset.url);
      if(c)this.available.add(assetId);
      return c;
    })());
    return this.loaded.get(assetId)!;
  }

  /**
   * Places a copy under `parent` at a ground position. `facingDeg` is the
   * compass direction the model's front faces (models are authored facing +Z,
   * which is south in the simulator). Resolves null if the model is unavailable.
   */
  async place(parent:TransformNode,assetId:string,name:string,x:number,z:number,facingDeg:number):Promise<TransformNode|null>{
    const c=await this.container(assetId);
    if(!c||parent.isDisposed())return null;
    const entries=c.instantiateModelsToScene(n=>`${name}-${n}`,false,{doNotInstantiate:true});
    const holder=new TransformNode(name,this.scene);
    holder.parent=parent;
    holder.position.set(x,0,z);
    // Front +Z (compass 180) turned clockwise to face `facingDeg`; RH scene: rotation.y = -clockwise.
    holder.rotation.y=-(facingDeg-180)*Math.PI/180;
    for(const root of entries.rootNodes)root.parent=holder;
    return holder;
  }
}
