/**
 * Experiment (?tiles=1): Google's Photorealistic 3D Tiles as the scenery beyond the built world. The route and what
 * stands beside it (corridorMask.ts) stay ours: roads, kerbs, markings, houses, road users. Further off, the real
 * place is drawn from the tiles. Driving, collisions and marking never use the tiles.
 *
 * The built world is flat and the real ground is not, so the tiles are moved up and down as the car goes: the tile
 * ground under the car is kept at the road's height. Google's terms: its logo and the tiles' credits stay on screen.
 */
import {TilesRenderer} from '3d-tiles-renderer/babylonjs';
import {GoogleCloudAuthPlugin} from '3d-tiles-renderer/core/plugins';
import {DracoDecoder} from '@babylonjs/core/Meshes/Compression/dracoDecoder';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {Ray} from '@babylonjs/core/Culling/ray';
import '@babylonjs/core/Culling/ray';
import {Matrix,TransformNode,Vector3,type AbstractMesh,type Camera,type Scene} from '../engine/babylon';
import {ecefToLocalMatrix,sceneScale,type Geo} from '../preview/geo';
import {corridor,setCorridorMode,CORRIDOR_BUILT,CORRIDOR_OFF,CORRIDOR_TILES} from './corridorMask';

const TILES_ROOT='https://tile.googleapis.com/v1/3dtiles/root.json';
/** Drawn only by cameras that carry this bit (the driver's; not the mirrors'). */
export const TILES_LAYER=0x10000000;

type AuthPlugin={fetchData(url:string,options?:RequestInit):Promise<Response>};
const AuthBase=GoogleCloudAuthPlugin as unknown as new(options:{apiToken:string;autoRefreshToken?:boolean})=>AuthPlugin;
interface Tiles{
  group:TransformNode;errorTarget:number;lruCache:{maxSize:number;minSize:number;maxBytesSize:number;minBytesSize:number};
  stats:{visible:number;active:number;inCache:number;downloading:number;parsing:number;failed:number};
  update():void;dispose():void;registerPlugin(plugin:object):void;getAttributions():{type:string;value:unknown}[];
}
const TilesBase=TilesRenderer as unknown as new(url:string,scene:Scene)=>Tiles;

class CountedAuth extends AuthBase{
  requests=0;bytes=0;problem:string|null=null;
  override async fetchData(url:string,options?:RequestInit):Promise<Response>{
    this.requests++;
    try{
      const res:unknown=await super.fetchData(url,options);
      if(res instanceof Response){
        if(!res.ok)this.problem??=`HTTP ${res.status}`;
        else void res.clone().arrayBuffer().then(b=>{this.bytes+=b.byteLength}).catch(()=>{});
      }
      return res as Response;
    }catch(error){
      this.problem??=/error code (\d{3})/.exec(String((error as Error)?.message??''))?.[1]??'failed';
      throw error;
    }
  }
}

export interface BackdropOptions{
  key:string;
  /** Where the scene's origin is on the Earth. */
  origin:Geo;
  /** The way driven, in scene metres. */
  path:ReadonlyArray<{x:number;z:number}>;
  /** How far each side of the way the built world is kept (metres). */
  halfWidth:number;
  /** The built world's root: what is under it is cut to the strip. */
  builtRoot:TransformNode;
  /** Screen-space error the tiles are refined to (pixels; larger is coarser and lighter). */
  errorTarget:number;
  maxCachedTiles:number;
  /** The most megabytes of tiles kept (where the renderer counts them). */
  maxCachedMegabytes:number;
  /** Frames between the tiles' own updates (1: every frame). */
  every:number;
  credit:HTMLElement;
}

export class TilesBackdrop{
  private readonly frame:TransformNode;
  private readonly tiles:Tiles;
  private readonly auth:CountedAuth;
  private readonly mask:DynamicTexture;
  private readonly down=new Ray(new Vector3(0,400,0),new Vector3(0,-1,0),900);
  /** Ellipsoid height (m) of the scene's y = 0 under the car: a first guess (UK ground is 45 to 300 m), then measured. */
  private height=100;
  private heightGoal=100;
  private measured=false;
  private lastSlow=0;
  private frameCount=0;
  private disposed=false;

