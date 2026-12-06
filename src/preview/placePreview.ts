/**
 * "See the place": a raised view of the real place before a drive, from Google's Photorealistic 3D Tiles (Map Tiles
 * API), through NASA-AMMOS 3DTilesRendererJS. Its own engine and canvas (64-bit matrices: the tiles are in Earth-centred
 * metres), made when opened and disposed when closed, so the driving scene is never affected.
 *
 * Google's terms: the Google logo and the tiles' data credits are shown on the view, unaltered; nothing is cached or
 * kept beyond the browser's normal HTTP caching; the tiles are only looked at.
 */
import {TilesRenderer} from '3d-tiles-renderer/babylonjs';
import {GoogleCloudAuthPlugin} from '3d-tiles-renderer/core/plugins';
import {Engine} from '@babylonjs/core/Engines/engine';
import {Scene} from '@babylonjs/core/scene';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color';
import {CreateSphere} from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateTube} from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import {Matrix,Vector3} from '@babylonjs/core/Maths/math.vector';
import {Ray} from '@babylonjs/core/Culling/ray';
import {DracoDecoder} from '@babylonjs/core/Meshes/Compression/dracoDecoder';
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import type {AbstractMesh} from '@babylonjs/core/Meshes/abstractMesh';
import '@babylonjs/core/Culling/ray';
import {ecefToLocalMatrix,type Geo} from './geo';

const TILES_ROOT='https://tile.googleapis.com/v1/3dtiles/root.json';

// The library's type declarations omit members used here; these describe the parts relied on.
type AuthPlugin={fetchData(url:string,options?:RequestInit):Promise<Response>};
const AuthBase=GoogleCloudAuthPlugin as unknown as new(options:{apiToken:string;autoRefreshToken?:boolean})=>AuthPlugin;
interface Tiles{
  group:TransformNode;
  errorTarget:number;
  lruCache:{maxSize:number;minSize:number};
  update():void;
  dispose():void;
  registerPlugin(plugin:object):void;
  getAttributions():{type:string;value:unknown}[];
}
const TilesBase=TilesRenderer as unknown as new(url:string,scene:Scene)=>Tiles;

/** Keeps the first failure (key refused, no connection) as a status line; counts what loaded. */
class WatchedAuth extends AuthBase{
  problem:string|null=null;
  loaded=0;
  // (The plugin returns the root tileset parsed, and throws "…error code 403" when a refused key fails the session.)
  override async fetchData(url:string,options?:RequestInit):Promise<Response>{
    try{
      const res:unknown=await super.fetchData(url,options);
      if(res instanceof Response&&!res.ok)this.problem??=`The 3D map could not load (HTTP ${res.status}).`;
      else this.loaded++;
      return res as Response;
    }catch(error){
      const code=/error code (\d{3})/.exec(String((error as Error)?.message??''))?.[1];
      this.problem??=code==='403'?'The map key does not allow this address or the 3D map.':code?`The 3D map could not load (HTTP ${code}).`:'The 3D map could not load. Check your connection.';
      throw error;
    }
  }
}

/** What is marked on the view, in metres east (x) and south (z) of the place shown. */
export interface PlaceMarks{
  /** Where the drive starts: a pin. */
  start:{x:number;z:number};
  /** The way driven: a line on the roads. */
  path?:ReadonlyArray<{x:number;z:number}>;
}

export interface PreviewElements{canvas:HTMLCanvasElement;status:HTMLElement;credit:HTMLElement}

/** Height (ellipsoid metres) the view first looks at: UK roads lie about 45 to 300 m above the ellipsoid. */
const FIRST_GUESS=90;

/** The way, with a point every `step` metres or so. */
function resample(path:ReadonlyArray<{x:number;z:number}>,step:number):{x:number;z:number}[]{
  const out:{x:number;z:number}[]=[];
  path.forEach((p,i)=>{
    const a=path[i-1];
    if(!a){out.push({x:p.x,z:p.z});return}
    const n=Math.max(1,Math.ceil(Math.hypot(p.x-a.x,p.z-a.z)/step));
    for(let k=1;k<=n;k++)out.push({x:a.x+(p.x-a.x)*k/n,z:a.z+(p.z-a.z)*k/n});
  });
  return out;
}

