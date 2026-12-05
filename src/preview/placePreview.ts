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
import {Color4} from '@babylonjs/core/Maths/math.color';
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

export interface PreviewElements{canvas:HTMLCanvasElement;status:HTMLElement;credit:HTMLElement}

/** Height (ellipsoid metres) the view first looks at: UK roads lie about 45 to 300 m above the ellipsoid. */
const FIRST_GUESS=90;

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

  /** Shows the place round `at` from above, slowly turning; a drag turns it, a pinch or the wheel zooms. */
  show(at:Geo):void{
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
    engine.runRenderLoop(()=>{
      if(!touched)camera.alpha+=engine.getDeltaTime()*.00004;
      tiles.update();
      scene.render();
    });
    // Once a second: the ground straight below the place (the view then looks at it), the credits, and any problem.
    this.timer=window.setInterval(()=>{
      const hit=scene.pickWithRay(down,isTile);
      if(hit?.hit&&hit.pickedPoint){
        const y=hit.pickedPoint.y;
        if(ground===null||Math.abs(y-ground)>.5){ground=y;camera.target.y=y}
      }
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