  constructor(private readonly scene:Scene,private readonly camera:Camera,private readonly options:BackdropOptions){
    const base=new URL('./vendor/draco/',document.baseURI).href;
    DracoDecoder.DefaultConfiguration={wasmUrl:`${base}draco_wasm_wrapper.js`,wasmBinaryUrl:`${base}draco_decoder.wasm`};
    this.mask=this.drawMask();
    this.frame=new TransformNode('tiles-backdrop-frame',scene);
    const s=sceneScale(options.origin.lat);
    this.frame.scaling.set(s.x,1,s.z);
    this.frame.position.y=-this.height;
    const tiles=this.tiles=new TilesBase(TILES_ROOT,scene);
    this.auth=new CountedAuth({apiToken:options.key,autoRefreshToken:true});
    tiles.registerPlugin(this.auth);
    tiles.errorTarget=options.errorTarget;
    tiles.lruCache.maxSize=options.maxCachedTiles;tiles.lruCache.minSize=Math.round(options.maxCachedTiles*.75);
    tiles.lruCache.maxBytesSize=options.maxCachedMegabytes*1e6;tiles.lruCache.minBytesSize=options.maxCachedMegabytes*.75e6;
    const g=tiles.group;
    g.parent=this.frame;
    g.rotationQuaternion??=g.rotation.toQuaternion();
    Matrix.FromArray(ecefToLocalMatrix(options.origin)).decompose(g.scaling,g.rotationQuaternion,g.position);
    camera.layerMask|=TILES_LAYER;
  }

  /** The strip, read back: 1 where the built world is kept. */
  private strip:{inside:Uint8Array;x0:number;z0:number;per:number;cw:number;ch:number}|null=null;
  /**
   * Whether a point is in the strip kept for the built world. A road user outside it is not drawn: there is no road
   * or ground under it, only the tiles, whose ground is not at the built world's height (cars were seen in the sky).
   */
  inStrip(x:number,z:number):boolean{
    const s=this.strip;
    if(!s)return true;
    const i=Math.floor((x-s.x0)/s.per),j=Math.floor((z-s.z0)/s.per);
    return i>=0&&j>=0&&i<s.cw&&j<s.ch&&s.inside[j*s.cw+i]===1;
  }

  /** The strip kept for the built world, drawn from above: white within `halfWidth` of the way driven. */
  private drawMask():DynamicTexture{
    const {path,halfWidth}=this.options,margin=halfWidth+20;
    const xs=path.map(p=>p.x),zs=path.map(p=>p.z);
    const x0=Math.min(...xs)-margin,z0=Math.min(...zs)-margin,w=Math.max(...xs)+margin-x0,d=Math.max(...zs)+margin-z0;
    const per=Math.max(w,d)/1024,cw=Math.ceil(w/per),ch=Math.ceil(d/per);
    const texture=new DynamicTexture('corridor-mask',{width:cw,height:ch},this.scene,false);
    const c=texture.getContext() as unknown as CanvasRenderingContext2D;
    c.fillStyle='#000';c.fillRect(0,0,cw,ch);
    c.strokeStyle='#fff';c.lineWidth=2*halfWidth/per;c.lineCap='round';c.lineJoin='round';
    c.beginPath();
    path.forEach((p,i)=>{const x=(p.x-x0)/per,y=(p.z-z0)/per;if(i)c.lineTo(x,y);else c.moveTo(x,y)});
    c.stroke();
    texture.update(false);
    texture.wrapU=texture.wrapV=0;
    corridor.mask=texture;corridor.box=[x0,z0,cw*per,ch*per];
    const red=c.getImageData(0,0,cw,ch).data;
    this.strip={inside:Uint8Array.from({length:cw*ch},(_,i)=>red[i*4]!>=128?1:0),x0,z0,per,cw,ch};
    return texture;
  }

