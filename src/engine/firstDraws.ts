import {Frustum,Matrix,RenderTargetTexture,type AbstractMesh,type Camera,type Engine,type Scene} from './babylon';
import {STRETCH} from '../world/steps';

/** What can be drawn first: whether it is ready to be, and the programs it is drawn with. */
type Thing=Pick<AbstractMesh,'isReady'|'subMeshes'|'isAnInstance'|'getTotalIndices'>;
/** Where they are drawn: `finished`, whether the graphics chip is done with the last few. */
export interface Chip<T>{draw(few:readonly T[]):void;finished():boolean}

/** No longer than this is waited for a drawing, nor for things that are not ready (ms): the picture then comes as it is. */
const ONE=3000,PATIENCE=6000;

/**
 * The first picture of a place, a program at a time. The graphics chip only finishes a program as it first draws something with it, and
 * the first picture had them all at once: 28 of them, half a second each on a slow machine, with the page held and the bar still. So one
 * thing for each program that the picture shows is drawn first, where nobody sees it, and the next only when the chip is done.
 */
export class FirstDraws<T extends Thing>{
  on=false;
  private queue:T[]|null=null;private later:T[]=[];private all=0;
  private from=0;private began=0;private few=1;private drawing=false;
  /** The programs used so far, for good: the next place's first picture has only its own to come. */
  private readonly used=new Set<string>();
  constructor(private readonly chip:Chip<T>){}

  /** From now on each frame is a `step`, until all are drawn. The share of them done, as it goes. */
  begin():{readonly share:number}{
    this.on=true;this.queue=null;this.later=[];this.all=0;this.few=1;this.drawing=false;this.from=performance.now();
    const all=()=>this.queue?this.all?1-(this.queue.length+this.later.length)/this.all:1:0;
    return {get share(){return all()}};
  }
  stop():void{this.on=false;this.queue=null;this.later=[]}

  /** A frame's part of it. `shown`: all that the picture will show (asked once). */
  step(shown:()=>readonly T[]):void{
    const now=performance.now();
    if(this.drawing){
      if(!this.chip.finished()&&now-this.began<ONE)return;
      this.drawing=false;
      // (More at a time where that took no time.)
      this.few=now-this.began<2*STRETCH?this.few*2:1;
    }
    if(!this.queue){this.queue=[...shown()].sort((a,b)=>b.getTotalIndices()-a.getTotalIndices());this.all=this.queue.length}
    const draw:T[]=[];
    while(this.queue.length&&draw.length<this.few&&performance.now()-now<STRETCH){
      const thing=this.queue.pop()!;
      if(!thing.isReady(true)){this.later.push(thing);continue}
      let fresh=false;
      for(const part of thing.subMeshes??[]){
        const program=part.effect&&`${part.effect.uniqueId}/${thing.isAnInstance}`;
        if(program&&!this.used.has(program)){this.used.add(program);fresh=true}
      }
      if(fresh)draw.push(thing);
    }
    if(draw.length){this.chip.draw(draw);this.began=performance.now();this.drawing=true;return}
    if(this.queue.length)return;
    if(this.later.length&&now-this.from<PATIENCE){this.queue=this.later;this.later=[];return}
    this.stop();
  }
}

/** A few meshes, wherever they are, drawn into a tiny picture that nobody sees. */
export class TinyPicture implements Chip<AbstractMesh>{
  private picture:RenderTargetTexture|null=null;
  private readonly gl:WebGL2RenderingContext|null;
  private fence:WebGLSync|null=null;
  constructor(private readonly scene:Scene,engine:Engine){this.gl=engine.webGLVersion>1?engine._gl as WebGL2RenderingContext:null}
  draw(few:readonly AbstractMesh[]):void{
    this.picture??=new RenderTargetTexture('first-draws',16,this.scene,false);
    this.picture.renderList=[...few];
    this.picture.render();
    this.picture.renderList=[];
    if(this.fence)this.gl!.deleteSync(this.fence);
    if(this.gl){this.fence=this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE,0);this.gl.flush()}
  }
  finished():boolean{
    if(!this.gl||!this.fence)return true;
    if(this.gl.getSyncParameter(this.fence,this.gl.SYNC_STATUS)!==this.gl.SIGNALED)return false;
    this.gl.deleteSync(this.fence);this.fence=null;
    return true;
  }
}

/** All that the camera and the mirrors see now. */
export function inPicture(scene:Scene,camera:Camera,mirrors:ReadonlyArray<{readonly texture:RenderTargetTexture}>):AbstractMesh[]{
  camera.getViewMatrix(true);
  const planes=Frustum.GetPlanes(Matrix.Identity()),seen=new Set<AbstractMesh>();
  Frustum.GetPlanesToRef(camera.getTransformationMatrix(),planes);
  for(const m of scene.meshes)if(m.isEnabled()&&m.isVisible&&(m.alwaysSelectAsActiveMesh||m.isInFrustum(planes)))seen.add(m);
  for(const {texture} of mirrors)for(const m of texture.getCustomRenderList?.(0,null,0)??[])seen.add(m);
  return [...seen].filter(m=>m.material&&m.getTotalVertices()>0);
}