export class PlacePreview{
  private engine:Engine|null=null;
  private tiles:Tiles|null=null;
  private auth:WatchedAuth|null=null;
  private timer=0;

  constructor(private readonly key:string,private readonly ui:PreviewElements){
    // Served with the build (public/vendor/draco); Babylon's default is a CDN.
    const base=new URL('./vendor/draco/',document.baseURI).href;
    DracoDecoder.DefaultConfiguration={wasmUrl:`${base}draco_wasm_wrapper.js`,wasmBinaryUrl:`${base}draco_decoder.wasm`};
  }

  get open():boolean{return this.engine!==null}

  /**
   * Shows the place round `at` from above, slowly turning; a drag turns it, a pinch or the wheel zooms. With `marks`,
   * the start is pinned and the way driven is drawn, and the view takes in the whole way.
   */
  show(at:Geo,marks?:PlaceMarks):void{
    this.close();
    const {canvas,status,credit}=this.ui;
    status.textContent='Loading the 3D view…';credit.textContent='';
    const engine=this.engine=new Engine(canvas,true,{useHighPrecisionMatrix:true,preserveDrawingBuffer:false},true);
    const scene=new Scene(engine);
    scene.clearColor=new Color4(.72,.82,.93,1);
    // Right-handed, as the tiles' Earth-centred content is: in Babylon's default left-handed scene its glTF loader
    // flips the tiles' z, and the place lands about 10 000 km from the camera (an empty sky).
    scene.useRightHandedSystem=true;
    new HemisphericLight('preview-sky',new Vector3(0,1,0),scene).intensity=1;
    const camera=new ArcRotateCamera('preview-camera',-Math.PI/2,.95,320,new Vector3(0,FIRST_GUESS,0),scene);
    camera.lowerRadiusLimit=90;camera.upperRadiusLimit=900;camera.upperBetaLimit=1.35;camera.lowerBetaLimit=.25;
    camera.minZ=1;camera.maxZ=20000;camera.wheelDeltaPercentage=.01;camera.pinchDeltaPercentage=.004;
    camera.attachControl(canvas,true);
    const tiles=this.tiles=new TilesBase(TILES_ROOT,scene);
    const auth=this.auth=new WatchedAuth({apiToken:this.key,autoRefreshToken:true});
    tiles.registerPlugin(auth);
    tiles.errorTarget=12;
    tiles.lruCache.maxSize=1500;tiles.lruCache.minSize=1100;
    // Earth-centred metres to a frame at the place: x east, y up (ellipsoid height), z south.
    const g=tiles.group;
    g.rotationQuaternion??=g.rotation.toQuaternion();
    Matrix.FromArray(ecefToLocalMatrix(at)).decompose(g.scaling,g.rotationQuaternion,g.position);
    let touched=false;
    canvas.addEventListener('pointerdown',()=>{touched=true},{once:true});
    // Ground is read only off detailed tiles: a coarse tile is a flat slab across many kilometres, which can sit
    // hundreds of metres below the real ground and would put the camera under it (an empty sky).
    const isTile=(m:AbstractMesh)=>m.isEnabled()&&m.isDescendantOf(g)&&m.getBoundingInfo().boundingBox.extendSizeWorld.length()<1000;
    const down=new Ray(new Vector3(0,3000,0),new Vector3(0,-1,0),4000);
    let ground:number|null=null;
    // The marks: drawn over the tiles (never hidden behind a building), at the height of the ground under them.
    const flat=(name:string,r:number,g:number,b:number)=>{const m=new StandardMaterial(name,scene);m.disableLighting=true;m.emissiveColor=new Color3(r,g,b);return m};
    const over=<T extends Mesh>(mesh:T,material:StandardMaterial)=>{mesh.material=material;mesh.renderingGroupId=1;mesh.isPickable=false;return mesh};
    const line=resample(marks?.path??[],20),heights:(number|null)[]=line.map(()=>null);
    const lineMaterial=flat('preview-route',.1,.55,1),pinMaterial=flat('preview-start',1,.78,.1);
    let route:Mesh|null=null,next=0;
    const pin=marks?[over(CreateSphere('preview-start',{diameter:1,segments:12},scene),pinMaterial),over(CreateCylinder('preview-start-post',{diameter:.22,height:1,tessellation:8},scene),pinMaterial)] as const:null;
    if(line.length>1){
      // The whole way in view, looked at from its middle.
      const xs=line.map(p=>p.x),zs=line.map(p=>p.z);
      const span=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs));
      camera.target.x=(Math.max(...xs)+Math.min(...xs))/2;camera.target.z=(Math.max(...zs)+Math.min(...zs))/2;
      camera.upperRadiusLimit=Math.max(900,span*1.6);camera.radius=Math.min(camera.upperRadiusLimit,Math.max(320,span*.95));
      down.origin.x=camera.target.x;down.origin.z=camera.target.z;
    }
    const groundAt=(x:number,z:number):number|null=>{
      probe.origin.set(x,3000,z);
      const hit=scene.pickWithRay(probe,isTile);
      return hit?.hit&&hit.pickedPoint?hit.pickedPoint.y:null;
    };
    const probe=new Ray(new Vector3(0,3000,0),new Vector3(0,-1,0),4000);
    const drawMarks=()=>{
      const base=ground??FIRST_GUESS;
      // (The pin and the line keep their size on screen as the view zooms.)
      const size=camera.radius/320;
      if(pin&&marks){
        const y=groundAt(marks.start.x,marks.start.z)??base,[ball,post]=pin;
        ball.scaling.setAll(14*size);ball.position.set(marks.start.x,y+34*size,marks.start.z);
        post.scaling.set(14*size,34*size,14*size);post.position.set(marks.start.x,y+17*size,marks.start.z);
      }
      if(line.length<2)return;
      // (Some of the way each time: its ground comes in as the tiles do.)
      for(let n=0;n<60;n++,next=(next+1)%line.length){const y=groundAt(line[next]!.x,line[next]!.z);if(y!==null)heights[next]=y}
      let last=base;
      const points=line.map((p,i)=>new Vector3(p.x,(last=heights[i]??last)+2,p.z));
      route?.dispose();
      route=over(CreateTube('preview-route',{path:points,radius:2.6*size,tessellation:6,cap:3},scene),lineMaterial);
    };
    drawMarks();
    engine.runRenderLoop(()=>{
      if(!touched)camera.alpha+=engine.getDeltaTime()*.00004;
      tiles.update();
      scene.render();
    });
    // Once a second: the ground straight below the place (the view then looks at it), the marks on that ground, the
    // credits, and any problem.
    this.timer=window.setInterval(()=>{
      const hit=scene.pickWithRay(down,isTile);
      if(hit?.hit&&hit.pickedPoint){
        const y=hit.pickedPoint.y;
        if(ground===null||Math.abs(y-ground)>.5){ground=y;camera.target.y=y}
      }
      drawMarks();
      const lines=[...new Set(tiles.getAttributions().filter(a=>a.type==='string').map(a=>String(a.value)))];
      credit.textContent=lines.join('; ');
      status.textContent=auth.problem??(auth.loaded===0?'Loading the 3D view…':'');
    },1000);
    const resize=()=>engine.resize();
    window.addEventListener('resize',resize);
    this.unbind=()=>window.removeEventListener('resize',resize);
  }

  private unbind=()=>{};

  close():void{
    window.clearInterval(this.timer);
    this.unbind();this.unbind=()=>{};
    this.tiles?.dispose();this.tiles=null;this.auth=null;
    this.engine?.stopRenderLoop();this.engine?.dispose();this.engine=null;
  }
}