  // (Detailed tiles only: a coarse tile is a flat slab that can be far from the real ground.)
  private isFineTile=(m:AbstractMesh)=>m.isEnabled()&&m.isDescendantOf(this.tiles.group)&&m.getBoundingInfo().boundingBox.extendSizeWorld.length()<(this.measured?400:1500);

  /** Coarser tiles from now on (fewer, larger: less to load, hold and draw), for a phone that is not keeping up. */
  coarser():void{this.tiles.errorTarget=Math.min(160,this.tiles.errorTarget*2)}

  /** Once a frame, before the scene is drawn. */
  update():void{
    if(this.disposed)return;
    // (Which tiles are wanted is worked out every `every` frames: a moving car changes it slowly.)
    if(this.frameCount++%this.options.every===0)this.tiles.update();
    if(Math.abs(this.heightGoal-this.height)>.005){
      // (A large correction at once, as detail arrives; small ones eased, as the car goes up and down hill.)
      this.height+=(this.heightGoal-this.height)*(Math.abs(this.heightGoal-this.height)>3?1:.04);
      this.frame.position.y=-this.height;
    }
    const now=performance.now();
    if(now-this.lastSlow<500)return;
    this.lastSlow=now;
    // What is cut by the strip: the built world to inside it, the tiles to outside it.
    const {builtRoot}=this.options;
    // (Tiles wholly in the fog are not drawn: most of what is loaded lies beyond it.)
    const eyeAt=this.camera.globalPosition,far=this.scene.fogEnd>0?this.scene.fogEnd+40:Infinity;
    for(const m of this.scene.meshes){
      if(m.isDescendantOf(this.tiles.group)){
        if(m.layerMask!==TILES_LAYER&&m.layerMask!==0){m.isPickable=true;setCorridorMode(m.material,CORRIDOR_TILES)}
        const ball=m.getBoundingInfo().boundingSphere;
        m.layerMask=Vector3.Distance(ball.centerWorld,eyeAt)-ball.radiusWorld>far?0:TILES_LAYER;
      }else if(m.name!=='sky-dome'&&m.isDescendantOf(builtRoot))setCorridorMode(m.material,CORRIDOR_BUILT);
    }
    // The tile ground just ahead of the car, kept at the road's height. (Ahead, not under: only what the camera
    // sees is loaded. The nearest point that has detail is used.)
    const eye=this.camera.globalPosition,ahead=this.camera.getForwardRay(1).direction;
    const flat=Math.hypot(ahead.x,ahead.z)||1;
    for(const reach of [0,15,30,50,80]){
      this.down.origin.set(eye.x+ahead.x/flat*reach,eye.y+400,eye.z+ahead.z/flat*reach);
      const hit=this.scene.pickWithRay(this.down,this.isFineTile);
      if(!hit?.hit||!hit.pickedPoint)continue;
      this.heightGoal=this.height+hit.pickedPoint.y;
      this.measured=true;
      break;
    }
    const lines=[...new Set(this.tiles.getAttributions().filter(a=>a.type==='string').map(a=>String(a.value)))];
    this.options.credit.textContent=lines.join('; ');
  }

  stats(){
    let meshes=0,triangles=0;
    for(const m of this.tiles.group.getChildMeshes())if(m.isEnabled()&&m.layerMask!==0){meshes++;triangles+=m.getTotalIndices()/3}
    return {...this.tiles.stats,measured:this.measured,meshes,triangles,height:this.height,requests:this.auth.requests,megabytes:+(this.auth.bytes/1e6).toFixed(1),problem:this.auth.problem};
  }

  dispose():void{
    if(this.disposed)return;
    this.disposed=true;
    for(const m of this.scene.meshes)if(m.isDescendantOf(this.options.builtRoot))setCorridorMode(m.material,CORRIDOR_OFF);
    corridor.mask=null;
    this.tiles.dispose();this.frame.dispose();this.mask.dispose();
    this.options.credit.textContent='';
  }
}
